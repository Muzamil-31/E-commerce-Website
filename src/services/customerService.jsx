import {
  collection,
  doc,
  getDocFromServer,
  getDocsFromServer,
  getCountFromServer,
  query,
  where,
  orderBy,
  limit,
  startAfter,
} from "firebase/firestore";

import { db } from "../config/firebase";
import { PAYMENT_STATUS } from "../utils/paymentStatus";

const DEFAULT_PAGE_SIZE = 10;
const MAX_IN_CLAUSE = 30;

// Validate pagination values
function normalizePage(value, fallback = 1) {
  return Number.isSafeInteger(value) && value > 0 ? value : fallback;
}

// Calculate customer order statistics
async function addOrderStatsToCustomers(customerDocs, ordersCollection) {
  const customerIds = customerDocs.map((item) => item.id);
  const orderStats = new Map();

  for (let i = 0; i < customerIds.length; i += MAX_IN_CLAUSE) {
    const chunk = customerIds.slice(i, i + MAX_IN_CLAUSE);

    const orderQuery = query(ordersCollection, where("userId", "in", chunk));

    const orderSnapshot = await getDocsFromServer(orderQuery);

    for (const orderDoc of orderSnapshot.docs) {
      const order = orderDoc.data();

      const stats = orderStats.get(order.userId) || {
        totalOrders: 0,
        totalSpent: 0,
      };

      stats.totalOrders += 1;

      if (
        order.paymentStatus === PAYMENT_STATUS.PAID &&
        Number.isFinite(order.total)
      ) {
        stats.totalSpent += order.total;
      }

      orderStats.set(order.userId, stats);
    }
  }

  return customerDocs.map((item) => {
    const stats = orderStats.get(item.id) || {
      totalOrders: 0,
      totalSpent: 0,
    };

    return {
      ...item.data(),
      id: item.id,
      totalOrders: stats.totalOrders,
      totalSpent: stats.totalSpent,
    };
  });
}

// Get paginated customers with order statistics
export async function getCustomers({
  page = 1,
  lastDoc = null,
  pageSize = DEFAULT_PAGE_SIZE,
} = {}) {
  const customersCollection = collection(db, "users");
  const ordersCollection = collection(db, "orders");

  const requestedPage = normalizePage(page);
  const validPageSize = normalizePage(pageSize, DEFAULT_PAGE_SIZE);

  const customerQuery = query(
    customersCollection,
    where("role", "==", "customer"),
    orderBy("createdAt", "desc"),
  );

  // Get total customers matching the ordered query
  const totalSnapshot = await getCountFromServer(customerQuery);

  const total = totalSnapshot.data().count;
  const totalPages = Math.ceil(total / validPageSize);

  if (total === 0 || requestedPage > totalPages) {
    return {
      customers: [],
      lastDoc: null,
      total,
    };
  }

  let cursor = requestedPage === 1 ? null : lastDoc;

  // Resolve cursor for direct URL navigation
  if (!cursor && requestedPage > 1) {
    for (let cursorPage = 1; cursorPage < requestedPage; cursorPage += 1) {
      const cursorConstraints = [limit(validPageSize)];

      if (cursor) {
        cursorConstraints.push(startAfter(cursor));
      }

      const cursorSnapshot = await getDocsFromServer(
        query(customerQuery, ...cursorConstraints),
      );

      // Stop when there are no more pages
      if (cursorSnapshot.docs.length < validPageSize) {
        return {
          customers: [],
          lastDoc: null,
          total,
        };
      }

      cursor = cursorSnapshot.docs[cursorSnapshot.docs.length - 1];
    }
  }

  // Fetch requested page
  const constraints = [limit(validPageSize)];

  if (cursor) {
    constraints.push(startAfter(cursor));
  }

  const customerSnap = await getDocsFromServer(
    query(customerQuery, ...constraints),
  );

  const customerDocs = customerSnap.docs;

  if (customerDocs.length === 0) {
    return {
      customers: [],
      lastDoc: null,
      total,
    };
  }

  const customers = await addOrderStatsToCustomers(
    customerDocs,
    ordersCollection,
  );

  return {
    customers,

    lastDoc:
      requestedPage < totalPages && customerDocs.length === validPageSize
        ? customerDocs[customerDocs.length - 1]
        : null,

    total,
  };
}

// Get all customers for full-list searching
export async function getAllCustomers() {
  const customersCollection = collection(db, "users");
  const ordersCollection = collection(db, "orders");

  const customerQuery = query(
    customersCollection,
    where("role", "==", "customer"),
    orderBy("createdAt", "desc"),
  );

  const customerSnapshot = await getDocsFromServer(customerQuery);

  const customers = await addOrderStatsToCustomers(
    customerSnapshot.docs,
    ordersCollection,
  );

  return {
    customers,
    total: customers.length,
  };
}

// Get individual customer details with paginated orders
export async function getCustomerById(
  id,
  { page = 1, pageSize = DEFAULT_PAGE_SIZE } = {},
) {
  const requestedPage = normalizePage(page);
  const validPageSize = normalizePage(pageSize, DEFAULT_PAGE_SIZE);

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

  const allOrdersSnap = await getDocsFromServer(orderQuery);

  const allOrders = allOrdersSnap.docs.map((item) => ({
    ...item.data(),
    id: item.id,
  }));

  const totalOrders = allOrders.length;

  const deliveredOrders = allOrders.filter(
    (order) => order.status === "Delivered",
  ).length;

  const totalSpent = allOrders.reduce((total, order) => {
    if (
      order.paymentStatus === PAYMENT_STATUS.PAID &&
      Number.isFinite(order.total)
    ) {
      return total + order.total;
    }

    return total;
  }, 0);

  const totalPages = Math.ceil(totalOrders / validPageSize);

  const currentPage = Math.min(requestedPage, Math.max(1, totalPages));

  const orders = allOrders.slice(
    (currentPage - 1) * validPageSize,
    currentPage * validPageSize,
  );

  return {
    ...customerSnap.data(),
    id: customerSnap.id,
    orders,
    totalOrders,
    deliveredOrders,
    totalSpent,
    currentPage,
    totalPages,
  };
}

// Admin dashboard customer statistics
export async function getCustomerStats() {
  const customersCollection = collection(db, "users");
  const ordersCollection = collection(db, "orders");

  const [totalCustomersSnapshot, paidOrdersSnapshot] = await Promise.all([
    getCountFromServer(
      query(customersCollection, where("role", "==", "customer")),
    ),

    getDocsFromServer(
      query(
        ordersCollection,
        where("paymentStatus", "==", PAYMENT_STATUS.PAID),
      ),
    ),
  ]);

  const purchasingCustomerIds = new Set();

  let totalRevenue = 0;

  for (const orderDoc of paidOrdersSnapshot.docs) {
    const order = orderDoc.data();

    if (order.userId) {
      purchasingCustomerIds.add(order.userId);
    }

    if (Number.isFinite(order.total)) {
      totalRevenue += order.total;
    }
  }

  return {
    totalCustomers: totalCustomersSnapshot.data().count,
    purchasingCustomers: purchasingCustomerIds.size,
    totalRevenue,
  };
}
