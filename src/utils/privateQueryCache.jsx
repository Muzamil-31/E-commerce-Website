const adminQueryKeys = new Set([
  "admin-dashboard",
  "admin-customers",
  "admin-customer-cursors",
  "admin-customer-count",
  "admin-customer",
  "admin-customer-stats",
  "admin-orders",
  "admin-order",
]);

function getQueryOwner(queryKey) {
  const [key, scope, userId] = queryKey;

  if (key === "orders" || key === "paymentOrder" || key === "profile") {
    return scope;
  }

  if (key === "payments") {
    return scope === "admin" ? userId : scope;
  }

  if (adminQueryKeys.has(key)) {
    return scope;
  }

  if (
    key === "reviews" &&
    ["customer", "eligibility", "admin"].includes(scope)
  ) {
    return userId;
  }

  return undefined;
}

export function clearPrivateUserCache(queryClient, uid = null) {
  const filters = {
    predicate: (query) => {
      const [key, scope] = query.queryKey;
      const isPrivate =
        key === "orders" ||
        key === "payments" ||
        key === "paymentOrder" ||
        key === "profile" ||
        adminQueryKeys.has(key) ||
        (key === "reviews" &&
          ["customer", "eligibility", "admin"].includes(scope));

      if (!isPrivate) return false;

      const owner = getQueryOwner(query.queryKey);
      return uid === null || owner === undefined || owner === uid;
    },
  };

  void queryClient.cancelQueries(filters);
  queryClient.removeQueries(filters);
  queryClient.getMutationCache().clear();
}
