import { useQuery } from "@tanstack/react-query";
import { getDashboardStats } from "../../services/dashboardService";
import { useAuth } from "../../hooks/useAuth";

export function useDashboard() {
  const { user, isAdmin } = useAuth();

  return useQuery({
    queryKey: ["admin-dashboard", user?.uid],
    queryFn: getDashboardStats,
    enabled: !!user && isAdmin,
    staleTime: 60 * 1000,
  });
}
