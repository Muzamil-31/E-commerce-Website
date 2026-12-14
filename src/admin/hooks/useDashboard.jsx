import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getAllPayments } from "../../services/paymentService";
import { getDashboardStats } from "../../services/dashboardService";
import { useAuth } from "../../hooks/useAuth";

const ADMIN_PAYMENT_STALE_TIME = 2 * 60 * 1000;
const ADMIN_PAYMENT_GC_TIME = 10 * 60 * 1000;

export function fetchAdminPayments(
  queryClient,
  userId,
  queryFn = getAllPayments,
) {
  return queryClient.fetchQuery({
    queryKey: ["payments", "admin", userId],
    queryFn,
    staleTime: ADMIN_PAYMENT_STALE_TIME,
    gcTime: ADMIN_PAYMENT_GC_TIME,
    retry: false,
  });
}

export function refetchDashboardWithFreshPayments(
  queryClient,
  userId,
  refetchDashboard,
) {
  return queryClient
    .invalidateQueries({
      queryKey: ["payments", "admin", userId],
      exact: true,
      refetchType: "none",
    })
    .then(refetchDashboard);
}

export function useDashboard() {
  const { user, isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.uid;
  const isEnabled = !!userId && isAdmin;

  const dashboardQuery = useQuery({
    queryKey: ["admin-dashboard", userId],

    queryFn: () =>
      getDashboardStats(() => fetchAdminPayments(queryClient, userId)),

    enabled: isEnabled,

    staleTime: 5 * 60 * 1000,

    gcTime: 15 * 60 * 1000,

    refetchOnWindowFocus: false,

    refetchOnReconnect: false,

    refetchInterval: false,

    retry: false,

    retryOnMount: false,
  });
  const { refetch: refetchDashboard } = dashboardQuery;

  const refetch = useCallback(() => {
    if (!isEnabled) return;

    return refetchDashboardWithFreshPayments(
      queryClient,
      userId,
      () => refetchDashboard(),
    );
  }, [isEnabled, queryClient, refetchDashboard, userId]);

  return {
    ...dashboardQuery,
    refetch,
  };
}
