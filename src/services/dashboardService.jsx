import {
  collection,
  getAggregateFromServer,
  getCountFromServer,
  getDocsFromServer,
  limit,
  orderBy,
  query,
  sum,
  where,
} from "firebase/firestore";

import { db } from "../config/firebase";
import { PAYMENT_STATUS } from "../utils/paymentStatus";
import { getAllPayments } from "./paymentService";
import { calculatePaymentStats } from "../utils/calculatePaymentStats";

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
    paidRevenueSnapshot,
    recentOrderSnapshot,
    pendingOrderCandidatesSnapshot,
    payments,
  ] = await Promise.all([
    getCountFromServer(query(products)),
    getCountFromServer(query(products, where("stock", "<=", 10))),
    getCountFromServer(query(orders)),
    getCountFromServer(query(orders, where("status", "==", "Placed"))),
    getCountFromServer(query(users, where("role", "==", "customer"))),
    getAggregateFromServer(
      query(orders, where("paymentStatus", "==", PAYMENT_STATUS.PAID)),
      { totalRevenue: sum("total") },
    ),
    getDocsFromServer(
      query(
        orders,
        orderBy("createdAt", "desc"),
        limit(5),
      ),
    ),
    getDocsFromServer(
      query(
        orders,
        where("paymentStatus", "==", PAYMENT_STATUS.PENDING),
      ),
    ),
    getAllPayments(),
  ]);

  const recentOrders = recentOrderSnapshot.docs.map((item) => ({
    ...item.data(),
    id: item.id,
  }));
  const pendingOrderCandidates = pendingOrderCandidatesSnapshot.docs.map((item) => ({
    ...item.data(),
    id: item.id,
  }));

  return {
    totalProducts: productCountSnapshot.data().count,
    totalOrders: orderCountSnapshot.data().count,
    totalCustomers: customerCountSnapshot.data().count,
    totalRevenue: Number(paidRevenueSnapshot.data().totalRevenue || 0),
    lowStockProducts: lowStockSnapshot.data().count,
    pendingOrders: pendingOrderSnapshot.data().count,
    recentOrders,
    paymentStats: calculatePaymentStats(payments, pendingOrderCandidates),
  };
}
