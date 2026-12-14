import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";

import {
  getCustomerCount,
  getCustomerCursor,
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
  const queryClient = useQueryClient();
  const userId = user?.uid;
  const isEnabled = enabled && !!userId && isAdmin;

  const requestedPage = getPageNumber(searchParams);
  const customerPageQueryKey = useCallback(
    (page) => ["admin-customers", userId, page, PAGE_SIZE],
    [userId],
  );
  const customerCursorQueryKey = useCallback(
    (page) => ["admin-customer-cursors", userId, page, PAGE_SIZE],
    [userId],
  );

  const countQuery = useQuery({
    queryKey: ["admin-customer-count", userId],
    queryFn: getCustomerCount,
    enabled: isEnabled,
    staleTime: 60 * 1000,
  });
  const { refetch: refetchCount } = countQuery;

  const totalPages =
    countQuery.data === undefined
      ? undefined
      : Math.ceil(countQuery.data / PAGE_SIZE);

  const currentPage =
    totalPages === undefined
      ? requestedPage
      : Math.min(requestedPage, Math.max(1, totalPages));

  const fetchCustomerCursor = useCallback(
    async function loadCursor(page) {
      return queryClient.fetchQuery({
        queryKey: customerCursorQueryKey(page),
        queryFn: async () => {
          const previousPage =
            page === 1 ? null : await loadCursor(page - 1);

          if (page > 1 && !previousPage.lastDoc) {
            return { lastDoc: null };
          }

          return getCustomerCursor({
            lastDoc: previousPage?.lastDoc,
            pageSize: PAGE_SIZE,
          });
        },
        staleTime: 60 * 1000,
        gcTime: 10 * 60 * 1000,
      });
    },
    [customerCursorQueryKey, queryClient],
  );

  const fetchCustomerPage = useCallback(
    async (page) => {
      if (page <= 1) {
        const firstPage = await getCustomers({ pageSize: PAGE_SIZE });
        queryClient.setQueryData(customerCursorQueryKey(page), {
          lastDoc: firstPage.lastDoc,
        });
        return firstPage;
      }

      const previousPage = await fetchCustomerCursor(page - 1);

      if (!previousPage.lastDoc) {
        return {
          customers: [],
          lastDoc: null,
        };
      }

      const customerPage = await getCustomers({
        lastDoc: previousPage.lastDoc,
        pageSize: PAGE_SIZE,
      });
      queryClient.setQueryData(customerCursorQueryKey(page), {
        lastDoc: customerPage.lastDoc,
      });
      return customerPage;
    },
    [customerCursorQueryKey, fetchCustomerCursor, queryClient],
  );

  const pageQuery = useQuery({
    queryKey: customerPageQueryKey(currentPage),

    queryFn: () =>
      countQuery.data === 0
        ? { customers: [], lastDoc: null }
        : fetchCustomerPage(currentPage),

    enabled: isEnabled && (countQuery.data !== undefined || currentPage === 1),

    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,

    placeholderData: (previous, previousQuery) =>
      userId && isAdmin && previousQuery?.queryKey[1] === userId
        ? previous
        : undefined,
  });

  const refetch = useCallback(async () => {
    if (!isEnabled) return;

    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["admin-customer-count", userId],
        refetchType: "none",
      }),
      queryClient.invalidateQueries({
        queryKey: ["admin-customers", userId],
        refetchType: "none",
      }),
      queryClient.invalidateQueries({
        queryKey: ["admin-customer-cursors", userId],
        refetchType: "none",
      }),
    ]);

    const countResult = await refetchCount();

    if (countResult.isError || countResult.data === undefined) {
      return countResult;
    }

    const refreshedPage = Math.min(
      requestedPage,
      Math.max(1, Math.ceil(countResult.data / PAGE_SIZE)),
    );

    const pageRequest = queryClient.fetchQuery({
      queryKey: customerPageQueryKey(refreshedPage),
      queryFn: () =>
        countResult.data === 0
          ? { customers: [], lastDoc: null }
          : fetchCustomerPage(refreshedPage),
      staleTime: 60 * 1000,
      gcTime: 10 * 60 * 1000,
    });

    // The page observer exposes fetch failures to the retry UI.
    return pageRequest.catch((error) => ({ isError: true, error }));
  }, [
    customerPageQueryKey,
    fetchCustomerPage,
    isEnabled,
    queryClient,
    refetchCount,
    requestedPage,
    userId,
  ]);

  return {
    ...pageQuery,
    data: pageQuery.data
      ? {
          ...pageQuery.data,
          total: countQuery.data ?? 0,
        }
      : undefined,
    isLoading: countQuery.isLoading || pageQuery.isLoading,
    isPending: countQuery.isPending || pageQuery.isPending,
    isError: countQuery.isError || pageQuery.isError,
    isFetching: countQuery.isFetching || pageQuery.isFetching,
    error: countQuery.error || pageQuery.error,
    currentPage,
    totalPages,
    hasCount: countQuery.data !== undefined,
    refetch,
  };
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
  });
}
