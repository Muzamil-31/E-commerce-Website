import { useCallback, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import useIdleTimeout from "../../hooks/useIdleTimeout";
import { useAuth } from "../../hooks/useAuth";
import { logoutUser } from "../../services/authService";
import { SESSION_CONFIG } from "../../config/sessionConfig";

function SessionTimeout() {
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const continueButtonRef = useRef(null);
  const logoutInProgress = useRef(false);
  const timeoutMs =
    role === "admin"
      ? SESSION_CONFIG.ADMIN_IDLE_TIMEOUT
      : role === "customer"
        ? SESSION_CONFIG.CUSTOMER_IDLE_TIMEOUT
        : 0;

  const handleLogout = useCallback(
    async (reason) => {
      if (logoutInProgress.current) return;
      logoutInProgress.current = true;
      queryClient.clear();

      try {
        await logoutUser();
        if (reason === "timeout") {
          toast("You were logged out automatically due to inactivity.");
        }
        navigate("/login", { replace: true });
      } catch (error) {
        console.error("Unable to end the authenticated session:", error);
        toast.error("Unable to end the session. Please log out and try again.");
        logoutInProgress.current = false;
      }
    },
    [navigate, queryClient],
  );

  const { showWarning, remaining, continueSession, logout } = useIdleTimeout({
    enabled: Boolean(user && timeoutMs),
    userId: user?.uid,
    timeoutMs,
    onLogout: handleLogout,
  });

  useEffect(() => {
    if (showWarning) {
      continueButtonRef.current?.focus();
    }
  }, [showWarning]);

  if (!showWarning) return null;

  function trapDialogFocus(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      return;
    }

    if (event.key !== "Tab") return;

    const buttons = event.currentTarget.querySelectorAll("button");
    const firstButton = buttons[0];
    const lastButton = buttons[buttons.length - 1];

    if (event.shiftKey && document.activeElement === firstButton) {
      event.preventDefault();
      lastButton.focus();
    } else if (!event.shiftKey && document.activeElement === lastButton) {
      event.preventDefault();
      firstButton.focus();
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="session-timeout-title"
        aria-describedby="session-timeout-description"
        onKeyDown={trapDialogFocus}
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl sm:p-8"
      >
        <h2
          id="session-timeout-title"
          className="text-xl font-bold text-gray-900"
        >
          Session expiring soon
        </h2>
        <p id="session-timeout-description" className="mt-3 text-gray-600">
          For your security, you will be logged out due to inactivity.
        </p>
        <p
          className="mt-4 text-center text-3xl font-semibold tabular-nums"
          aria-live="polite"
          aria-atomic="true"
        >
          {String(Math.floor(remaining / 60)).padStart(2, "0")}:
          {String(remaining % 60).padStart(2, "0")}
        </p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => logout("manual")}
            className="rounded-lg border border-gray-300 px-5 py-3 font-medium hover:bg-gray-100"
          >
            Logout
          </button>
          <button
            ref={continueButtonRef}
            type="button"
            onClick={continueSession}
            className="rounded-lg bg-black px-5 py-3 font-medium text-white hover:bg-gray-800"
          >
            Continue Session
          </button>
        </div>
      </section>
    </div>
  );
}

export default SessionTimeout;