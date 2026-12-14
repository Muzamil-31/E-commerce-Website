import assert from "node:assert/strict";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { QueryClient } from "@tanstack/react-query";

const state = {
  auth: null,
  mutations: [],
  orderStatus: async () => {},
  paymentVerification: async () => {},
  queryClient: null,
  toasts: { errors: [], successes: [] },
};

globalThis.__paymentInvalidationTest = state;

const mockIds = new Map([
  ["@tanstack/react-query", "\0payment-invalidation-query"],
  ["react-hot-toast", "\0payment-invalidation-toast"],
  ["./useAuth", "\0payment-invalidation-auth"],
  ["../../hooks/useAuth", "\0payment-invalidation-auth"],
  ["../services/paymentService", "\0payment-invalidation-payment-service"],
  ["../../services/orderService", "\0payment-invalidation-order-service"],
]);

const testPlugin = {
  name: "payment-invalidation-test-mocks",
  enforce: "pre",
  resolveId(id) {
    return mockIds.get(id);
  },
  load(id) {
    if (id === "\0payment-invalidation-query") {
      return `
        const state = globalThis.__paymentInvalidationTest;
        export function useQueryClient() {
          return state.queryClient;
        }
        export function useQuery(options) {
          return options;
        }
        export function useMutation(options) {
          state.mutations.push(options);
          return options;
        }
      `;
    }

    if (id === "\0payment-invalidation-toast") {
      return `
        const state = globalThis.__paymentInvalidationTest;
        export default {
          success(message) {
            state.toasts.successes.push(message);
          },
          error(message) {
            state.toasts.errors.push(message);
          },
        };
      `;
    }

    if (id === "\0payment-invalidation-auth") {
      return `
        export function useAuth() {
          return globalThis.__paymentInvalidationTest.auth;
        }
      `;
    }

    if (id === "\0payment-invalidation-payment-service") {
      return `
        const state = globalThis.__paymentInvalidationTest;
        export async function getAllPayments() {
          return [];
        }
        export function verifyPayment(...args) {
          return state.paymentVerification(...args);
        }
      `;
    }

    if (id === "\0payment-invalidation-order-service") {
      return `
        const state = globalThis.__paymentInvalidationTest;
        export async function getAllOrders() {
          return [];
        }
        export async function getOrderById() {
          return null;
        }
        export function updateOrderStatus(...args) {
          return state.orderStatus(...args);
        }
        export async function confirmPayment() {
          return null;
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
  ssr: { noExternal: ["@tanstack/react-query", "react-hot-toast"] },
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "silent",
});

const { useVerifyPayment } = await vite.ssrLoadModule(
  "/src/hooks/useAdminPayments.jsx",
);
const { useUpdateOrderStatus } = await vite.ssrLoadModule(
  "/src/admin/hooks/useAdminOrders.jsx",
);

after(async () => {
  await vite.close();
  delete globalThis.__paymentInvalidationTest;
});

function setup(userId = "admin-a") {
  state.queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  state.auth = { user: { uid: userId }, isAdmin: true };
  state.mutations = [];
  state.toasts = { errors: [], successes: [] };
  state.paymentVerification = async () => ({ action: "received" });
  state.orderStatus = async () => {};
  return state.queryClient;
}

function queryKeys(userId) {
  return {
    payments: ["payments", "admin", userId],
    orders: ["admin-orders", userId],
    order: ["admin-order", userId],
    dashboard: ["admin-dashboard", userId],
    customers: ["admin-customers", userId],
    customer: ["admin-customer", userId],
    customerStats: ["admin-customer-stats", userId],
  };
}

function seedCaches(queryClient, userIds = ["admin-a", "admin-b"]) {
  for (const userId of userIds) {
    const keys = queryKeys(userId);
    queryClient.setQueryData(keys.payments, [{ owner: userId }]);
    queryClient.setQueryData(keys.orders, [{ owner: userId }]);
    queryClient.setQueryData(keys.order, [{ owner: userId }]);
    queryClient.setQueryData(keys.dashboard, [{ owner: userId }]);
    queryClient.setQueryData(keys.customers, [{ owner: userId }]);
    queryClient.setQueryData(keys.customer, [{ owner: userId }]);
    queryClient.setQueryData(keys.customerStats, { owner: userId });
  }
}

function isInvalidated(queryClient, key) {
  return queryClient.getQueryState(key)?.isInvalidated ?? false;
}

function getMutation(hook) {
  state.mutations = [];
  hook();
  assert.equal(state.mutations.length, 1);
  return state.mutations[0];
}

test("UPI received verification invalidates payment, dashboard, and customer caches for its admin", async (t) => {
  const queryClient = setup();
  t.after(() => queryClient.clear());
  seedCaches(queryClient);

  const mutation = getMutation(useVerifyPayment);
  await mutation.mutationFn({ orderId: "order-1", action: "received" });
  await mutation.onSuccess({ action: "received" });

  const adminA = queryKeys("admin-a");
  const adminB = queryKeys("admin-b");
  for (const key of Object.values(adminA)) {
    assert.equal(isInvalidated(queryClient, key), true);
  }
  for (const key of Object.values(adminB)) {
    assert.equal(isInvalidated(queryClient, key), false);
  }
  assert.deepEqual(state.toasts.successes, ["Payment verified successfully!"]);
});

test("UPI not-received invalidates payment and dashboard data but not paid-customer statistics", async (t) => {
  const queryClient = setup();
  t.after(() => queryClient.clear());
  seedCaches(queryClient);

  const mutation = getMutation(useVerifyPayment);
  await mutation.onSuccess({ action: "not-received" });

  const adminA = queryKeys("admin-a");
  for (const key of [
    adminA.payments,
    adminA.orders,
    adminA.order,
    adminA.dashboard,
  ]) {
    assert.equal(isInvalidated(queryClient, key), true);
  }
  for (const key of [
    adminA.customers,
    adminA.customer,
    adminA.customerStats,
  ]) {
    assert.equal(isInvalidated(queryClient, key), false);
  }
  for (const key of Object.values(queryKeys("admin-b"))) {
    assert.equal(isInvalidated(queryClient, key), false);
  }
  assert.deepEqual(
    state.toasts.successes,
    ["Payment marked as not received."],
  );
});

test("failed payment verification reports the error without invalidating caches", async (t) => {
  const queryClient = setup();
  t.after(() => queryClient.clear());
  seedCaches(queryClient, ["admin-a"]);
  state.paymentVerification = async () => {
    throw new Error("Verification failed");
  };

  const mutation = getMutation(useVerifyPayment);
  await assert.rejects(
    mutation.mutationFn({ orderId: "order-1", action: "received" }),
    /Verification failed/,
  );
  mutation.onError(new Error("Verification failed"));

  for (const key of Object.values(queryKeys("admin-a"))) {
    assert.equal(isInvalidated(queryClient, key), false);
  }
  assert.deepEqual(state.toasts.errors, ["Verification failed"]);
});

test("COD delivery invalidates customer statistics and other affected caches", async (t) => {
  const queryClient = setup();
  t.after(() => queryClient.clear());
  seedCaches(queryClient);
  queryClient.setQueryData(["admin-orders", "admin-a"], [
    {
      id: "order-1",
      paymentMethod: "Cash on Delivery",
      paymentStatus: "Pending",
    },
  ]);

  const mutation = getMutation(useUpdateOrderStatus);
  await mutation.onSuccess(undefined, {
    id: "order-1",
    status: "Delivered",
  });

  const adminA = queryKeys("admin-a");
  for (const key of [
    adminA.orders,
    adminA.order,
    adminA.dashboard,
    adminA.customers,
    adminA.customer,
    adminA.customerStats,
  ]) {
    assert.equal(isInvalidated(queryClient, key), true);
  }
  for (const key of Object.values(queryKeys("admin-b"))) {
    assert.equal(isInvalidated(queryClient, key), false);
  }
});
