import { useParams, useNavigate, Link } from "react-router-dom";

import { useProductById } from "../../hooks/useProducts";
import { useUpdateProduct } from "../hooks/useProductMutations";

import ProductForm from "../components/products/ProductForm";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";

function EditProduct() {
  const { id } = useParams();

  const navigate = useNavigate();

  const { data: product, isPending, isError, refetch } = useProductById(id);

  const { mutateAsync, isPending: isUpdating } = useUpdateProduct();

  const handleSubmit = async (productData) => {
    await mutateAsync({
      id,
      product: productData,
    });

    navigate("/admin/products");
  };

  if (isPending) {
    return <Loader />;
  }

  if (isError) {
    return <ErrorMessage message="Failed to load product." onRetry={refetch} />;
  }

  return (
    <section>
      <div
        className="flex flex-wrap items-center
        justify-between gap-4 mb-8"
      >
        <div>
          <h1 className="text-3xl font-bold">Edit Product</h1>

          <p className="text-gray-500 mt-2">Update your product information.</p>
        </div>

        <Link to="/admin/products" className="text-gray-600 hover:text-black">
          ← Back to Products
        </Link>
      </div>

      <ProductForm
        product={product}
        onSubmit={handleSubmit}
        isPending={isUpdating}
        buttonText="Update Product"
      />
    </section>
  );
}

export default EditProduct;
