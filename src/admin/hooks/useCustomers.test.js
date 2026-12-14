import assert from "node:assert/strict";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryObserver } from "@tanstack/react-query";

const state = {
  React,
  QueryObserver,
  auth: null,
  datasets: new Map(),
  page: "1",
  queryClient: null,
  queryOptions: [],
  serviceCalls: {
    counts: [],
    cursors: [],
    pages: [],
  },
};

globalThis.__customerPaginationTest = state;

const mockIds = new Map([
  ["../components/customers/CustomerTable", "\0customer-table"],
  ["react", "\0customer-pagination-react"],
  ["@tanstack/react-query", "\0customer-pagination-query"],
  ["react-router-dom", "\0customer-pagination-router"],
  ["../../services/customerService", "\0customer-pagination-service"],
  ["../../hooks/useAuth", "\0customer-pagination-auth"],
]);

const testPlugin = {
  name: "customer-pagination-test-mocks",
  enforce: "pre",
  resolveId(id) {
    return mockIds.get(id);
  },
  load(id) {
    if (id === "\0customer-table") return "export default () => null";
    if (id === "\0customer-pagination-react") {
      return `
        export const { useState, useMemo, useEffect } = globalThis.__customerPaginationTest.React;
        export const useCallback = (callback) => callback;
      `;
    }

    if (id === "\0customer-pagination-query") {
      return `
        const state = globalThis.__customerPaginationTest;
        export function useQueryClient() {
          return state.queryClient;
        }
        export function useQuery(options) {
          state.queryOptions.push(options);
          const observer = new state.QueryObserver(state.queryClient, options);
          return observer.getCurrentResult();
        }
      `;
    }

    if (id === "\0customer-pagination-router") {
      return `
        export function useSearchParams() {
          return [new URLSearchParams(globalThis.__customerPaginationTest.page)];
        }
      `;
    }

    if (id === "\0customer-pagination-service") {
      return `
        const state = globalThis.__customerPaginationTest;
        function dataset() {
          return state.datasets.get(state.auth.user.uid) ?? [];
        }
        export async function getCustomerCount() {
          state.serviceCalls.counts.push(state.auth.user.uid);
          if (state.countError) throw state.countError;
          return dataset().length;
        }
        export async function getCustomerCursor({ lastDoc = null, pageSize }) {
          const customers = dataset();
          const start = lastDoc ? lastDoc.index + 1 : 0;
          const page = customers.slice(start, start + pageSize);
          state.serviceCalls.cursors.push({
            userId: state.auth.user.uid,
            start,
          });
          return {
            lastDoc: page.length === pageSize
              ? { id: page.at(-1).id, index: start + page.length - 1 }
              : null,
          };
        }
        export async function getCustomers({ lastDoc = null, pageSize }) {
          const customers = dataset();
          const start = lastDoc ? lastDoc.index + 1 : 0;
          const page = customers.slice(start, start + pageSize);
          state.serviceCalls.pages.push({
            userId: state.auth.user.uid,
            start,
          });
          if (state.pageError) throw state.pageError;
          return {
            customers: page,
            lastDoc: page.length === pageSize
              ? { id: page.at(-1).id, index: start + page.length - 1 }
              : null,
          };
        }
        export async function getAllCustomers() {
          return { customers: dataset(), total: dataset().length };
        }
        export async function getCustomerById() {
          throw new Error("Not used by this test.");
        }
        export async function getCustomerStats() {
          throw new Error("Not used by this test.");
        }
      `;
    }

    if (id === "\0customer-pagination-auth") {
      return `
        export function useAuth() {
          return globalThis.__customerPaginationTest.auth;
        }
      `;
    }

    return null;
  },
};

const vite = await createServer({
  configFile: false,
  root: fileURLToPath(new URL("../../../", import.meta.url)),
  plugins: [testPlugin],
  ssr: { external: ["react/jsx-dev-runtime", "react/jsx-runtime"], noExternal: [/^react$/, "@tanstack/react-query", "react-router-dom"] },
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "silent",
});

