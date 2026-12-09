import {
  collection,
  doc,
  getDocFromServer,
  getDocsFromServer,
  getCountFromServer,
  getAggregateFromServer,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  sum,
} from "firebase/firestore";

import { db } from "../config/firebase";
import { PAYMENT_STATUS } from "../utils/paymentStatus";

const DEFAULT_PAGE_SIZE = 10;

// Get paginated customers with order statistics
export async function getCustomers({ lastDoc = null, pageSize = DEFAULT_PAGE_SIZE } = {}) {
  const customersCollection = collection(db, "users");
  const ordersCollection = collection(db, "orders");

  // Total customer count (aggregation)
  const totalSnapshot = await getCountFromServer(
    query(customersCollection, where("role", "==", "customer")),
  );
  const total = totalSnapshot.data().count;

  // Paginated customers
  const constraints = [
    where("role", "==", "customer"),
    orderBy("createdAt", "desc"),
    limit(pageSize),
  ];

  if (lastDoc) {
    constraints.push(startAfter(lastDoc));
  }

  const customerSnap = await getDocsFromServer(query(customersCollection, ...constraints));
  const customerDocs = customerSnap.docs;

  if (customerDocs.length === 0) {
    return { customers: [], lastDoc: null, total };
  }

  const customerIds = customerDocs.map((doc) => doc.id);

  // Fetch orders for these customers only (single query with 'in')
  const MAX_IN_CLAUSE = 30;
  const orderStats = new Map();

  for (let i = 0; i < customerIds.length; i += MAX_IN_CLAUSE) {
    const chunk = customerIds.slice(i, i + MAX_IN_CLAUSE);
    const orderQuery = query(
      ordersCollection,
      where("userId", "in", chunk),
      where("paymentStatus", "==", PAYMENT_STATUS.PAID),
    );
    const orderSnap = await getDocsFromServer(orderQuery);

    for (const orderDoc of orderSnap.docs) {
      const order = orderDoc.data();
      const stats = orderStats.get(order.userId) || { totalOrders: 0, totalSpent: 0 };
      stats.totalOrders += 1;
      stats.totalSpent += Number(order.total || 0);
      orderStats.set(order.userId, stats);
    }
  }

  // Also get total order count per customer (including unpaid)
  const allOrderStats = new Map();
  for (let i = 0; i < customerIds.length; i += MAX_IN_CLAUSE) {
    const chunk = customerIds.slice(i, i + MAX_IN_CLAUSE);
    const orderQuery = query(ordersCollection, where("userId", "in", chunk));
    const orderSnap = await getDocsFromServer(orderQuery);

    for (const orderDoc of orderSnap.docs) {
      const order = orderDoc.data();
      const stats = allOrderStats.get(order.userId) || { totalOrders: 0 };
      stats.totalOrders += 1;
      allOrderStats.set(order.userId, stats);
    }
  }

  const customers = customerDocs.map((doc) => {
    const customer = doc.data();
    const paidStats = orderStats.get(doc.id) || { totalOrders: 0, totalSpent: 0 };
    const allStats = allOrderStats.get(doc.id) || { totalOrders: 0 };

    return {
      ...customer,
      id: doc.id,
      totalOrders: allStats.totalOrders,
      totalSpent: paidStats.totalSpent,
    };
  });

  return {
    customers,
    lastDoc: customerDocs.length === pageSize ? customerDocs[customerDocs.length - 1] : null,
    total,
  };
}

// Get individual customer details with paginated orders
export async function getCustomerById(id, { page = 1, pageSize = 10 } = {}) {
  const customerRef = doc(db, "users", id);

  const customerSnap = await getDocFromServer(customerRef);

  if (!customerSnap.exists() || customerSnap.data().role !== "customer") {
    throw new Error("Customer not found");
  }

  const ordersCollection = collection(db, "orders");
  const orderQuery = query(
    ordersCollection,
    where("userId", "==", id),
    orderBy("createdAt", "desc"),
  );

  // Total orders count
  const totalSnapshot = await getCountFromServer(orderQuery);
  const totalOrders = totalSnapshot.data().count;

  // Paginated orders - cursor-based pagination would need the last document
  // For simplicity with page numbers, we use offset via startAt with a field
  // But Firestore doesn't support offset, so we fetch the first page and use cursors
  // For now, fetch the first N*pageSize and slice (acceptable for small page counts)
  // A better approach: fetch page by page with cursors stored in state
  let orderQueryPaged = query(orderQuery, limit(pageSize));
  
  // Simple approach: fetch all and slice for small datasets, 
  // or use cursor-based with stored lastDoc
  const allOrdersSnap = await getDocsFromServer(orderQuery);
  const allOrders = allOrdersSnap.docs.map((item) => ({
    ...item.data(),
    id: item.id,
  }));
  const orders = allOrders.slice((page - 1) * pageSize, page * pageSize);

  const orders = orderSnap.docs.map((item) => ({
    ...item.data(),
    id: item.id,
  }));

  // Total spent (aggregation on paid orders)
  const paidSnapshot = await getAggregateFromServer(
    query(ordersCollection, where("userId", "==", id), where("paymentStatus", "==", PAYMENT_STATUS.PAID)),
    { totalRevenue: sum("total") },
  );
  const totalSpent = Number(paidSnapshot.data().totalRevenue || 0);

  return {
    ...customerSnap.data(),
    id: customerSnap.id,
    orders,
    totalOrders,
    totalSpent,
    currentPage: page,
    totalPages: Math.ceil(totalOrders / pageSize),
  };
}

// Admin dashboard customer stats (aggregation)
export async function getCustomerStats() {
  const customersCollection = collection(db, "users");
  const ordersCollection = collection(db, "orders");

  const [
    totalCustomersSnapshot,
    purchasingCustomersSnapshot,
    totalRevenueSnapshot,
  ] = await Promise.all([
    getCountFromServer(query(customersCollection, where("role", "==", "customer"))),
    getAggregateFromServer(
      query(ordersCollection, where("paymentStatus", "==", PAYMENT_STATUS.PAID)),
      { uniqueCustomers: sum("userId") }, // This won't work directly, fallback to count distinct
    ),
  ]);

  // For purchasing customers, we need a different approach
  // Get all paid order userIds and count unique
  const paidOrdersSnapshot = await getDocsFromServer(
    query(ordersCollection, where("paymentStatus", "==", PAYMENT_STATUS.PAID)),
  );
  const purchasingCustomerIds = new Set(
    paidOrdersSnapshot.docs.map((doc) => doc.data().userId).filter(Boolean),
  );

  return {
    totalCustomers: totalCustomersSnapshot.data().count,
    purchasingCustomers: purchasingCustomerIds.size,
    totalRevenue: Number(totalRevenueSnapshot.data().totalRevenue || 0),
  };
}