import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../config/firebase";
import { FIRESTORE_BASE_URL } from "../config/firestoreApi";
import { mapFirestoreDocument } from "../utils/firestoreMapper";

// Handle REST API response
async function handleResponse(response) {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error?.message || `Request failed: ${response.status}`,
    );
  }

  return data;
}

// GET - Fetch all products using REST API
export async function getProducts({ signal } = {}) {
  const products = [];
  let pageToken = null;

  do {
    const url = new URL(`${FIRESTORE_BASE_URL}/products`);

    url.searchParams.set("pageSize", "100");

    if (pageToken) {
      url.searchParams.set("pageToken", pageToken);
    }

    const response = await fetch(url, {
      method: "GET",
      signal,
    });

    const data = await handleResponse(response);

    products.push(...(data.documents || []).map(mapFirestoreDocument));

    pageToken = data.nextPageToken || null;
  } while (pageToken);

  return products;
}

// GET - Fetch single product using REST API
export async function getProductById(id, { signal } = {}) {
  const response = await fetch(
    `${FIRESTORE_BASE_URL}/products/${encodeURIComponent(id)}`,
    {
      method: "GET",
      signal,
    },
  );

  if (response.status === 404) {
    throw new Error("Product not found");
  }

  const data = await handleResponse(response);

  return mapFirestoreDocument(data);
}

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
  }}

// DELETE - Delete product using Firebase SDK
export async function deleteProduct(id) {
  const productRef = doc(db, "products", String(id));

  await deleteDoc(productRef);

  return id;
}
