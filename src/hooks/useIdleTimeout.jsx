import { useCallback, useEffect, useRef, useState } from "react";

import {
  getSessionActivityStorageKey,
  SESSION_CONFIG,
} from "../config/sessionConfig";

function useIdleTimeout({ enabled, userId, timeoutMs, onLogout }) {
  const [showWarning, setShowWarning] = useState(false);
  const [remaining, setRemaining] = useState(
    SESSION_CONFIG.WARNING_DURATION / 1000,
  );

  const lastActivity = useRef(0);
  const lastPersistedActivity = useRef(0);
  const warningRef = useRef(false);
  const expiredRef = useRef(false);
  const onLogoutRef = useRef(onLogout);
  const storageKeyRef = useRef("");

  useEffect(() => {
    onLogoutRef.current = onLogout;
  }, [onLogout]);

  const expireSession = useCallback((reason = "manual", broadcast = true) => {
    if (expiredRef.current) return;

    expiredRef.current = true;
    warningRef.current = false;
    setShowWarning(false);

    if (broadcast && storageKeyRef.current) {
      try {
        window.localStorage.setItem(
          storageKeyRef.current,
          JSON.stringify({ timestamp: Date.now(), action: "logout", reason }),
        );
      } catch (error) {
        console.error("Unable to synchronize the session timeout:", error);
      }
    }

    void onLogoutRef.current(reason);
  }, []);

  const continueSession = useCallback(() => {
    if (expiredRef.current || !warningRef.current) return;

    const now = Date.now();
    if (now - lastActivity.current >= timeoutMs) {
      expireSession("timeout");
      return;
    }

    lastActivity.current = now;
    lastPersistedActivity.current = now;
    warningRef.current = false;
    setShowWarning(false);
    setRemaining(SESSION_CONFIG.WARNING_DURATION / 1000);

    try {
      window.localStorage.setItem(
        storageKeyRef.current,
        JSON.stringify({ timestamp: now, action: "continue" }),
      );
    } catch (error) {
      console.error("Unable to synchronize the session timeout:", error);
    }
  }, [expireSession, timeoutMs]);

  useEffect(() => {
    if (!enabled || !userId) return undefined;

    const storageKey = getSessionActivityStorageKey(userId);
    storageKeyRef.current = storageKey;
    warningRef.current = false;
    expiredRef.current = false;

    function readSharedActivity() {
      try {
        const value = window.localStorage.getItem(storageKey);
        return value ? JSON.parse(value) : null;
      } catch (error) {
        console.error("Unable to read the session activity:", error);
        return null;
      }
    }

    function persistActivity(timestamp, action = "activity") {
      try {
        window.localStorage.setItem(
          storageKey,
          JSON.stringify({ timestamp, action }),
        );
      } catch (error) {
        console.error("Unable to synchronize the session activity:", error);
      }
    }

    function updateWarningFromTimestamp(timestamp) {
      const timeLeft =
        timeoutMs - (Date.now() - timestamp);

      if (timeLeft <= 0) {
        expireSession("timeout");
        return;
      }

      if (timeLeft <= SESSION_CONFIG.WARNING_DURATION) {
        warningRef.current = true;
        setShowWarning(true);
        setRemaining(Math.max(1, Math.ceil(timeLeft / 1000)));
      } else {
        setRemaining(Math.ceil(SESSION_CONFIG.WARNING_DURATION / 1000));
      }
    }

    function checkSession() {
      if (expiredRef.current) return;

      const sharedState = readSharedActivity();
      if (sharedState?.action === "logout") {
        expireSession(sharedState.reason || "remote", false);
        return;
      }

      if (
        sharedState?.action === "continue" &&
        sharedState.timestamp > lastActivity.current
      ) {
        lastActivity.current = sharedState.timestamp;
        lastPersistedActivity.current = sharedState.timestamp;
        warningRef.current = false;
        setShowWarning(false);
      } else if (
        !warningRef.current &&
        sharedState?.action === "activity" &&
        sharedState.timestamp > lastActivity.current
      ) {
        lastActivity.current = sharedState.timestamp;
      }

      updateWarningFromTimestamp(lastActivity.current);
    }

    function handleActivity(event) {
      if (!event.isTrusted || expiredRef.current || warningRef.current) return;

      checkSession();
      if (expiredRef.current || warningRef.current) return;

      const now = Date.now();
      lastActivity.current = now;

      if (
        now - lastPersistedActivity.current >=
        SESSION_CONFIG.ACTIVITY_PERSIST_INTERVAL
      ) {
        lastPersistedActivity.current = now;
        persistActivity(now);
      }
    }

    function handleStorage(event) {
      if (event.key !== storageKey || !event.newValue) return;

      let sharedState;
      try {
        sharedState = JSON.parse(event.newValue);
      } catch (error) {
        console.error("Unable to synchronize the session activity:", error);
        return;
      }

      if (sharedState.action === "logout") {
        expireSession(sharedState.reason || "remote", false);
        return;
      }

      if (sharedState.action === "continue") {
        lastActivity.current = sharedState.timestamp;
        lastPersistedActivity.current = sharedState.timestamp;
        warningRef.current = false;
        setShowWarning(false);
        setRemaining(SESSION_CONFIG.WARNING_DURATION / 1000);
        return;
      }

      if (
        sharedState.action === "activity" &&
        !warningRef.current &&
        sharedState.timestamp > lastActivity.current
      ) {
        lastActivity.current = sharedState.timestamp;
        checkSession();
      }
    }

    const initialState = readSharedActivity();
    if (initialState?.action === "logout") {
      expireSession(initialState.reason || "remote", false);
    } else {
      const initialTimestamp =
        Number.isFinite(initialState?.timestamp) && initialState.timestamp > 0
          ? initialState.timestamp
          : Date.now();

      lastActivity.current = initialTimestamp;
      lastPersistedActivity.current = initialTimestamp;

      if (!initialState) {
        persistActivity(initialTimestamp);
      }
    }

    const activityEvents = [
      "mousemove",
      "mousedown",
      "keydown",
      "touchstart",
      "scroll",
    ];
    const activityOptions = { passive: true, capture: true };

    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, handleActivity, activityOptions);
    });

    window.addEventListener("storage", handleStorage);
    document.addEventListener("visibilitychange", checkSession);
    window.addEventListener("focus", checkSession);

    const intervalId = window.setInterval(checkSession, 1000);
    const initialCheckId = window.setTimeout(checkSession, 0);

    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(initialCheckId);
      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, handleActivity, activityOptions);
      });
      window.removeEventListener("storage", handleStorage);
      document.removeEventListener("visibilitychange", checkSession);
      window.removeEventListener("focus", checkSession);
    };
  }, [enabled, expireSession, timeoutMs, userId]);

  return {
    showWarning,
    remaining,
    continueSession,
    logout: expireSession,
  };
}

export default useIdleTimeout;
