function hasValidRating(review) {
  return (
    Boolean(review) &&
    Number.isInteger(review.rating) &&
    review.rating >= 1 &&
    review.rating <= 5
  );
}

function getSampleReviewKey(review) {
  if (review.id) {
    return `id:${review.id}`;
  }

  const createdAt =
    review.createdAt?.toMillis?.() ||
    (review.date ? new Date(review.date).getTime() : "");

  return [
    String(review.reviewerEmail || "").trim().toLowerCase() ||
      String(review.reviewerName || "").trim().toLowerCase() ||
      "",
    review.rating,
    String(review.comment || "").trim().toLowerCase(),
    createdAt,
  ].join("|");
}

export function getSampleReviews(reviews = []) {
  if (!Array.isArray(reviews)) {
    return [];
  }

  const uniqueReviews = new Map();

  for (const review of reviews) {
    if (
      !review ||
      review.status != null ||
      !hasValidRating(review)
    ) {
      continue;
    }

    const key = getSampleReviewKey(review);

    if (!uniqueReviews.has(key)) {
      uniqueReviews.set(key, review);
    }
  }

  return [...uniqueReviews.values()];
}

export function calculateRating(reviews = [], sampleReviews = []) {
  const approvedReviews = Array.isArray(reviews)
    ? reviews.filter(
        (review) =>
          review?.status === "Approved" && hasValidRating(review),
      )
    : [];
  const validSampleReviews = getSampleReviews(sampleReviews);
  const allReviews = [...approvedReviews, ...validSampleReviews];
  const totalReviews = allReviews.length;

  const distribution = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  };

  const totalRating = allReviews.reduce((total, review) => {
    distribution[review.rating]++;

    return total + review.rating;
  }, 0);

  const averageRating =
    totalReviews > 0 ? Number((totalRating / totalReviews).toFixed(1)) : 0;

  return {
    averageRating,
    totalReviews,
    customerReviewCount: approvedReviews.length,
    sampleReviewCount: validSampleReviews.length,
    totalRating,
    distribution,
  };
}
