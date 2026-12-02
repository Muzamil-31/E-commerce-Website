import ProductCard from "./ProductCard";
import { memo } from "react";
function ProductGrid({ products = [] }) {
  const uniqueProducts = Array.from(
    new Map(products.map((product) => [product.id, product])).values(),
  );

  if (uniqueProducts.length === 0) {
    return (
      <p className="text-center text-gray-500 py-10">No products found.</p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {uniqueProducts.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export default memo(ProductGrid);
