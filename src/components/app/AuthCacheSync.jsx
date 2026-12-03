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
        predicate: (query) =>
          privateKeys.includes(query.queryKey[0]) &&
          query.queryKey[1] === oldUid,
      };

      void queryClient.cancelQueries(filters);

      queryClient.removeQueries(filters);
    }

    previousUid.current = uid;
  }, [uid, loading, queryClient]);

  return null;
}

export default AuthCacheSync;
