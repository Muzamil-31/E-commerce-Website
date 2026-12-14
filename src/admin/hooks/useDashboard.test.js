import assert from "node:assert/strict";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { QueryClient, QueryObserver } from "@tanstack/react-query";

const vite = await createServer({
  configFile: false,
  root: fileURLToPath(new URL("../../../", import.meta.url)),
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "silent",
});

const {
  fetchAdminPayments,
  refetchDashboardWithFreshPayments,
} = await vite.ssrLoadModule("/src/admin/hooks/useDashboard.jsx");
const { clearPrivateUserCache } = await vite.ssrLoadModule(
  "/src/utils/privateQueryCache.jsx",
);

after(async () => {
  await vite.close();
});

test("admin payment data is shared, user-scoped, and deduplicated", async (t) => {
  const queryClient = new QueryClient();
  t.after(() => queryClient.clear());

  let fetchCount = 0;
  const fetchPayments = async () => {
    fetchCount += 1;
    await new Promise((resolve) => setTimeout(resolve, 10));
    return [{ id: "payment-1" }];
  };

  const [dashboardPayments, managementPayments] = await Promise.all([
    fetchAdminPayments(queryClient, "admin-a", fetchPayments),
    fetchAdminPayments(queryClient, "admin-a", fetchPayments),
  ]);

  assert.deepEqual(dashboardPayments, [{ id: "payment-1" }]);
  assert.deepEqual(managementPayments, dashboardPayments);
  assert.equal(fetchCount, 1);

  await fetchAdminPayments(queryClient, "admin-b", fetchPayments);
  assert.equal(fetchCount, 2);

  const cachedQuery = queryClient.getQueryCache().find({
    queryKey: ["payments", "admin", "admin-a"],
    exact: true,
  });

  assert.equal(cachedQuery.options.staleTime, 2 * 60 * 1000);
  assert.equal(cachedQuery.options.gcTime, 10 * 60 * 1000);
  assert.equal(cachedQuery.options.retry, false);
});

test("expired admin payment data is fetched again", async (t) => {
  const queryClient = new QueryClient();
  t.after(() => queryClient.clear());

  let fetchCount = 0;
  const fetchPayments = async () => {
    fetchCount += 1;
    return [{ id: `payment-${fetchCount}` }];
  };

  await fetchAdminPayments(queryClient, "admin-a", fetchPayments);
  queryClient.setQueryData(
    ["payments", "admin", "admin-a"],
    [{ id: "expired-payment" }],
    { updatedAt: Date.now() - 2 * 60 * 1000 - 1 },
  );

  const refreshed = await fetchAdminPayments(
    queryClient,
    "admin-a",
    fetchPayments,
  );

  assert.deepEqual(refreshed, [{ id: "payment-2" }]);
  assert.equal(fetchCount, 2);
});

test("manual dashboard refresh invalidates only that admin payment cache", async (t) => {
  const queryClient = new QueryClient();
  t.after(() => queryClient.clear());

  const fetchCounts = new Map();
  const fetchPayments = (userId) => async () => {
    const fetchCount = (fetchCounts.get(userId) || 0) + 1;
    fetchCounts.set(userId, fetchCount);
    return [{ id: `payment-${userId}-${fetchCount}` }];
  };

  await fetchAdminPayments(
    queryClient,
    "admin-a",
    fetchPayments("admin-a"),
  );
  await fetchAdminPayments(
    queryClient,
    "admin-b",
    fetchPayments("admin-b"),
  );

  const refreshed = await refetchDashboardWithFreshPayments(
    queryClient,
    "admin-a",
    () => fetchAdminPayments(queryClient, "admin-a", fetchPayments("admin-a")),
  );

  assert.deepEqual(refreshed, [{ id: "payment-admin-a-2" }]);
  assert.equal(fetchCounts.get("admin-a"), 2);
  assert.equal(fetchCounts.get("admin-b"), 1);
});

test("concurrent payment and dashboard invalidation fetches updated data once", async (t) => {
  const queryClient = new QueryClient();
  t.after(() => queryClient.clear());

  const userId = "admin-a";
  const paymentQueryKey = ["payments", "admin", userId];
  const dashboardQueryKey = ["admin-dashboard", userId];
  let version = 1;
  let fetchCount = 0;
  const fetchPayments = async () => {
    const fetchedVersion = version;
    fetchCount += 1;
    await new Promise((resolve) => setTimeout(resolve, 10));
    return [{ version: fetchedVersion }];
  };
  const paymentQueryOptions = {
    queryKey: paymentQueryKey,
    queryFn: fetchPayments,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: false,
  };

  await queryClient.fetchQuery(paymentQueryOptions);
  queryClient.setQueryData(dashboardQueryKey, [{ version: 1 }]);

  const paymentObserver = new QueryObserver(
    queryClient,
    paymentQueryOptions,
  );
  const dashboardObserver = new QueryObserver(queryClient, {
    queryKey: dashboardQueryKey,
    queryFn: () =>
      fetchAdminPayments(queryClient, userId, fetchPayments),
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    retry: false,
  });
  const unsubscribePayments = paymentObserver.subscribe(() => {});
  const unsubscribeDashboard = dashboardObserver.subscribe(() => {});

  t.after(() => {
    unsubscribePayments();
    unsubscribeDashboard();
  });

  version = 2;
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: paymentQueryKey }),
    queryClient.invalidateQueries({ queryKey: dashboardQueryKey }),
  ]);

  assert.equal(fetchCount, 2);
  assert.deepEqual(queryClient.getQueryData(paymentQueryKey), [{ version: 2 }]);
  assert.deepEqual(
    queryClient.getQueryData(dashboardQueryKey),
    [{ version: 2 }],
  );
});

test("private cache cleanup removes scoped payment entries", (t) => {
  const queryClient = new QueryClient();
  t.after(() => queryClient.clear());

  queryClient.setQueryData(
    ["payments", "admin", "admin-a"],
    [{ id: "private-a" }],
  );
  queryClient.setQueryData(
    ["payments", "admin", "admin-b"],
    [{ id: "private-b" }],
  );

  clearPrivateUserCache(queryClient, "admin-a");

  assert.equal(
    queryClient.getQueryData(["payments", "admin", "admin-a"]),
    undefined,
  );
  assert.deepEqual(
    queryClient.getQueryData(["payments", "admin", "admin-b"]),
    [{ id: "private-b" }],
  );
});