const { useCustomers } = await vite.ssrLoadModule(
  "/src/admin/hooks/useCustomers.jsx",
);
const { default: ManageCustomers } = await vite.ssrLoadModule(
  "/src/admin/pages/ManageCustomers.jsx",
);
const { clearPrivateUserCache } = await vite.ssrLoadModule(
  "/src/utils/privateQueryCache.jsx",
);

after(async () => {
  await vite.close();
  delete globalThis.__customerPaginationTest;
});

function makeCustomers(count, userId) {
  return Array.from({ length: count }, (_, index) => ({
    id: `${userId}-customer-${index + 1}`,
    fullName: `Customer ${index + 1}`,
  }));
}

function setup({ datasets, userId = "admin-a", page = "1" }) {
  state.countError = null;
  state.pageError = null;
  state.queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  state.datasets = new Map(
    Object.entries(datasets).map(([uid, count]) => [
      uid,
      makeCustomers(count, uid),
    ]),
  );
  state.auth = { user: { uid: userId }, isAdmin: true };
  state.page = `page=${page}`;
  state.queryOptions = [];
  state.serviceCalls = { counts: [], cursors: [], pages: [] };
  return state.queryClient;
}

function renderCustomers(page, userId = state.auth.user.uid) {
  state.page = `page=${page}`;
  state.auth = { user: { uid: userId }, isAdmin: true };
  state.queryOptions = [];
  // The hook dependencies are mocked for this isolated hook-level test.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return useCustomers();
}

function needsFetch(queryClient, options) {
  const queryState = queryClient.getQueryState(options.queryKey);
  return (
    options.enabled &&
    (!queryState || queryState.status !== "success" || queryState.isInvalidated)
  );
}

async function loadCustomers(page, userId = state.auth.user.uid) {
  const queryClient = state.queryClient;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const result = renderCustomers(page, userId);
    const pending = state.queryOptions.filter((options) =>
      needsFetch(queryClient, options),
    );

    if (pending.length === 0) return result;

    await Promise.all(
      pending.map((options) => queryClient.fetchQuery(options)),
    );
  }

  throw new Error("Customer queries did not settle.");
}

test("empty customer results render with a zero count", async (t) => {
  const queryClient = setup({ datasets: { "admin-a": 0 } });
  t.after(() => queryClient.clear());

  const result = await loadCustomers(1);

  assert.deepEqual(result.data.customers, []);
  assert.equal(result.data.total, 0);
  assert.equal(result.currentPage, 1);
  assert.equal(result.totalPages, 0);
});

test("single-page customer results report the count and one page", async (t) => {
  const queryClient = setup({ datasets: { "admin-a": 3 } });
  t.after(() => queryClient.clear());

  const result = await loadCustomers(1);

  assert.equal(result.data.customers.length, 3);
  assert.equal(result.data.total, 3);
  assert.equal(result.totalPages, 1);
  assert.equal(state.serviceCalls.pages.length, 1);
});

test("next and previous page navigation reuses cached page data and count", async (t) => {
  const queryClient = setup({ datasets: { "admin-a": 25 } });
  t.after(() => queryClient.clear());

  const first = await loadCustomers(1);
  const second = await loadCustomers(2);
  const third = await loadCustomers(3);
  const previous = await loadCustomers(2);
  const next = await loadCustomers(3);

  assert.equal(first.data.customers[0].id, "admin-a-customer-1");
  assert.equal(second.data.customers[0].id, "admin-a-customer-11");
  assert.equal(third.data.customers[0].id, "admin-a-customer-21");
  assert.deepEqual(previous.data, second.data);
  assert.deepEqual(next.data, third.data);
  assert.equal(state.serviceCalls.counts.length, 1);
  assert.equal(state.serviceCalls.pages.length, 3);
});

