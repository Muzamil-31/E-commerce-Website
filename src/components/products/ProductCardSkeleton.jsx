function ProductCardSkeleton() {
  return (
    <div className="border border-gray-200 rounded-xl p-4 animate-pulse">
      <div className="aspect-square bg-gray-200 rounded-lg" />

      <div className="h-4 bg-gray-200 rounded mt-4 w-3/4" />

      <div className="h-4 bg-gray-200 rounded mt-3 w-1/2" />

      <div className="h-5 bg-gray-200 rounded mt-3 w-1/4" />

      <div className="h-10 bg-gray-200 rounded mt-4" />
    </div>
  );
}

export default ProductCardSkeleton;
