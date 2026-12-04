import { useParams, Link } from "react-router-dom";
import { useProductById } from "../hooks/useProducts";
// import ProductReviews from "../components/products/ProductReviews";
import ProductImages from "../components/products/ProductImages";
import ProductInfo from "../components/products/ProductInfo";
import RelatedProducts from "../components/products/RelatedProducts";
import Loader from "../components/common/Loader";
import ProductReviews from "../components/products/reviews/ProductReviews";
function ProductDetails() {
  const { id } = useParams();

  const { data: product, isPending, isError } = useProductById(id);

  if (isPending) {
    return <Loader message="Loading product details..." />;
  }

  if (isError || !product) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold">Product not found</h2>

        <Link to="/products" className="inline-block mt-4 underline">
          Back to Products
        </Link>
      </div>
    );
  }
  // console.log("Product:", product);
  //   console.log("Reviews:", product.reviews);
  //   console.log("Is Array:", Array.isArray(product.reviews));
  return (
    <section className="max-w-7xl mx-auto px-6 py-10">
      <Link to="/products" className="text-gray-500 hover:text-black">
        ← Back to Products
      </Link>

      <div className="grid md:grid-cols-2 gap-10 mt-8">
        <ProductImages
          key={`images-${product.id}`}
          images={product.images?.length ? product.images : [product.thumbnail]}
          title={product.title}
        />

        <ProductInfo key={`info-${product.id}`} product={product} />
      </div>

      <ProductReviews
        key={product.id}
        productId={product.id}
        reviews={product.reviews || []}
      />

      <RelatedProducts product={product} />
    </section>
  );
}

export default ProductDetails;
