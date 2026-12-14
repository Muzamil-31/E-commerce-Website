import assert from "node:assert/strict";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const state = {
  auth: { currentUser: null },
  db: {},
  docs: new Map(),
  nextOrderId: 1,
  transactions: [],
  writes: [],
};

globalThis.__orderPaymentTest = state;

const mockIds = new Map([
  ["firebase/firestore", "\0order-payment-firestore"],
  ["../config/firebase", "\0order-payment-firebase-config"],
]);

const testPlugin = {
  name: "order-payment-flow-test-mocks",
  enforce: "pre",
  resolveId(id) {
    return mockIds.get(id);
  },
  load(id) {
    if (id === "\0order-payment-firebase-config") {
      return `
        const state = globalThis.__orderPaymentTest;
        export const db = state.db;
        export const auth = state.auth;
      `;
    }

    if (id === "\0order-payment-firestore") {
      return `
        const state = globalThis.__orderPaymentTest;
        const pathFor = (reference) => reference.collection + "/" + reference.id;
        const snapshotFor = (reference) => {
          const value = state.docs.get(pathFor(reference));
          return {
            id: reference.id,
            exists: () => value !== undefined,
            data: () => value === undefined ? undefined : { ...value },
          };
        };
        export function collection(_db, name) {
          return { type: "collection", name };
        }
        export function doc(_db, collectionOrName, id) {
          const name = typeof collectionOrName === "string"
            ? collectionOrName
            : collectionOrName.name;
          return { type: "document", collection: name, id: String(id) };
        }
        export function getDocFromServer(reference) {
          return Promise.resolve(snapshotFor(reference));
        }
        export async function getDocsFromServer() {
          return { docs: [], size: 0 };
        }
        export async function addDoc(collectionReference, data) {
          const id = "order-" + state.nextOrderId++;
          const reference = {
            type: "document",
            collection: collectionReference.name,
            id,
          };
          state.docs.set(pathFor(reference), { ...data });
          state.writes.push({ type: "add", path: pathFor(reference), data });
          return reference;
        }
        export async function runTransaction(_db, callback) {
          const reads = [];
          const writes = [];
          const transaction = {
            async get(reference) {
              reads.push(pathFor(reference));
              return snapshotFor(reference);
            },
            update(reference, data) {
              writes.push({
                type: "update",
                path: pathFor(reference),
                data: { ...data },
              });
            },
            set(reference, data) {
              writes.push({
                type: "set",
                path: pathFor(reference),
                data: { ...data },
              });
            },
          };

          try {
            const result = await callback(transaction);
            for (const write of writes) {
              const previous = state.docs.get(write.path) ?? {};
              state.docs.set(write.path, { ...previous, ...write.data });
            }
            state.transactions.push({ reads, writes, committed: true });
            return result;
          } catch (error) {
            state.transactions.push({ reads, writes, committed: false });
            throw error;
          }
        }
        export function query(collectionReference, ...constraints) {
          return { collection: collectionReference, constraints };
        }
        export function where(...args) {
          return { type: "where", args };
        }
        export function orderBy(...args) {
          return { type: "orderBy", args };
        }
        export function limit(value) {
          return { type: "limit", value };
        }
        export function startAfter(value) {
          return { type: "startAfter", value };
        }
        export function serverTimestamp() {
          return "server-timestamp";
        }
      `;
    }

    return null;
  },
};

const vite = await createServer({
  configFile: false,
  root: fileURLToPath(new URL("../../", import.meta.url)),
  plugins: [testPlugin],
  ssr: { noExternal: ["firebase"] },
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "silent",
});

const { placeOrder, updateOrderStatus } = await vite.ssrLoadModule(
  "/src/services/orderService.jsx",
);
const { submitPaymentReference, verifyPayment } = await vite.ssrLoadModule(
  "/src/services/paymentService.jsx",
);
const { checkoutValidation } = await vite.ssrLoadModule(
  "/src/validation/checkoutValidation.jsx",
);

after(async () => {
  await vite.close();
  delete globalThis.__orderPaymentTest;
});

function setup(user = { uid: "customer-1", email: "customer@example.test" }) {
  state.auth.currentUser = user;
  state.docs = new Map();
  state.nextOrderId = 1;
  state.transactions = [];
  state.writes = [];
}

function seedProduct({ id = "product-1", stock = 2, price = 25.99 } = {}) {
  state.docs.set(`products/${id}`, {
    title: "Test Product",
    thumbnail: "https://example.test/product.png",
    stock,
    price,
  });
}