test("direct navigation to a later page walks and caches preceding cursors", async (t) => {
  const queryClient = setup({ datasets: { "admin-a": 25 }, page: "3" });
  t.after(() => queryClient.clear());

  const result = await loadCustomers(3);

  assert.equal(result.currentPage, 3);
  assert.equal(result.data.customers[0].id, "admin-a-customer-21");
  assert.deepEqual(
    state.serviceCalls.cursors.map(({ start }) => start),
    [0, 10],
  );
  assert.deepEqual(
    state.serviceCalls.pages.map(({ start }) => start),
    [20],
  );
});

test("invalid pages fall back to page one and out-of-range pages clamp", async (t) => {
  const queryClient = setup({ datasets: { "admin-a": 25 } });
  t.after(() => queryClient.clear());

  const invalid = await loadCustomers("not-a-page");
  const zero = await loadCustomers("0");
  const outOfRange = await loadCustomers("99");

  assert.equal(invalid.currentPage, 1);
  assert.equal(zero.currentPage, 1);
  assert.equal(outOfRange.currentPage, 3);
  assert.equal(outOfRange.totalPages, 3);
  assert.equal(outOfRange.data.customers.length, 5);
  assert.equal(state.serviceCalls.counts.length, 1);
});

test("cursor queries are reused when a cached page is refetched", async (t) => {
  const queryClient = setup({ datasets: { "admin-a": 25 } });
  t.after(() => queryClient.clear());

  await loadCustomers(3);
  const cursorCalls = state.serviceCalls.cursors.length;

  queryClient.removeQueries({
    queryKey: ["admin-customers", "admin-a", 3, 10],
    exact: true,
  });

  const result = await loadCustomers(3);

  assert.equal(result.data.customers[0].id, "admin-a-customer-21");
  assert.equal(state.serviceCalls.cursors.length, cursorCalls);
  assert.equal(state.serviceCalls.pages.length, 2);
});

test("manual refresh invalidates count, pages, and cursors before refetching", async (t) => {
  const queryClient = setup({ datasets: { "admin-a": 25 } });
  t.after(() => queryClient.clear());

  const result = await loadCustomers(3);
  state.datasets.set("admin-a", makeCustomers(12, "admin-a"));

  const refreshed = await result.refetch();
  assert.equal(renderCustomers(3).currentPage, 2);

  assert.deepEqual(
    refreshed.customers.map((customer) => customer.id),
    ["admin-a-customer-11", "admin-a-customer-12"],
  );
  assert.equal(state.serviceCalls.counts.length, 2);
  assert.equal(state.serviceCalls.cursors.length, 3);
  assert.equal(state.serviceCalls.pages.length, 2);
  assert.equal(
    queryClient.getQueryState(["admin-customers", "admin-a", 3, 10])
      .isInvalidated,
    true,
  );
});

test("admin users receive isolated count, page, and cursor cache entries", async (t) => {
  const queryClient = setup({
    datasets: { "admin-a": 2, "admin-b": 2 },
  });
  t.after(() => queryClient.clear());

  const adminA = await loadCustomers(1, "admin-a");
  const adminB = await loadCustomers(1, "admin-b");
  const adminAAgain = await loadCustomers(1, "admin-a");

  assert.equal(adminA.data.customers[0].id, "admin-a-customer-1");
  assert.equal(adminB.data.customers[0].id, "admin-b-customer-1");
  assert.deepEqual(adminAAgain.data, adminA.data);
  assert.deepEqual(state.serviceCalls.counts, ["admin-a", "admin-b"]);
});

