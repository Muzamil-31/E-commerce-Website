import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function loadUtilityModule(fileName) {
  const source = await readFile(new URL(fileName, import.meta.url), "utf8");
  const sourceUrl = `data:text/javascript;charset=utf-8,${encodeURIComponent(source)}`;

  return import(sourceUrl);
}

const [catalogQuery, productFilters] = await Promise.all([
  loadUtilityModule("./catalogQuery.jsx"),
  loadUtilityModule("./productFilters.jsx"),
]);

const {
  buildCatalogOrderPlan,
  buildCatalogQueryPlan,
  canUseServerQuery,
  NO_MATCH,
  resolveCatalogCategory,
} = catalogQuery;
const { filterAndSortProducts, sortProducts } = productFilters;

test("catalog query mode keeps substring and derived filters on the full catalog", () => {
  assert.equal(canUseServerQuery(), true);
  assert.equal(canUseServerQuery({ search: "shoe" }), false);
  assert.equal(canUseServerQuery({ rating: 4 }), false);
  assert.equal(canUseServerQuery({ topRatedOnly: true }), false);
  assert.equal(canUseServerQuery({ offersOnly: true }), false);
  assert.equal(canUseServerQuery({ sort: "newest" }), false);
  assert.equal(canUseServerQuery({ sort: "name-asc" }), false);
});

test("price filtering uses server pagination only with price ordering", () => {
  assert.equal(
    canUseServerQuery({ priceSelected: true, sort: "newest" }),
    false,
  );
  assert.equal(
    canUseServerQuery({ priceSelected: true, sort: "price-low" }),
    true,
  );
  assert.equal(
    canUseServerQuery({ priceSelected: true, sort: "price-high" }),
    true,
  );
});

test("category and collection filters resolve to one exact category plan", () => {
  assert.deepEqual(
    resolveCatalogCategory({
      category: "mens-shirts",
      collection: "men",
      collectionCategories: ["mens-shirts", "mens-shoes"],
    }),
    { op: "==", field: "category", value: "mens-shirts" },
  );
  assert.equal(
    resolveCatalogCategory({
      category: "laptops",
      collection: "men",
      collectionCategories: ["mens-shirts", "mens-shoes"],
    }),
    NO_MATCH,
  );
});

test("Firestore plans retain price/category constraints and deterministic cursors", () => {
  const categoryPlan = resolveCatalogCategory({ category: "laptops" });

  assert.deepEqual(buildCatalogQueryPlan({ categoryPlan, priceMax: 500 }), [
    { type: "where", field: "category", op: "==", value: "laptops" },
    { type: "where", field: "price", op: "<=", value: 500 },
  ]);
  assert.deepEqual(buildCatalogOrderPlan("price-low"), [
    { field: "price", direction: "asc" },
    { field: "__name__", direction: "asc" },
  ]);
});

test("full-catalog search matches title, category, and brand", () => {
  const products = [
    { id: "1", title: "Boot", category: "mens-shoes", brand: "North" },
    { id: "2", title: "Phone", category: "electronics", brand: "Bootle" },
    { id: "3", title: "Laptop", category: "electronics", brand: "Other" },
  ];

  assert.deepEqual(
    filterAndSortProducts(products, { search: "boot" }).map((item) => item.id),
    ["1", "2"],
  );
});

test("full-catalog sorting uses creation timestamps and numeric prices", () => {
  const products = [
    { id: "older", createdAt: { seconds: 10 }, price: 40 },
    { id: "newer", createdAt: { seconds: 20 }, price: 15 },
    { id: "legacy", price: 5 },
  ];

  assert.deepEqual(
    sortProducts(products, "newest").map((product) => product.id),
    ["newer", "older", "legacy"],
  );
  assert.deepEqual(
    sortProducts(products, "price-high").map((product) => product.id),
    ["older", "newer", "legacy"],
  );
  assert.deepEqual(
    sortProducts(products, "price-low").map((product) => product.id),
    ["legacy", "newer", "older"],
  );
});
