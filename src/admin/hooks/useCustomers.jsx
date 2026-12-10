import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";

import {
  getCustomers,
  getAllCustomers,
  getCustomerById,
  getCustomerStats,
} from "../../services/customerService";

import { useAuth } from "../../hooks/useAuth";

const PAGE_SIZE = 10;

// Validate page number from URL
function getPageNumber(searchParams) {
  const page = Number(searchParams.get("page") || 1);

  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

// Get paginated customers
export function useCustomers(enabled = true) {
  const { user, isAdmin } = useAuth();
  const [searchParams] = useSearchParams();

  const page = getPageNumber(searchParams);

  return useQuery({
    queryKey: ["admin-customers", user?.uid, page, PAGE_SIZE],

    queryFn: () =>
      getCustomers({
        page,
        pageSize: PAGE_SIZE,
      }),

    enabled: enabled && !!user && isAdmin,

    staleTime: 60 * 1000,

    placeholderData: (previous, previousQuery) =>
      user && isAdmin && previousQuery?.queryKey[1] === user.uid
        ? previous
        : undefined,
  });
}

// Get all customers for full-list searching
export function useAllCustomers(enabled = true) {
  const { user, isAdmin } = useAuth();

  return useQuery({
    queryKey: ["admin-customers", user?.uid, "all"],

    queryFn: getAllCustomers,

    enabled: enabled && !!user && isAdmin,

    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 1,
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
    retry: 1,
  });
}

// Get individual customer with paginated orders
export function useCustomerById(id) {
  const { user, isAdmin } = useAuth();
  const [searchParams] = useSearchParams();

  const page = getPageNumber(searchParams);

  return useQuery({
    queryKey: ["admin-customer", user?.uid, id, page, PAGE_SIZE],

    queryFn: () =>
      getCustomerById(id, {
        page,
        pageSize: PAGE_SIZE,
      }),

    enabled: !!user && isAdmin && !!id,

    staleTime: 60 * 1000,
    retry: 1,
  });
}
