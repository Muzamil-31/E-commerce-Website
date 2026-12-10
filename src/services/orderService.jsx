import {
  collection,
  doc,
  getDocFromServer,
  getDocsFromServer,
  addDoc,
  query,
  where,
  orderBy,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";

import { db, auth } from "../config/firebase";

import { PAYMENT_METHODS } from "../utils/paymentMethods";
import { PAYMENT_STATUS } from "../utils/paymentStatus";

import { NEXT_ORDER_STATUS, canCancelOrder } from "../utils/orderStatus";

// ========================================
// Place a new order
// ========================================

export async function placeOrder({ customer, cart }) {
  const user = auth.currentUser;

  // Authentication validation
  if (!user) {
    throw new Error("Please login to place an order");
  }

  // Cart validation
  if (!cart.length) {
    throw new Error("Your cart is empty");
  }

  // Payment method validation
  const paymentMethod = customer.paymentMethod;

  const validPaymentMethod = PAYMENT_METHODS.some(
    (method) => method.value === paymentMethod,
  );

  if (!validPaymentMethod) {
    throw new Error("Invalid payment method");
  }

  // Prevent duplicate product IDs
  const productIds = cart.map((item) => String(item.id));

  if (new Set(productIds).size !== productIds.length) {
    throw new Error("Duplicate products found in cart");
  }

  // Verify latest product information
  const products = await Promise.all(
    cart.map(async (item) => {
      const productRef = doc(db, "products", String(item.id));

      const snapshot = await getDocFromServer(productRef);

      if (!snapshot.exists()) {
        throw new Error(`${item.title} is no longer available`);
      }

      const product = snapshot.data();

      // Validate quantity and stock
      if (
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0 ||
        item.quantity > product.stock
      ) {
        throw new Error(`Insufficient stock for ${product.title}`);
      }

      // Validate product price
      if (
        typeof product.price !== "number" ||
        !Number.isFinite(product.price) ||
        product.price <= 0
      ) {
        throw new Error(`Invalid price for ${product.title}`);
      }

      if (item.price !== product.price) {
        throw new Error(
          `Price changed for ${product.title}. Please refresh your cart.`,
        );
      }

      return {
        productId: snapshot.id,
        title: product.title,
        thumbnail: product.thumbnail || "",
        price: product.price,
        quantity: item.quantity,
      };
    }),
  );

  // Calculate total in paise
  const totalPaise = products.reduce(
    (sum, product) => sum + Math.round(product.price * 100) * product.quantity,
    0,
  );

  if (!Number.isSafeInteger(totalPaise) || totalPaise <= 0) {
    throw new Error("Invalid order amount");
  }

  const total = totalPaise / 100;

  // Prepare unpaid order
  const orderData = {
    userId: user.uid,

    customer: {
      fullName: customer.fullName,
      email: user.email || customer.email,
      phone: customer.phone,
      address: customer.address,
      city: customer.city,
      state: customer.state,
      pincode: customer.pincode,
    },

    products,
    total,

    paymentMethod,
    paymentStatus: PAYMENT_STATUS.PENDING,

    status: "Placed",
  };

  // Save order in Firestore
  const orderRef = await addDoc(collection(db, "orders"), {
    ...orderData,
    createdAt: serverTimestamp(),
  });

  return {
    id: orderRef.id,
    ...orderData,
    createdAt: new Date().toISOString(),
  };
}

// ========================================
// Get all orders - Admin
// ========================================

export async function getAllOrders() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please login to continue");
  }

  const orderQuery = query(
    collection(db, "orders"),
    orderBy("createdAt", "desc"),
  );

  const snapshot = await getDocsFromServer(orderQuery);

  return snapshot.docs.map((item) => ({
    ...item.data(),
    id: item.id,
  }));
}
// ========================================
// Update order status
// ========================================

export async function updateOrderStatus({ id, status }) {
  const orderRef = doc(db, "orders", String(id));

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(orderRef);

    if (!snapshot.exists()) {
      throw new Error("Order not found");
    }

    const order = snapshot.data();

    const validCancellation =
      status === "Cancelled" &&
      canCancelOrder(order.status, order.paymentStatus);

    const validTransition =
      !!NEXT_ORDER_STATUS[order.status] &&
      NEXT_ORDER_STATUS[order.status] === status;

    if (!validCancellation && !validTransition) {
      throw new Error("Invalid order status transition");
    }

    const isPrepaid = order.paymentMethod !== "Cash on Delivery";

    const isPaid = order.paymentStatus === PAYMENT_STATUS.PAID;

    // Prevent processing unpaid prepaid orders
    if (
      isPrepaid &&
      !isPaid &&
      ["Confirmed", "Processing", "Shipped", "Delivered"].includes(status)
    ) {
      throw new Error("Payment must be verified before processing this order.");
    }

    // Check UPI payment before cancellation
    if (status === "Cancelled" && order.paymentMethod === "UPI") {
      const paymentRef = doc(db, "payments", String(id));

      const paymentSnapshot = await transaction.get(paymentRef);

      const paymentStatus = paymentSnapshot.data()?.paymentStatus;

      if (
        paymentStatus === PAYMENT_STATUS.VERIFICATION_PENDING ||
        paymentStatus === PAYMENT_STATUS.PAID
      ) {
        throw new Error("Resolve the payment before cancelling this order.");
      }
    }

    // Require actual COD collection confirmation
    if (
      status === "Delivered" &&
      order.paymentMethod === "Cash on Delivery" &&
      !isPaid
    ) {
      throw new Error(
        "Confirm COD payment collection before completing delivery.",
      );
    }

    // Update order status only
    transaction.update(orderRef, {
      status,
      updatedAt: serverTimestamp(),
    });
  });
}

// ========================================
// Get a single order
// ========================================

export async function getOrderById(id) {
  const orderRef = doc(db, "orders", String(id));

  const snapshot = await getDocFromServer(orderRef);

  if (!snapshot.exists()) {
    throw new Error("Order not found");
  }

  return {
    ...snapshot.data(),
    id: snapshot.id,
  };
}

// ========================================
// Fetch logged-in customer's orders
// ========================================

export async function getMyOrders() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please login to view your orders");
  }

  const orderQuery = query(
    collection(db, "orders"),
    where("userId", "==", user.uid),
    orderBy("createdAt", "desc"),
  );

  const snapshot = await getDocsFromServer(orderQuery);

  return snapshot.docs.map((item) => ({
    ...item.data(),
    id: item.id,
  }));
}

// ========================================
// Get customer's single order
// ========================================

export async function getMyOrderById(id) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please login");
  }

  const order = await getOrderById(id);

  if (order.userId !== user.uid) {
    throw new Error("You cannot access this order");
  }

  return order;
}

// ========================================
// Disable old demo payment confirmation
// ========================================

export async function confirmPayment() {
  throw new Error(
    "Direct payment confirmation is disabled. Verify the actual payment first.",
  );
}

// ========================================
// Get customer's payment order
// ========================================

export async function getCustomerPaymentOrder(orderId) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in to continue.");
  }

  if (!orderId) {
    throw new Error("Order ID is required.");
  }

  const orderRef = doc(db, "orders", orderId);

  const snapshot = await getDocFromServer(orderRef);

  if (!snapshot.exists()) {
    throw new Error("Order not found.");
  }

  const order = snapshot.data();

  if (order.userId !== user.uid) {
    throw new Error("Unauthorized order access.");
  }

  return {
    ...order,
    id: snapshot.id,
  };
}
