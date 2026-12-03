import axios from "axios";
import {
  collection,
  doc,
  getDocs,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../config/firebase";

export async function migrateProducts() {
  const [productResponse, categoryResponse] = await Promise.all([
    axios.get("https://dummyjson.com/products?limit=0"),
    axios.get("https://dummyjson.com/products/categories"),
  ]);

  const products = productResponse.data.products;
  const categories = categoryResponse.data;

  const [productSnap, categorySnap] = await Promise.all([
    getDocs(collection(db, "products")),
    getDocs(collection(db, "categories")),
  ]);

  const existingProducts = new Set(productSnap.docs.map((item) => item.id));

  const existingCategories = new Set(categorySnap.docs.map((item) => item.id));

  let importedProducts = 0;
  let importedCategories = 0;

  const batch = writeBatch(db);

  products.forEach((product) => {
    const id = String(product.id);

    if (existingProducts.has(id)) return;

    const productRef = doc(db, "products", id);

    batch.set(productRef, {
      ...product,
      id,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    importedProducts++;
  });

  categories.forEach((category) => {
    if (existingCategories.has(category.slug)) return;

    const categoryRef = doc(db, "categories", category.slug);

    batch.set(categoryRef, {
      name: category.name,
      slug: category.slug,
      createdAt: serverTimestamp(),
    });

    importedCategories++;
  });

  await batch.commit();

  return {
    importedProducts,
    importedCategories,
  };
}
