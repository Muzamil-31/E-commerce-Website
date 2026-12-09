import { useQuery } from "@tanstack/react-query";
import { getRelatedProducts } from "../../services/productService";
import ProductGrid from "./ProductGrid";
import ErrorMessage from "../common/ErrorMessage";

function RelatedProducts({ product }) {
  const {
    data: relatedProducts = [],
    isError,
    refetch,
  } = useQuery({
    queryKey: ["products", "related", product.category, product.id],
    queryFn: () => getRelatedProducts(product.category, product.id),
    enabled: Boolean(product.category),
    staleTime: 60 * 1000,
    retry: 1,
  });

  if (isError) {
    return (
      <ErrorMessage
        message="Failed to load related products."
        onRetry={refetch}
      />
    );
  }
  if (relatedProducts.length === 0) return null;

  return (
    <section className="mt-16">
      <h2 className="text-3xl font-bold mb-8">Related Products</h2>

      <ProductGrid products={relatedProducts} />
    </section>
  );
}

export default RelatedProducts;
