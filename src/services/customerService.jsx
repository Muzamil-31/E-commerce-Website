import {
  collection,
  doc,
  getDocs,
  getDoc,
  query,
  where,
} from "firebase/firestore";

import { db } from "../config/firebase";

// Get all customers with order statistics
export async function getCustomers() {
  const customerQuery = query(
    collection(db, "users"),
    where("role", "==", "customer"),
  );

  const [customerSnap, orderSnap] = await Promise.all([
    getDocs(customerQuery),
    getDocs(collection(db, "orders")),
  ]);

  const customerStats = new Map();

  for (const orderSnapshot of orderSnap.docs) {
    const order = orderSnapshot.data();
    const stats = customerStats.get(order.userId) || {
      totalOrders: 0,
      totalSpent: 0,
    };

    stats.totalOrders += 1;
    if (order.paymentStatus === "Paid") {
      stats.totalSpent += Number(order.total || 0);
    }

    customerStats.set(order.userId, stats);
  }

  return customerSnap.docs.map((item) => {
    const customer = item.data();
    const stats = customerStats.get(item.id);

    return {
      ...customer,
      id: item.id,
      totalOrders: stats?.totalOrders || 0,
      totalSpent: stats?.totalSpent || 0,
    };
  });
}

// Get individual customer details
export async function getCustomerById(id) {
  const customerRef = doc(db, "users", id);

  const customerSnap = await getDoc(customerRef);

  if (!customerSnap.exists() || customerSnap.data().role !== "customer") {
    throw new Error("Customer not found");
  }

  const orderQuery = query(collection(db, "orders"), where("userId", "==", id));

  const orderSnap = await getDocs(orderQuery);

  const orders = orderSnap.docs
    .map((item) => ({
      ...item.data(),
      id: item.id,
    }))
    .sort(
      (a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0),
    );

  const totalSpent = orders
    .filter((order) => order.paymentStatus === "Paid")
    .reduce((total, order) => total + Number(order.total || 0), 0);

  return {
    ...customerSnap.data(),
    id: customerSnap.id,
    orders,
    totalOrders: orders.length,
    totalSpent,
  };
}
