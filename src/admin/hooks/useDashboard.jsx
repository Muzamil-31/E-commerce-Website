import { useQuery } from "@tanstack/react-query";
import { getDashboardStats } from "../../services/dashboardService";
import { useAuth } from "../../hooks/useAuth";

export function useDashboard() {
  const { user, isAdmin } = useAuth();

  return useQuery({
    queryKey: ["admin-dashboard", user?.uid],

    queryFn: getDashboardStats,

    enabled: !!user && isAdmin,

    staleTime: 5 * 60 * 1000,

    gcTime: 15 * 60 * 1000,

    refetchOnWindowFocus: false,

    refetchOnReconnect: false,

    refetchInterval: false,

    retry: false,

    retryOnMount: false,
  });
}
