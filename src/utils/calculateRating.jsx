export function calculateRating(reviews = []) {
  const approvedReviews = Array.isArray(reviews)
    ? reviews.filter(
        (review) =>
          review.status === "Approved" &&
          Number.isInteger(review.rating) &&
          review.rating >= 1 &&
          review.rating <= 5,
      )
    : [];

  const totalReviews = approvedReviews.length;

  const distribution = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  };

  const totalRating = approvedReviews.reduce((total, review) => {
    distribution[review.rating]++;

    return total + review.rating;
  }, 0);

  const averageRating =
    totalReviews > 0 ? Number((totalRating / totalReviews).toFixed(1)) : 0;

  return {
    averageRating,
    totalReviews,
    distribution,
  };
}