function orderInput(paymentMethod, quantity = 1) {
  return {
    customer: {
      fullName: "Customer One",
      email: "customer@example.test",
      phone: "9876543210",
      address: "123 Example Street",
      city: "Example City",
      state: "Example State",
      pincode: "123456",
      paymentMethod,
    },
    cart: [
      {
        id: "product-1",
        title: "Test Product",
        price: 25.99,
        quantity,
      },
    ],
  };
}

function seedUpiPayment(orderId = "order-1") {
  state.docs.set(`users/admin-1`, { role: "admin" });
  state.docs.set(`orders/${orderId}`, {
    userId: "customer-1",
    paymentMethod: "UPI",
    paymentStatus: "Pending",
    status: "Placed",
    total: 25.99,
  });
  state.docs.set(`payments/${orderId}`, {
    orderId,
    userId: "customer-1",
    paymentMethod: "UPI",
    currency: "INR",
    expectedAmount: 2599,
    receivedAmount: null,
    transactionReference: "ABC123XYZ",
    paymentStatus: "Verification Pending",
  });
}

test("checkout validation requires shipping details and allows only COD or UPI", async () => {
  const validValues = {
    fullName: "Customer One",
    email: "customer@example.test",
    phone: "9876543210",
    address: "123 Example Street",
    city: "Example City",
    state: "Example State",
    pincode: "123456",
    paymentMethod: "Cash on Delivery",
  };

  await assert.rejects(checkoutValidation.validate({}));
  await assert.doesNotReject(checkoutValidation.validate(validValues));
  await assert.doesNotReject(
    checkoutValidation.validate({ ...validValues, paymentMethod: "UPI" }),
  );
  await assert.rejects(
    checkoutValidation.validate({
      ...validValues,
      paymentMethod: "Bank Account Transfer",
    }),
  );
});

test("order creation rejects empty carts, bank transfer, and quantities above stock", async () => {
  setup();
  seedProduct();

  await assert.rejects(
    placeOrder({ customer: orderInput("Cash on Delivery").customer, cart: [] }),
    /cart is empty/i,
  );
  await assert.rejects(
    placeOrder(orderInput("Bank Account Transfer")),
    /invalid payment method/i,
  );
  await assert.rejects(
    placeOrder(orderInput("Cash on Delivery", 3)),
    /insufficient stock/i,
  );

  assert.equal(state.writes.length, 0);
});

test("new COD and UPI orders start with Pending payment status", async () => {
  setup();
  seedProduct();

  const codOrder = await placeOrder(orderInput("Cash on Delivery"));
  const upiOrder = await placeOrder(orderInput("UPI"));

  assert.equal(codOrder.status, "Placed");
  assert.equal(codOrder.paymentStatus, "Pending");
  assert.equal(upiOrder.status, "Placed");
  assert.equal(upiOrder.paymentStatus, "Pending");
  assert.equal(state.writes.length, 2);
});

test("COD stays Pending through valid transitions and becomes Paid atomically on delivery", async () => {
  setup();
  state.docs.set("orders/cod-order", {
    paymentMethod: "Cash on Delivery",
    paymentStatus: "Pending",
    status: "Placed",
  });

  for (const status of ["Confirmed", "Processing", "Shipped"]) {
    await updateOrderStatus({ id: "cod-order", status });
    assert.equal(state.docs.get("orders/cod-order").paymentStatus, "Pending");
  }

  await updateOrderStatus({ id: "cod-order", status: "Delivered" });

  assert.deepEqual(
    {
      status: state.docs.get("orders/cod-order").status,
      paymentStatus: state.docs.get("orders/cod-order").paymentStatus,
    },
    { status: "Delivered", paymentStatus: "Paid" },
  );
  assert.deepEqual(
    state.transactions.at(-1).writes[0].data,
    {
      status: "Delivered",
      updatedAt: "server-timestamp",
      paymentStatus: "Paid",
    },
  );
  assert.equal(state.transactions.at(-1).committed, true);
});

test("invalid transitions and unpaid prepaid processing are rejected without writes", async () => {
  setup();
  state.docs.set("orders/cod-order", {
    paymentMethod: "Cash on Delivery",
    paymentStatus: "Pending",
    status: "Placed",
  });
  state.docs.set("orders/upi-order", {
    paymentMethod: "UPI",
    paymentStatus: "Pending",
    status: "Placed",
  });

  await assert.rejects(
    updateOrderStatus({ id: "cod-order", status: "Shipped" }),
    /invalid order status transition/i,
  );
  await assert.rejects(
    updateOrderStatus({ id: "upi-order", status: "Confirmed" }),
    /payment must be verified/i,
  );

  assert.equal(state.transactions.every(({ writes }) => writes.length === 0), true);
  assert.equal(state.docs.get("orders/cod-order").status, "Placed");
  assert.equal(state.docs.get("orders/upi-order").status, "Placed");
});

