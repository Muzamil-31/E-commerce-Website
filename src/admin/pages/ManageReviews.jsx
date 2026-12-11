import { useMemo, useState } from "react";

import ReviewStats from "../components/reviews/ReviewStats";
import ReviewFilters from "../components/reviews/ReviewFilters";
import ReviewTable from "../components/reviews/ReviewTable";
import ReviewActionModal from "../components/reviews/ReviewActionModal";

import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import Pagination from "../../components/common/Pagination";

import { useProducts } from "../../hooks/useProducts";
import { usePagination } from "../../hooks/usePagination";
import { useDebounce } from "../../hooks/useDebounce";
import {
  useAdminReviews,
  useUpdateReviewStatus,
  useAdminDeleteReview,
} from "../hooks/useAdminReviews";

function ManageReviews() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [rating, setRating] = useState("All");
  const debouncedSearch = useDebounce(search, 300);

  const [selectedAction, setSelectedAction] = useState(null);

  const { data: reviews = [], isPending, isError, refetch } = useAdminReviews();

  const {
    data: products = [],
    isPending: productsLoading,
    isError: productsError,
    refetch: refetchProducts,
  } = useProducts();

  const updateStatusMutation = useUpdateReviewStatus();
  const deleteMutation = useAdminDeleteReview();

  const isProcessing =
    updateStatusMutation.isPending || deleteMutation.isPending;

  // Product lookup
  const productMap = useMemo(
    () => new Map(products.map((product) => [String(product.id), product])),
    [products],
  );

  // Search and filter reviews
  // Search and filter reviews
  const filteredReviews = useMemo(() => {
    const searchTerm = debouncedSearch.trim().toLowerCase();

    return reviews.filter((review) => {
      const product = productMap.get(String(review.productId));

      const searchableText = [
        review.reviewerName,
        review.comment,
        product?.title,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(searchTerm);

      const matchesStatus = status === "All" || review.status === status;

      const matchesRating =
        rating === "All" || review.rating === Number(rating);

      return matchesSearch && matchesStatus && matchesRating;
    });
  }, [reviews, debouncedSearch, status, rating, productMap]);

  const { currentPage, setCurrentPage, totalPages, paginatedItems } =
    usePagination(filteredReviews, 10);

  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusChange = (value) => {
    setStatus(value);
    setCurrentPage(1);
  };

  const handleRatingChange = (value) => {
    setRating(value);
    setCurrentPage(1);
  };

  const handleAction = (review, action) => {
    setSelectedAction({ review, action });
  };

  const handleConfirm = async () => {
    if (!selectedAction || isProcessing) return;

    const { review, action } = selectedAction;

    try {
      if (action === "Delete") {
        await deleteMutation.mutateAsync(review.id);
      } else {
        await updateStatusMutation.mutateAsync({
          id: review.id,
          status: action,
        });
      }

      setSelectedAction(null);
    } catch {
      // Error notification handled by mutation hooks
    }
  };

  if (isPending || productsLoading) {
    return <Loader />;
  }

  if (isError || productsError) {
    return (
      <ErrorMessage
        message="Failed to load review management data."
        onRetry={() => {
          refetch();
          refetchProducts();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Manage Reviews</h1>

          <p className="text-gray-500 mt-1">
            Manage customer reviews and product ratings.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          className="bg-black text-white px-5 py-2 rounded-lg"
        >
          Refresh
        </button>
      </div>

      <ReviewStats reviews={reviews} />

      <ReviewFilters
        search={search}
        status={status}
        rating={rating}
        onSearchChange={handleSearchChange}
        onStatusChange={handleStatusChange}
        onRatingChange={handleRatingChange}
      />

      <p className="text-sm text-gray-500">
        Showing {filteredReviews.length} of {reviews.length} reviews
      </p>

      <ReviewTable
        reviews={paginatedItems}
        productMap={productMap}
        onAction={handleAction}
        isPending={isProcessing}
      />

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}

      {selectedAction && (
        <ReviewActionModal
          review={selectedAction.review}
          action={selectedAction.action}
          onConfirm={handleConfirm}
          onClose={() => setSelectedAction(null)}
          isPending={isProcessing}
        />
      )}
    </div>
  );
}

export default ManageReviews;
