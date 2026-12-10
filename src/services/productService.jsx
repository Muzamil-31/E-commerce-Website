import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  documentId,
  getDocFromServer,
  getDocsFromServer,
  getCountFromServer,
} from "firebase/firestore";

import { db } from "../config/firebase";
import { getTimestamp } from "../utils/getTimestamp";
import {
  buildCatalogOrderPlan,
  buildCatalogQueryPlan,
} from "../utils/catalogQuery.jsx";
import { chunkArray } from "../utils/chunkArray.jsx";

const MAX_IN_CLAUSE = 30;

function productsCollection() {
  return collection(db, "products");
}

function mapDocs(snapshot) {
  return snapshot.docs.map((item) => ({ ...item.data(), id: item.id }));
}

// ============================================================
// READ - Full catalog
//
// Used by the admin product management screen and by the catalog
// "client mode" (search, offers, top-rated, rating filters), where exact
// full-catalog semantics are required. Reads directly from the server so
// results are always fresh.
// ============================================================
export async function getProducts() {
  const snapshot = await getDocsFromServer(
    query(productsCollection(), orderBy(documentId(), "asc")),
  );

  return mapDocs(snapshot);
}

// ============================================================
// READ - One page of the catalog (cursor-based pagination)
//
// Server-side filtering/sorting: one equality clause (category), one range
// clause (price) and a deterministic orderBy with a __name__ tiebreaker,
// so `startAfter` cursors are stable across pages.
// ============================================================
export async function getProductPage({
  categoryPlan = null,
  priceMax = null,
  sort = "",
  lastDoc = null,
  pageSize = 12,
} = {}) {
  const constraints = [];

  // Apply category and price filters
  const queryPlan = buildCatalogQueryPlan({
    categoryPlan,
    priceMax,
  });

  for (const clause of queryPlan) {
    if (clause.type === "where") {
      constraints.push(where(clause.field, clause.op, clause.value));
    }
  }

  // Build sorting plan
  let orderPlan = buildCatalogOrderPlan(sort);

  const hasPriceFilter = queryPlan.some(
    (clause) => clause.type === "where" && clause.field === "price",
  );

  const hasPriceOrder = orderPlan.some((clause) => clause.field === "price");

  // Ensure price ordering comes before document ID
  if (hasPriceFilter && !hasPriceOrder) {
    orderPlan = [{ field: "price", direction: "asc" }, ...orderPlan];
  }

  // Apply sorting
  for (const { field, direction } of orderPlan) {
    constraints.push(
      orderBy(field === "__name__" ? documentId() : field, direction),
    );
  }

  // Apply pagination cursor
  if (lastDoc) {
    constraints.push(startAfter(lastDoc));
  }

  constraints.push(limit(pageSize));

  // Execute Firestore query
  const snapshot = await getDocsFromServer(
    query(productsCollection(), ...constraints),
  );

  const docs = snapshot.docs;

  return {
    products: mapDocs(snapshot),

    lastDoc: docs.length === pageSize ? docs[docs.length - 1] : null,
  };
}

// ============================================================
// READ - Total number of matching products (aggregation query)
//
// Same where clauses as getProductPage; returns a count without downloading
// any document contents.
// ============================================================
export async function getProductTotal({
  categoryPlan = null,
  priceMax = null,
} = {}) {
  const constraints = [];

  for (const clause of buildCatalogQueryPlan({ categoryPlan, priceMax })) {
    if (clause.type === "where") {
      constraints.push(where(clause.field, clause.op, clause.value));
    }
  }

  const snapshot = await getCountFromServer(
    query(productsCollection(), ...constraints),
  );

  return snapshot.data().count;
}

// ============================================================
// READ - Global maximum product price (price-range slider upper bound)
// ============================================================
export async function getMaxProductPrice() {
  const snapshot = await getDocsFromServer(
    query(productsCollection(), orderBy("price", "desc"), limit(1)),
  );

  if (snapshot.empty) {
    return 0;
  }

  const price = Number(snapshot.docs[0].data().price);

  return Number.isFinite(price) && price > 0 ? price : 0;
}

