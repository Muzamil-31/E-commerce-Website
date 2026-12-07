import ProductCard from "./ProductCard";

function ProductGrid({
  products = [],
  showNewBadge = false,
  showTopRatedBadge = false,
}) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          showNewBadge={showNewBadge}
          showTopRatedBadge={showTopRatedBadge}
        />
      ))}
    </div>
  );
}

export default ProductGrid;