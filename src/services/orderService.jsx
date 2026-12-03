import {
  collection,
  doc,
  getDocFromServer,
  getDocs,
  addDoc,
  query,
  where,
  orderBy,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";
import { PAYMENT_METHODS } from "../utils/paymentMethods";
import { db, auth } from "../config/firebase";
import { NEXT_ORDER_STATUS, canCancelOrder } from "../utils/orderStatus";

// Place a new order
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

      if (
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0 ||
        item.quantity > product.stock
      ) {
        throw new Error(`Insufficient stock for ${product.title}`);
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

  // Calculate total
  const total = Number(
    products
      .reduce((sum, product) => sum + product.price * product.quantity, 0)
      .toFixed(2),
  );

  // Prepare order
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
    paymentStatus: "Pending",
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
// Get all customer orders
export async function getAllOrders() {
  const orderQuery = query(
    collection(db, "orders"),
    orderBy("createdAt", "desc"),
  );

  const snapshot = await getDocs(orderQuery);

  return snapshot.docs.map((item) => ({
    ...item.data(),
    id: item.id,
  }));
}

// Update order status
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

    if (
      ["Shipped", "Delivered"].includes(status) &&
      order.paymentMethod !== "Cash on Delivery" &&
      order.paymentStatus !== "Paid"
    ) {
      throw new Error("Please confirm the demo payment before shipping");
    }

    const paymentStatus =
      status === "Delivered" && order.paymentMethod === "Cash on Delivery"
        ? "Paid"
        : order.paymentStatus;

    transaction.update(orderRef, {
      status,
      paymentStatus,
      updatedAt: serverTimestamp(),
    });
  });
}
// Get a single order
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
// Fetch logged-in customer's orders
export async function getMyOrders() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please login to view your orders");
  }

  const orderQuery = query(
    collection(db, "orders"),
    where("userId", "==", user.uid),
  );

  const snapshot = await getDocs(orderQuery);

  return snapshot.docs
    .map((item) => ({
      ...item.data(),
      id: item.id,
    }))
    .sort(
      (a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0),
    );
}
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
export async function confirmPayment(id) {
  const orderRef = doc(db, "orders", String(id));

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(orderRef);

    if (!snapshot.exists()) {
      throw new Error("Order not found");
    }

    const order = snapshot.data();

    if (order.status === "Cancelled") {
      throw new Error("Cannot confirm a cancelled order");
    }

    if (order.paymentMethod === "Cash on Delivery") {
      throw new Error("COD payment is confirmed on delivery");
    }

    if (!["UPI", "Bank Account Transfer"].includes(order.paymentMethod)) {
      throw new Error("Invalid payment method");
    }

    if (order.paymentStatus !== "Pending") {
      throw new Error("Payment is already confirmed");
    }

    if (!["Placed", "Confirmed", "Processing"].includes(order.status)) {
      throw new Error("Invalid order status");
    }

    transaction.update(orderRef, {
      paymentStatus: "Paid",
      updatedAt: serverTimestamp(),
    });
  });
}
