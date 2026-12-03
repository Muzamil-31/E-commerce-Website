import { Link } from "react-router-dom";
import { useProducts } from "../../../hooks/useProducts";
import ProductGrid from "../../products/ProductGrid";
import Loader from "../../common/Loader";

function FeaturedProducts() {
  const { data: products = [], isPending, isError } = useProducts();

 if (isPending) {
  return <Loader message="Loading featured products..." />;
}

  if (isError) {
    return (
      <p className="text-center text-red-500 py-10">Failed to load products.</p>
    );
  }

  const featuredProducts = [...products]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 8);

  return (
    <section className="max-w-7xl mx-auto px-6 py-14">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold">Featured Products</h2>

        <Link to="/products" className="text-sm font-semibold hover:underline">
          View All
        </Link>
      </div>

      <ProductGrid products={featuredProducts} />
    </section>
  );
}

export default FeaturedProducts;
