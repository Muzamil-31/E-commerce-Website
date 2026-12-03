import {
  collection,
  getDocs,
  getDocsFromServer,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../config/firebase";

// Get all products
export async function getProducts() {
  const snapshot = await getDocsFromServer(collection(db, "products"));

  return snapshot.docs.map((item) => ({
    ...item.data(),
    id: item.id,
  }));
}

// Get single product
export async function getProductById(id) {
  const productRef = doc(db, "products", String(id));

  const snapshot = await getDoc(productRef);

  if (!snapshot.exists()) {
    throw new Error("Product not found");
  }

  return {
    ...snapshot.data(),
    id: snapshot.id,
  };
}

// Get all categories
export async function getCategories() {
  const snapshot = await getDocs(collection(db, "categories"));

  return snapshot.docs.map((item) => item.data().slug);
}
// Add product
export async function addProduct(product) {
  const productRef = await addDoc(collection(db, "products"), {
    ...product,
    rating: 0,
    reviews: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return productRef.id;
}

// Update product
export async function updateProduct({ id, product }) {
  const productRef = doc(db, "products", String(id));

  await updateDoc(productRef, {
    ...product,
    updatedAt: serverTimestamp(),
  });
}

// Delete product
export async function deleteProduct(id) {
  const productRef = doc(db, "products", String(id));

  await deleteDoc(productRef);
}
