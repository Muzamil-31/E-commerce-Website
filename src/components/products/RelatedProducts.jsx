import { useProducts } from "../../hooks/useProducts";
import ProductGrid from "./ProductGrid";

function RelatedProducts({ product }) {
  const { data: products = [] } = useProducts();

  const relatedProducts = products
    .filter(
      (item) => item.category === product.category && item.id !== product.id,
    )
    .slice(0, 4);

  if (relatedProducts.length === 0) return null;

  return (
    <section className="mt-16">
      <h2 className="text-3xl font-bold mb-8">Related Products</h2>

      <ProductGrid products={relatedProducts} />
    </section>
  );
}

export default RelatedProducts;
