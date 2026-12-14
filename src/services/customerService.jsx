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

function getOrderedCustomerQuery() {
  const customersCollection = collection(db, "users");

  return query(
    customersCollection,
    where("role", "==", "customer"),
    orderBy("createdAt", "desc"),
  );
}

// Get the customer count for the ordered paginated list
export async function getCustomerCount() {
  const totalSnapshot = await getCountFromServer(getOrderedCustomerQuery());

  return totalSnapshot.data().count;
}

// Get only a page cursor without loading order statistics
export async function getCustomerCursor({
  lastDoc = null,
  pageSize = DEFAULT_PAGE_SIZE,
} = {}) {
  const validPageSize = normalizePage(pageSize, DEFAULT_PAGE_SIZE);
  const constraints = [limit(validPageSize)];

  if (lastDoc) constraints.push(startAfter(lastDoc));

  const customerSnapshot = await getDocsFromServer(
    query(getOrderedCustomerQuery(), ...constraints),
  );
  const customerDocs = customerSnapshot.docs;

  return {
    lastDoc:
      customerDocs.length === validPageSize
        ? customerDocs[customerDocs.length - 1]
        : null,
  };
}

// Get one customer page with order statistics
export async function getCustomers({
  lastDoc = null,
  pageSize = DEFAULT_PAGE_SIZE,
} = {}) {
  const customerQuery = getOrderedCustomerQuery();
  const ordersCollection = collection(db, "orders");
  const validPageSize = normalizePage(pageSize, DEFAULT_PAGE_SIZE);
  const constraints = [limit(validPageSize)];

  if (lastDoc) constraints.push(startAfter(lastDoc));

  const customerSnap = await getDocsFromServer(
    query(customerQuery, ...constraints),
  );

  const customerDocs = customerSnap.docs;

  if (customerDocs.length === 0) {
    return {
      customers: [],
      lastDoc: null,
    };
  }

  const customers = await addOrderStatsToCustomers(
    customerDocs,
    ordersCollection,
  );

  return {
    customers,
    lastDoc:
      customerDocs.length === validPageSize
        ? customerDocs[customerDocs.length - 1]
        : null,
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
