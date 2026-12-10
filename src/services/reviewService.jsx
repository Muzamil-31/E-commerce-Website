import {
  collection,
  doc,
  getDocs,
  getDocsFromServer,
  getDocFromServer,
  updateDoc,
  deleteDoc,
  query,
  where,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";

import { db, auth } from "../config/firebase";
import { REVIEW_STATUS } from "../utils/reviewStatus";
import { reviewValidation } from "../validation/reviewValidation";
import { chunkArray } from "../utils/chunkArray.jsx";

const reviewsCollection = collection(db, "reviews");

const MAX_IN_CLAUSE = 30;

// Get authenticated user
function getCurrentUser() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please login to continue");
  }

  return user;
}

// Sort reviews by latest date
function sortReviews(reviews) {
  return reviews.sort(
    (a, b) =>
      (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0),
  );
}

// Check whether customer purchased the product
export async function getEligibleOrder(productId) {
  const user = getCurrentUser();

  const orderQuery = query(
    collection(db, "orders"),
    where("userId", "==", user.uid),
    where("status", "==", "Delivered"),
  );

  const snapshot = await getDocsFromServer(orderQuery);

  for (const order of snapshot.docs) {
    const products = order.data().products || [];

    const orderItemIndex = products.findIndex(
      (product) => String(product.productId) === String(productId),
    );

    if (orderItemIndex !== -1) {
      return {
        orderId: order.id,
        orderItemIndex,
      };
    }
  }

  return null;
}

// Create a customer review
export async function addReview({ productId, rating, comment }) {
  const user = getCurrentUser();

  const values = await reviewValidation.validate({
    rating,
    comment,
  });

  const eligibleOrder = await getEligibleOrder(productId);

  if (!eligibleOrder) {
    throw new Error(
      "Only customers with delivered purchases can review this product",
    );
  }

  const reviewId = `${productId}_${user.uid}`;

  const reviewRef = doc(db, "reviews", reviewId);

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(reviewRef);

    if (snapshot.exists()) {
      throw new Error("You have already reviewed this product");
    }

    transaction.set(reviewRef, {
      productId: String(productId),
      userId: user.uid,

      orderId: eligibleOrder.orderId,
      orderItemIndex: eligibleOrder.orderItemIndex,

      reviewerName: user.displayName || "Customer",

      rating: values.rating,
      comment: values.comment,

      status: REVIEW_STATUS.PENDING,

      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  return reviewId;
}

// Get approved reviews for a product
export async function getProductReviews(productId) {
  const reviewQuery = query(
    reviewsCollection,
    where("productId", "==", String(productId)),
    where("status", "==", REVIEW_STATUS.APPROVED),
  );

  const snapshot = await getDocs(reviewQuery);

  const reviews = snapshot.docs.map((document) => ({
    ...document.data(),
    id: document.id,
  }));

  return sortReviews(reviews);
}

// Get current customer's review
export async function getMyReview(productId) {
  const user = getCurrentUser();

  const reviewId = `${productId}_${user.uid}`;

  const reviewRef = doc(db, "reviews", reviewId);

  const snapshot = await getDocFromServer(reviewRef);

  if (!snapshot.exists()) {
    return null;
  }

  const review = snapshot.data();
  if (review.userId !== user.uid) {
    throw new Error("Unauthorized review access.");
  }

  return {
    ...review,
    id: snapshot.id,
  };
}

// Update customer's own review
export async function updateReview({ id, rating, comment }) {
  const user = getCurrentUser();

  const values = await reviewValidation.validate({
    rating,
    comment,
  });

  const reviewRef = doc(db, "reviews", id);

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(reviewRef);

    if (!snapshot.exists()) {
      throw new Error("Review not found");
    }

    if (snapshot.data().userId !== user.uid) {
      throw new Error("Unauthorized action");
    }

    transaction.update(reviewRef, {
      rating: values.rating,
      comment: values.comment,
      status: REVIEW_STATUS.PENDING,
      updatedAt: serverTimestamp(),
    });
  });
}

// Delete customer's own review
export async function deleteReview(id) {
  const user = getCurrentUser();

  const reviewRef = doc(db, "reviews", id);

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(reviewRef);

    if (!snapshot.exists()) {
      throw new Error("Review not found");
    }

    if (snapshot.data().userId !== user.uid) {
      throw new Error("Unauthorized action");
    }

    transaction.delete(reviewRef);
  });
}

// ADMIN: Get all reviews
export async function getAllReviews() {
  const snapshot = await getDocs(reviewsCollection);

  const reviews = snapshot.docs.map((document) => ({
    ...document.data(),
    id: document.id,
  }));

  return sortReviews(reviews);
}

// ADMIN: Approve or reject a review
export async function updateReviewStatus({ id, status }) {
  const allowedStatuses = [REVIEW_STATUS.APPROVED, REVIEW_STATUS.REJECTED];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid review status");
  }

  await updateDoc(doc(db, "reviews", id), {
    status,
    updatedAt: serverTimestamp(),
  });
}

// ADMIN: Edit customer review
export async function adminEditReview({ id, rating, comment }) {
  const user = getCurrentUser();

  const adminRef = doc(db, "users", user.uid);
  const adminSnapshot = await getDocFromServer(adminRef);

  if (!adminSnapshot.exists() || adminSnapshot.data().role !== "admin") {
    throw new Error("Unauthorized admin action");
  }

  const values = await reviewValidation.validate({
    rating,
    comment,
  });

  const reviewRef = doc(db, "reviews", id);

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(reviewRef);

    if (!snapshot.exists()) {
      throw new Error("Review not found");
    }

    const review = snapshot.data();

    if (!review.userId || !review.orderId) {
      throw new Error("Only customer reviews can be edited");
    }

    transaction.update(reviewRef, {
      rating: values.rating,
      comment: values.comment,
      editedByAdmin: true,
      editedBy: user.uid,
      editedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
}

// ADMIN: Delete inappropriate review
export async function adminDeleteReview(id) {
  await deleteDoc(doc(db, "reviews", id));
}

// Get all approved reviews for catalogue ratings
export async function getAllApprovedReviews() {
  const reviewQuery = query(
    reviewsCollection,
    where("status", "==", REVIEW_STATUS.APPROVED),
  );

  const snapshot = await getDocs(reviewQuery);

  return snapshot.docs.map((document) => ({
    ...document.data(),
    id: document.id,
  }));
}

// Get approved reviews for a specific set of products (used by the
// database-paginated catalog path, which only needs ratings for the
// products on the current page).
export async function getApprovedReviewsForProducts(productIds = []) {
  const uniqueIds = [...new Set(productIds.map((id) => String(id)))];

  if (!uniqueIds.length) {
    return [];
  }

  const snapshots = await Promise.all(
    chunkArray(uniqueIds, MAX_IN_CLAUSE).map((chunk) =>
      getDocsFromServer(
        query(
          reviewsCollection,
          where("productId", "in", chunk),
          where("status", "==", REVIEW_STATUS.APPROVED),
        ),
      ),
    ),
  );

  return snapshots.flatMap((snapshot) =>
    snapshot.docs.map((document) => ({
      ...document.data(),
      id: document.id,
    })),
  );
}
