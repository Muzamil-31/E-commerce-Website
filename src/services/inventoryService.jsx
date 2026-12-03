import { doc, updateDoc, serverTimestamp } from "firebase/firestore";

import { db } from "../config/firebase";

export async function updateStock({ id, stock }) {
  const quantity = Number(stock);

  if (!Number.isInteger(quantity) || quantity < 0) {
    throw new Error("Invalid stock quantity");
  }

  const productRef = doc(db, "products", String(id));

  await updateDoc(productRef, {
    stock: quantity,
    updatedAt: serverTimestamp(),
  });
}