test("private customer cache cleanup removes only the requested admin entries", (t) => {
  const queryClient = setup({
    datasets: { "admin-a": 1, "admin-b": 1 },
  });
  t.after(() => queryClient.clear());

  const privateKeys = (userId) => [
    ["admin-customer-count", userId],
    ["admin-customer-cursors", userId, 1, 10],
    ["admin-customers", userId, 1, 10],
    ["admin-customer", userId, "customer-1", 1, 10],
    ["admin-customer-stats", userId],
  ];

  for (const userId of ["admin-a", "admin-b"]) {
    for (const key of privateKeys(userId)) {
      queryClient.setQueryData(key, { owner: userId });
    }
  }

  clearPrivateUserCache(queryClient, "admin-a");

  for (const key of privateKeys("admin-a")) {
    assert.equal(queryClient.getQueryData(key), undefined);
  }
  for (const key of privateKeys("admin-b")) {
    assert.deepEqual(queryClient.getQueryData(key), { owner: "admin-b" });
  }
});

function startScenario(t) {
  const client = setup({ datasets: { "admin-a": 25 } });
  t.after(() => client.clear());
  return client;
}

function assertRetryVisible() {
  const html = renderToStaticMarkup(React.createElement(ManageCustomers));
  assert.match(html, /Failed to load customers/);
  assert.match(html, /Try Again/);
}

async function failCount(client, code, page = 2) {
  renderCustomers(page);
  state.countError = Object.assign(new Error(code), { code });
  await assert.rejects(client.fetchQuery(state.queryOptions[0]), { code });
  return renderCustomers(page);
}

for (const code of ["permission-denied", "resource-exhausted"]) {
  test("page two shows retry when count fails with " + code, async (t) => {
    const result = await failCount(startScenario(t), code);
    assert.equal(result.error.code, code);
    assert.equal(result.isLoading, false);
    assert.equal(result.isFetching, false);
    assertRetryVisible();
    assert.equal(state.serviceCalls.pages.length, 0);
  });
}

test("disabled second page is pending and idle until the count loads", (t) => {
  startScenario(t);
  const result = renderCustomers(2);
  assert.equal(state.queryOptions[1].enabled, false);
  assert.equal(result.isPending, true);
  assert.equal(result.fetchStatus, "idle");
  assert.equal(result.isLoading, false);
});

test("another count failure keeps retry available without fetching a page", async (t) => {
  const result = await failCount(startScenario(t), "permission-denied");
  await result.refetch();
  assert.equal(state.serviceCalls.counts.length, 2);
  assert.equal(state.serviceCalls.cursors.length, 0);
  assert.equal(state.serviceCalls.pages.length, 0);
  assertRetryVisible();
});

test("successful retry after count failure loads the requested page", async (t) => {
  const result = await failCount(startScenario(t), "resource-exhausted");
  state.countError = null;
  await result.refetch();
  const recovered = renderCustomers(2);
  assert.equal(recovered.isError, false);
  assert.equal(recovered.data.customers[0].id, "admin-a-customer-11");
});

test("page one count error takes priority over an active page load", async (t) => {
  const client = startScenario(t);
  await failCount(client, "permission-denied", 1);
  const request = client.fetchQuery(state.queryOptions[1]);
  const result = renderCustomers(1);
  assert.equal(result.isLoading, true);
  assert.equal(result.isError, true);
  assertRetryVisible();
  await request;
});

test("failed count refresh retains cached rows without fetching from stale count", async (t) => {
  startScenario(t);
  const previous = await loadCustomers(2);
  state.countError = new Error("count unavailable");
  await previous.refetch();
  const result = renderCustomers(2);
  assert.equal(result.isError, true);
  assert.deepEqual(result.data, previous.data);
  assert.equal(state.serviceCalls.pages.length, 1);
  assert.equal(state.serviceCalls.cursors.length, 1);
  assertRetryVisible();
});

test("page failure after count success resolves refresh and exposes retry", async (t) => {
  startScenario(t);
  state.pageError = new Error("page unavailable");
  await renderCustomers(2).refetch();
  const result = renderCustomers(2);
  assert.equal(result.hasCount, true);
  assert.equal(result.error, state.pageError);
  assertRetryVisible();
  state.pageError = null;
  await result.refetch();
  assert.equal(renderCustomers(2).isError, false);
});