test("UPI references are validated and saved normalized for the owning customer", async () => {
  setup();
  state.docs.set("orders/order-1", {
    userId: "customer-1",
    paymentMethod: "UPI",
    paymentStatus: "Pending",
    status: "Placed",
    total: 25.99,
  });
  state.docs.set("orders/foreign-order", {
    userId: "customer-2",
    paymentMethod: "UPI",
    paymentStatus: "Pending",
    status: "Placed",
    total: 25.99,
  });

  await assert.rejects(
    submitPaymentReference({
      orderId: "order-1",
      transactionReference: "12345",
    }),
    /valid transaction reference/i,
  );
  assert.equal(state.transactions.length, 0);

  await assert.rejects(
    submitPaymentReference({
      orderId: "foreign-order",
      transactionReference: "ABC123XYZ",
    }),
    /unauthorized payment request/i,
  );
  assert.equal(state.docs.has("payments/foreign-order"), false);

  await submitPaymentReference({
    orderId: "order-1",
    transactionReference: " abc123xyz ",
  });

  assert.equal(
    state.docs.get("payments/order-1").transactionReference,
    "ABC123XYZ",
  );
  assert.equal(
    state.docs.get("payments/order-1").paymentStatus,
    "Verification Pending",
  );
  assert.equal(state.docs.get("payments/order-1").expectedAmount, 2599);
  assert.equal(state.transactions.at(-1).committed, true);
});

test("received UPI verification checks the amount and atomically updates payment, order, and reference", async () => {
  setup({ uid: "admin-1", email: "admin@example.test" });
  seedUpiPayment();

  await assert.rejects(
    verifyPayment({
      orderId: "order-1",
      action: "received",
      receivedAmount: 2598,
      adminNote: "Verified with bank",
      confirmed: true,
    }),
    /received amount must match/i,
  );
  assert.equal(state.transactions.at(-1).writes.length, 0);
  assert.equal(state.docs.get("orders/order-1").paymentStatus, "Pending");

  const result = await verifyPayment({
    orderId: "order-1",
    action: "received",
    receivedAmount: 2599,
    adminNote: "Verified with bank",
    confirmed: true,
  });

  assert.deepEqual(result, { orderId: "order-1", action: "received" });
  assert.equal(state.docs.get("payments/order-1").paymentStatus, "Paid");
  assert.equal(state.docs.get("orders/order-1").paymentStatus, "Paid");
  assert.equal(
    state.docs.get("verifiedTransactions/ABC123XYZ").orderId,
    "order-1",
  );
  assert.equal(state.transactions.at(-1).writes.length, 3);
  assert.equal(state.transactions.at(-1).committed, true);
});

test("UPI not-received verification updates both statuses without reserving the reference", async () => {
  setup({ uid: "admin-1", email: "admin@example.test" });
  seedUpiPayment();

  await verifyPayment({
    orderId: "order-1",
    action: "not-received",
    adminNote: "No matching transfer",
  });

  assert.equal(state.docs.get("payments/order-1").paymentStatus, "Not Received");
  assert.equal(state.docs.get("orders/order-1").paymentStatus, "Not Received");
  assert.equal(state.docs.has("verifiedTransactions/ABC123XYZ"), false);
  assert.equal(state.transactions.at(-1).writes.length, 2);
  assert.equal(state.transactions.at(-1).committed, true);
});

test("duplicate references and non-admin verification are rejected without commits", async () => {
  setup({ uid: "admin-1", email: "admin@example.test" });
  seedUpiPayment();
  state.docs.set("verifiedTransactions/ABC123XYZ", { orderId: "another-order" });

  await assert.rejects(
    verifyPayment({
      orderId: "order-1",
      action: "received",
      receivedAmount: 2599,
      adminNote: "Verified with bank",
      confirmed: true,
    }),
    /already been verified/i,
  );
  assert.equal(state.transactions.at(-1).writes.length, 0);
  assert.equal(state.docs.get("orders/order-1").paymentStatus, "Pending");

  state.docs.delete("verifiedTransactions/ABC123XYZ");
  state.docs.set("users/admin-1", { role: "customer" });
  await assert.rejects(
    verifyPayment({
      orderId: "order-1",
      action: "not-received",
      adminNote: "Not verified",
    }),
    /unauthorized payment verification/i,
  );
  assert.equal(state.transactions.at(-1).writes.length, 0);
});
