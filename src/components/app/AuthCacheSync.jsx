import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useAuth } from "../../hooks/useAuth";
import { clearPrivateUserCache } from "../../utils/privateQueryCache";

function AuthCacheSync() {
  const { user } = useAuth();

  const queryClient = useQueryClient();
  const previousUid = useRef(undefined);

  const uid = user?.uid || null;

  useEffect(() => {
    const oldUid = previousUid.current;

    if (oldUid !== undefined && oldUid !== uid) {
      clearPrivateUserCache(queryClient, oldUid);
    }

    previousUid.current = uid;
  }, [uid, queryClient]);

  return null;
}

export default AuthCacheSync;
