import { useQuery } from "@tanstack/react-query";

import { getCustomers, getCustomerById } from "../../services/customerService";

import { useAuth } from "../../hooks/useAuth";

// Get all customers
export function useCustomers() {
  const { user, isAdmin } = useAuth();

  return useQuery({
    queryKey: ["admin-customers", user?.uid],
    queryFn: getCustomers,
    enabled: !!user && isAdmin,
    staleTime: 60 * 1000,
  });
}

// Get individual customer
export function useCustomerById(id) {
  const { user, isAdmin } = useAuth();

  return useQuery({
    queryKey: ["admin-customer", user?.uid, id],
    queryFn: () => getCustomerById(id),
    enabled: !!user && isAdmin && !!id,
    staleTime: 60 * 1000,
  });
}
