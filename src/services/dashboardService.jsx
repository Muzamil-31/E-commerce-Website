import {
  collection,
  getCountFromServer,
  getDocsFromServer,
  limit,
  orderBy,
  query,
  where,
} from "firebase/firestore";

import { db } from "../config/firebase";
import { PAYMENT_METHODS } from "../utils/paymentMethods";
import { PAYMENT_STATUS } from "../utils/paymentStatus";
import { getAllPayments } from "./paymentService";
import { calculatePaymentStats } from "../utils/calculatePaymentStats";

const NON_UPI_PAYMENT_METHODS = new Set(
  PAYMENT_METHODS.filter(({ value }) => value !== "UPI").map(
    ({ value }) => value,
  ),
);

export async function getDashboardStats() {
  const products = collection(db, "products");
  const orders = collection(db, "orders");
  const users = collection(db, "users");

  const [
    productCountSnapshot,
    lowStockSnapshot,
    orderCountSnapshot,
    pendingOrderSnapshot,
    customerCountSnapshot,
    paidOrdersSnapshot,
    recentOrderSnapshot,
    pendingOrderCandidatesSnapshot,
    payments,
  ] = await Promise.all([
    // Total products
    getCountFromServer(query(products)),

    // Low stock products
    getCountFromServer(query(products, where("stock", "<=", 10))),

    // Total orders
    getCountFromServer(query(orders)),

    // Pending orders
    getCountFromServer(query(orders, where("status", "==", "Placed"))),

    // Total customers
    getCountFromServer(query(users, where("role", "==", "customer"))),

    // Fetch paid orders
    getDocsFromServer(
      query(orders, where("paymentStatus", "==", PAYMENT_STATUS.PAID)),
    ),

    // Recent orders
    getDocsFromServer(query(orders, orderBy("createdAt", "desc"), limit(5))),

    // Pending payments
    getDocsFromServer(
      query(orders, where("paymentStatus", "==", PAYMENT_STATUS.PENDING)),
    ),

    // Payment records
    getAllPayments(),
  ]);

  // Calculate non-UPI revenue in paise
  const nonUpiRevenuePaise = paidOrdersSnapshot.docs.reduce((total, item) => {
    const order = item.data();

    if (
      NON_UPI_PAYMENT_METHODS.has(order.paymentMethod) &&
      Number.isFinite(order.total) &&
      order.total > 0
    ) {
      return total + Math.round(order.total * 100);
    }

    return total;
  }, 0);

  // Recent orders
  const recentOrders = recentOrderSnapshot.docs.map((item) => ({
    ...item.data(),
    id: item.id,
  }));

  // Pending order candidates
  const pendingOrderCandidates = pendingOrderCandidatesSnapshot.docs.map(
    (item) => ({
      ...item.data(),
      id: item.id,
    }),
  );

  // Verified UPI payment statistics
  const paymentStats = calculatePaymentStats(payments, pendingOrderCandidates);

  // Combine non-UPI revenue and verified UPI revenue
  const totalRevenue =
    (nonUpiRevenuePaise + paymentStats.verifiedRevenue) / 100;

  return {
    totalProducts: productCountSnapshot.data().count,

    totalOrders: orderCountSnapshot.data().count,

    totalCustomers: customerCountSnapshot.data().count,

    totalRevenue,

    lowStockProducts: lowStockSnapshot.data().count,

    pendingOrders: pendingOrderSnapshot.data().count,

    recentOrders,

    paymentStats,
  };
}
