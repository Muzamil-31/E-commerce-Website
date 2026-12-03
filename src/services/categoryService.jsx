import {
  collection,
  doc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../config/firebase";

// Fetch all categories
export async function getAllCategories() {
  const snapshot = await getDocs(collection(db, "categories"));

  return snapshot.docs.map((item) => ({
    ...item.data(),
    id: item.id,
  }));
}

// Add category
export async function addCategory(category) {
  const slug = category.name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (!slug) {
    throw new Error("Invalid category name");
  }

  const categoryRef = doc(db, "categories", slug);

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(categoryRef);

    if (snapshot.exists()) {
      throw new Error("Category already exists");
    }

    transaction.set(categoryRef, {
      name: category.name.trim(),
      slug,
      image: category.image || "",
      createdAt: serverTimestamp(),
    });
  });
}

// Update category
export async function updateCategory({ id, category }) {
  await updateDoc(doc(db, "categories", id), {
    name: category.name.trim(),
    image: category.image || "",
    updatedAt: serverTimestamp(),
  });
}

// Delete category
export async function deleteCategory(id) {
  const productQuery = query(
    collection(db, "products"),
    where("category", "==", id),
    limit(1),
  );

  const snapshot = await getDocs(productQuery);

  if (!snapshot.empty) {
    throw new Error("Cannot delete a category containing products");
  }

  await deleteDoc(doc(db, "categories", id));
}
