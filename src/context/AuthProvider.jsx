import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";

import { auth } from "../config/firebase";
import { AuthContext } from "./AuthContext";
import { getUserProfile } from "../services/userService";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let requestId = 0;

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      const currentRequest = ++requestId;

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
  }, []);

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
