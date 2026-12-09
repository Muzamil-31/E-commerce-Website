import { useQuery } from "@tanstack/react-query";

import { getCustomers, getCustomerById, getCustomerStats } from "../../services/customerService";

import { useAuth } from "../../hooks/useAuth";
import { useSearchParams } from "react-router-dom";

// Get paginated customers with stats
export function useCustomers() {
  const { user, isAdmin } = useAuth();
  const [searchParams] = useSearchParams();

  const page = parseInt(searchParams.get("page") || "1", 10);
  const pageSize = 10;

  return useQuery({
    queryKey: ["admin-customers", user?.uid, page],
    queryFn: () => getCustomers({ page, pageSize }),
    enabled: !!user && isAdmin,
    staleTime: 60 * 1000,
    placeholderData: (previous) => previous,
  });
}

// Get customer statistics for dashboard cards
export function useCustomerStats() {
  const { user, isAdmin } = useAuth();

  return useQuery({
    queryKey: ["admin-customer-stats", user?.uid],
    queryFn: getCustomerStats,
    enabled: !!user && isAdmin,
    staleTime: 60 * 1000,
  });
}

// Get individual customer with paginated orders
export function useCustomerById(id) {
  const { user, isAdmin } = useAuth();
  const [searchParams] = useSearchParams();

  const page = parseInt(searchParams.get("page") || "1", 10);
  const pageSize = 10;

  return useQuery({
    queryKey: ["admin-customer", user?.uid, id, page],
    queryFn: () => getCustomerById(id, { page, pageSize }),
    enabled: !!user && isAdmin && !!id,
    staleTime: 60 * 1000,
  });
}