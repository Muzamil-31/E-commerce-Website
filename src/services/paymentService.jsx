import {
  collection,
  doc,
  query,
  orderBy,
  limit,
  startAfter,
  getDocsFromServer,
  getDocFromServer,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";

import { db, auth } from "../config/firebase";
import { PAYMENT_STATUS } from "../utils/paymentStatus";
import { paymentValidation } from "../validation/paymentValidation";

// Get payment details
export async function getPaymentByOrderId(orderId) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in to continue.");
  }

  const paymentRef = doc(db, "payments", orderId);

  const snapshot = await getDocFromServer(paymentRef);

  if (!snapshot.exists()) {
    return null;
  }

  const payment = snapshot.data();
  if (payment.userId !== user.uid) {
    throw new Error("Unauthorized payment access.");
  }

  return {
    id: snapshot.id,
    ...payment,
  };
}

// Submit UPI transaction reference
export async function submitPaymentReference({
  orderId,
  transactionReference,
}) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in to continue.");
  }

  if (!orderId) {
    throw new Error("Order ID is required.");
  }

  const validated = await paymentValidation.validate({
    transactionReference,
  });

  const reference = validated.transactionReference.trim().toUpperCase();

  const orderRef = doc(db, "orders", orderId);
  const paymentRef = doc(db, "payments", orderId);

  await runTransaction(db, async (transaction) => {
    const orderSnapshot = await transaction.get(orderRef);
    const paymentSnapshot = await transaction.get(paymentRef);

    if (!orderSnapshot.exists()) {
      throw new Error("Order not found.");
    }

    const order = orderSnapshot.data();

    if (order.userId !== user.uid) {
      throw new Error("Unauthorized payment request.");
    }

    if (order.paymentMethod !== "UPI") {
      throw new Error("Invalid payment method.");
    }

    if (order.status === "Cancelled") {
      throw new Error("This order has been cancelled.");
    }

    if (order.paymentStatus === PAYMENT_STATUS.PAID) {
      throw new Error("This order is already paid.");
    }

    const expectedAmount = Math.round(order.total * 100);

    if (!Number.isSafeInteger(expectedAmount) || expectedAmount <= 0) {
      throw new Error("Invalid order amount.");
    }

    // Handle existing payment
    if (paymentSnapshot.exists()) {
      const payment = paymentSnapshot.data();

      if (payment.paymentStatus === PAYMENT_STATUS.PAID) {
        throw new Error("Payment is already verified.");
      }

      if (
        payment.paymentStatus !== PAYMENT_STATUS.PENDING &&
        payment.paymentStatus !== PAYMENT_STATUS.NOT_RECEIVED
      ) {
        throw new Error("Payment is already awaiting verification.");
      }

      transaction.update(paymentRef, {
        transactionReference: reference,
        paymentStatus: PAYMENT_STATUS.VERIFICATION_PENDING,
        updatedAt: serverTimestamp(),
      });

      return;
    }

    // Create new payment record
    transaction.set(paymentRef, {
      orderId,
      userId: user.uid,

      paymentMethod: "UPI",
      currency: "INR",

      expectedAmount,
      receivedAmount: null,

      transactionReference: reference,

      paymentStatus: PAYMENT_STATUS.VERIFICATION_PENDING,

      verificationMethod: null,
      verifiedBy: null,
      verifiedAt: null,

      adminNote: "",

      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  return orderId;
}
// Fetch all payments for the admin
export async function getAllPayments() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please login to continue.");
  }

  const paymentsQuery = query(
    collection(db, "payments"),
    orderBy("createdAt", "desc"),
  );

  const snapshot = await getDocsFromServer(paymentsQuery);

  return snapshot.docs.map((item) => ({
    ...item.data(),
    id: item.id,
  }));
}
// Verify customer payment
export async function verifyPayment({
  orderId,
  action,
  receivedAmount,
  adminNote,
  confirmed,
}) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please login to continue.");
  }

  if (!["received", "not-received"].includes(action)) {
    throw new Error("Invalid verification action.");
  }

  const note = adminNote?.trim() || "";

  if (!note || note.length > 500) {
    throw new Error("Enter a valid verification note.");
  }

  if (action === "received" && !confirmed) {
    throw new Error("Confirm actual bank verification.");
  }

  const adminRef = doc(db, "users", user.uid);
  const paymentRef = doc(db, "payments", orderId);
  const orderRef = doc(db, "orders", orderId);

  await runTransaction(db, async (transaction) => {
    const adminSnapshot = await transaction.get(adminRef);
    const paymentSnapshot = await transaction.get(paymentRef);
    const orderSnapshot = await transaction.get(orderRef);

    // Admin validation
    if (!adminSnapshot.exists() || adminSnapshot.data().role !== "admin") {
      throw new Error("Unauthorized payment verification.");
    }

    if (!paymentSnapshot.exists()) {
      throw new Error("Payment record not found.");
    }

    if (!orderSnapshot.exists()) {
      throw new Error("Order not found.");
    }

    const payment = paymentSnapshot.data();
    const order = orderSnapshot.data();

    if (payment.paymentStatus !== PAYMENT_STATUS.VERIFICATION_PENDING) {
      throw new Error("Payment is not awaiting verification.");
    }

    if (order.status === "Cancelled") {
      throw new Error("Cannot verify a cancelled order.");
    }

    if (order.paymentStatus === PAYMENT_STATUS.PAID) {
      throw new Error("Order is already paid.");
    }

    if (
      payment.orderId !== orderId ||
      payment.userId !== order.userId ||
      payment.paymentMethod !== "UPI" ||
      order.paymentMethod !== "UPI" ||
      payment.currency !== "INR"
    ) {
      throw new Error("Payment information does not match.");
    }

    const expectedAmount = Math.round(order.total * 100);

    if (
      !Number.isSafeInteger(expectedAmount) ||
      expectedAmount <= 0 ||
      payment.expectedAmount !== expectedAmount
    ) {
      throw new Error("Order amount mismatch.");
    }

    // Payment received
    if (action === "received") {
      if (
        !Number.isSafeInteger(receivedAmount) ||
        receivedAmount !== expectedAmount
      ) {
        throw new Error("Received amount must match the order amount.");
      }

      const reference = payment.transactionReference?.trim().toUpperCase();

      if (!reference || !/^[A-Z0-9]{6,35}$/.test(reference)) {
        throw new Error("Invalid transaction reference.");
      }

      // Prevent duplicate payment references
      const referenceRef = doc(db, "verifiedTransactions", reference);

      const referenceSnapshot = await transaction.get(referenceRef);

      if (referenceSnapshot.exists()) {
        throw new Error(
          "This transaction reference has already been verified.",
        );
      }

      // Reserve verified transaction reference
      transaction.set(referenceRef, {
        orderId,
        userId: order.userId,
        transactionReference: reference,
        receivedAmount,
        currency: "INR",
        verifiedBy: user.uid,
        verifiedAt: serverTimestamp(),
      });

      // Update payment record
      transaction.update(paymentRef, {
        receivedAmount,
        paymentStatus: PAYMENT_STATUS.PAID,
        verificationMethod: "Manual Bank Verification",
        verifiedBy: user.uid,
        verifiedAt: serverTimestamp(),
        adminNote: note,
        updatedAt: serverTimestamp(),
      });

      // Update order
      transaction.update(orderRef, {
        paymentStatus: PAYMENT_STATUS.PAID,
        updatedAt: serverTimestamp(),
      });

      return;
    }

    // Payment not received
    transaction.update(paymentRef, {
      receivedAmount: null,
      paymentStatus: PAYMENT_STATUS.NOT_RECEIVED,
      verificationMethod: "Manual Bank Verification",
      verifiedBy: user.uid,
      verifiedAt: serverTimestamp(),
      adminNote: note,
      updatedAt: serverTimestamp(),
    });

    transaction.update(orderRef, {
      paymentStatus: PAYMENT_STATUS.NOT_RECEIVED,
      updatedAt: serverTimestamp(),
    });
  });

  return {
    orderId,
    action,
  };
}
// Fetch paginated payments for the admin
export async function getPaginatedPayments({
  pageSize = 20,
  lastDocument = null,
} = {}) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please login to continue.");
  }

  const constraints = [orderBy("createdAt", "desc"), limit(pageSize)];

  if (lastDocument) {
    constraints.push(startAfter(lastDocument));
  }

  const paymentsQuery = query(collection(db, "payments"), ...constraints);

  const snapshot = await getDocsFromServer(paymentsQuery);

  return {
    payments: snapshot.docs.map((item) => ({
      ...item.data(),
      id: item.id,
    })),

    lastDocument: snapshot.docs.at(-1) || null,

    hasMore: snapshot.size === pageSize,
  };
}
