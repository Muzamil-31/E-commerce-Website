import { useState, useEffect, useRef } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { useQueryClient } from "@tanstack/react-query";
import { useDispatch } from "react-redux";

import { auth } from "../config/firebase";
import { AuthContext } from "./AuthContext";
import { getUserProfile } from "../services/userService";
import { getSessionActivityStorageKey } from "../config/sessionConfig";
import { hydrateState, setPersistenceUser } from "../redux/persistState";

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const previousUid = useRef(null);

  useEffect(() => {
    let active = true;
    let requestId = 0;

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      const currentRequest = ++requestId;
      const nextUid = currentUser?.uid || null;

      if (previousUid.current !== nextUid) {
        queryClient.clear();

        if (previousUid.current) {
          try {
            window.localStorage.removeItem(
              getSessionActivityStorageKey(previousUid.current),
            );
          } catch (error) {
            console.error(
              "Unable to clear the previous session state:",
              error,
            );
          }
        }

        dispatch(hydrateState(setPersistenceUser(nextUid)));
      }
      previousUid.current = nextUid;

      setLoading(true);
      setUser(currentUser);
      setRole(null);

      try {
        if (currentUser) {
          const profile = await getUserProfile(currentUser);

          if (active && currentRequest === requestId) {
            setRole(profile.role);
          }
        }
      } catch (error) {
        console.error("Failed to load user profile:", error);
      } finally {
        if (active && currentRequest === requestId) {
          setLoading(false);
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [dispatch, queryClient]);

  const isAdmin = role === "admin";

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAdmin,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
