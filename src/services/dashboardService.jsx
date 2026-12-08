import { collection, getDocs } from "firebase/firestore";
import { db } from "../config/firebase";
import { getAllPayments } from "./paymentService";
import { calculatePaymentStats } from "../utils/calculatePaymentStats";

export async function getDashboardStats() {
  const [productSnap, orderSnap, userSnap] = await Promise.all([
    getDocs(collection(db, "products")),
    getDocs(collection(db, "orders")),
    getDocs(collection(db, "users")),
  ]);

  const products = productSnap.docs.map((doc) => ({
    ...doc.data(),
    id: doc.id,
  }));

  const orders = orderSnap.docs.map((doc) => ({
    ...doc.data(),
    id: doc.id,
  }));

  const users = userSnap.docs.map((doc) => ({
    ...doc.data(),
    id: doc.id,
  }));

  const payments = await getAllPayments();
  const paymentStats = calculatePaymentStats(payments, orders);

  const totalProducts = products.length;

  const totalOrders = orders.length;

  const totalCustomers = users.filter(
    (user) => user.role === "customer",
  ).length;

  const totalRevenue = orders
    .filter((order) => order.paymentStatus === "Paid")
    .reduce((total, order) => total + Number(order.total || 0), 0);

  const lowStockProducts = products.filter(
    (product) => product.stock <= 10,
  ).length;

  const pendingOrders = orders.filter(
    (order) => order.status === "Placed",
  ).length;

  const recentOrders = [...orders]
    .sort(
      (a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0),
    )
    .slice(0, 5);

  return {
    totalProducts,
    totalOrders,
    totalCustomers,
    totalRevenue,
    lowStockProducts,
    pendingOrders,
    recentOrders,
    paymentStats,
  };
}
