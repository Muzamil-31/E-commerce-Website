function ProductCardSkeleton() {
  return (
    <div
      className="border border-gray-200 rounded-xl overflow-hidden animate-pulse motion-reduce:animate-none"
      aria-hidden="true"
    >
      {/* Product image */}
      <div className="aspect-square bg-gray-200" />

      {/* Product information */}
      <div className="p-4 space-y-3">
        <div className="h-4 w-3/4 bg-gray-200 rounded" />

        <div className="h-3 w-1/2 bg-gray-200 rounded" />

        <div className="h-5 w-1/3 bg-gray-200 rounded" />

        <div className="h-10 w-full bg-gray-200 rounded-lg" />
      </div>
    </div>
  );
}

export default ProductCardSkeleton;
