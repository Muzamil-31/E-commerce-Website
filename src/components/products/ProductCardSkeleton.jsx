function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="relative h-full flex flex-col border border-gray-200 rounded-xl overflow-hidden animate-pulse motion-reduce:animate-none"
    >
      {/* Wishlist Button */}
      <div className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-gray-200" />

      {/* Product Image */}
      <div className="aspect-square bg-gray-200" />

      {/* Product Content */}
      <div className="p-4 flex flex-col flex-1">
        {/* Category */}
        <div className="h-4 w-20 bg-gray-200 rounded" />

        {/* Product Title */}
        <div className="min-h-12 space-y-2 pt-1">
          <div className="h-4 w-full bg-gray-200 rounded" />
          <div className="h-4 w-3/4 bg-gray-200 rounded" />
        </div>

        {/* Rating */}
        <div className="min-h-6 flex items-center">
          <div className="h-4 w-28 bg-gray-200 rounded" />
        </div>

        {/* Original Price */}
        <div className="mt-3 min-h-6 flex items-center gap-2">
          <div className="h-4 w-20 bg-gray-200 rounded" />
          <div className="h-4 w-12 bg-gray-200 rounded" />
        </div>

        {/* Discounted Price */}
        <div className="h-7 w-28 bg-gray-200 rounded" />

        {/* View Product Button */}
        <div className="mt-auto pt-4">
          <div className="h-10 w-full bg-gray-200 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export default ProductCardSkeleton;
