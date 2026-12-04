import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useAuth } from "../../hooks/useAuth";

function AuthCacheSync() {
  const { user, loading } = useAuth();

  const queryClient = useQueryClient();
  const previousUid = useRef(undefined);

  const uid = user?.uid || null;

  useEffect(() => {
    if (loading) return;

    const oldUid = previousUid.current;

    if (oldUid && oldUid !== uid) {
      const privateKeys = [
        "orders",
        "order",
        "admin-orders",
        "admin-order",
        "admin-dashboard",
        "admin-customers",
        "admin-customer",
      ];

      const filters = {
        predicate: (query) => {
          const [key, type, userId] = query.queryKey;

          // Private order and admin queries
          const isPrivateQuery = privateKeys.includes(key) && type === oldUid;

          // Private review queries
          const isPrivateReview =
            key === "reviews" &&
            ["customer", "eligibility", "admin"].includes(type) &&
            userId === oldUid;

          return isPrivateQuery || isPrivateReview;
        },
      };

      void queryClient.cancelQueries(filters);

      queryClient.removeQueries(filters);
    }

    previousUid.current = uid;
  }, [uid, loading, queryClient]);

  return null;
}

export default AuthCacheSync;