// ============================================================
// READ - Products by document id (cart/wishlist synchronization)
//
// Fetches only the products referenced by the cart and wishlist instead of
// the whole catalog; ids are chunked to respect the `in` operator limit.
// ============================================================
export async function getProductsByIds(ids = []) {
  const uniqueIds = [...new Set(ids.map((id) => String(id)))];

  if (!uniqueIds.length) {
    return [];
  }

  const snapshots = await Promise.all(
    chunkArray(uniqueIds, MAX_IN_CLAUSE).map((chunk) =>
      getDocsFromServer(
        query(productsCollection(), where(documentId(), "in", chunk)),
      ),
    ),
  );

  return snapshots.flatMap(mapDocs);
}

export async function getNewArrivalProducts(productLimit = 8) {
  const snapshot = await getDocsFromServer(
    query(productsCollection(), where("stock", ">", 0)),
  );

  return mapDocs(snapshot)
    .filter((product) => getTimestamp(product.createdAt) > 0)
    .sort(
      (a, b) =>
        getTimestamp(b.createdAt) - getTimestamp(a.createdAt) ||
        (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
    )
    .slice(0, productLimit);
}

export async function getExclusiveOfferProducts(productLimit = 8) {
  const snapshot = await getDocsFromServer(
    query(
      productsCollection(),
      where("discountPercentage", ">", 0),
      where("discountPercentage", "<", 100),
    ),
  );

  return mapDocs(snapshot)
    .filter((product) => product.stock > 0)
    .sort(
      (a, b) =>
        b.discountPercentage - a.discountPercentage ||
        (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
    )
    .slice(0, productLimit);
}

export async function getTopRatedProducts(ratings, productLimit = 8) {
  const candidates = [...ratings.entries()]
    .filter(
      ([, rating]) => rating.totalReviews > 0 && rating.averageRating >= 4,
    )
    .sort(
      ([idA, ratingA], [idB, ratingB]) =>
        ratingB.averageRating - ratingA.averageRating ||
        ratingB.totalReviews - ratingA.totalReviews ||
        (idA < idB ? -1 : idA > idB ? 1 : 0),
    );

  const products = [];

  for (const chunk of chunkArray(candidates, MAX_IN_CLAUSE)) {
    const productDocs = await getProductsByIds(chunk.map(([id]) => id));
    const productMap = new Map(
      productDocs.map((product) => [String(product.id), product]),
    );

    for (const [id, rating] of chunk) {
      const product = productMap.get(String(id));

      if (product && product.stock > 0) {
        products.push({
          ...product,
          rating: rating.averageRating,
          reviewCount: rating.totalReviews,
        });
      }

      if (products.length === productLimit) {
        return products;
      }
    }
  }

  return products;
}

export async function getRelatedProducts(category, excludedProductId) {
  const snapshot = await getDocsFromServer(
    query(productsCollection(), where("category", "==", category), limit(5)),
  );

  return mapDocs(snapshot)
    .filter((product) => String(product.id) !== String(excludedProductId))
    .slice(0, 4);
}

// ============================================================
// READ - Single product
// ============================================================
export async function getProductById(id) {
  const snapshot = await getDocFromServer(doc(db, "products", String(id)));

  if (!snapshot.exists()) {
    throw new Error("Product not found");
  }

  return { ...snapshot.data(), id: snapshot.id };
}

// ============================================================
// WRITE - Admin CRUD (unchanged semantics)
// ============================================================

// CREATE - Add product using Firebase SDK
export async function addProduct(productData) {
  const docRef = await addDoc(collection(db, "products"), {
    ...productData,
    rating: 0,
    reviews: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

// UPDATE - Update product using Firebase SDK
export async function updateProduct(id, productData) {
  try {
    const productRef = doc(db, "products", String(id));

    await updateDoc(productRef, {
      ...productData,
      updatedAt: serverTimestamp(),
    });

    return id;
  } catch (error) {
    console.error("Product Update Error:", {
      code: error.code,
      message: error.message,
    });

    throw error;
  }
}

// DELETE - Delete product using Firebase SDK
export async function deleteProduct(id) {
  const productRef = doc(db, "products", String(id));

  await deleteDoc(productRef);

  return id;
}
