import { Link, useNavigate } from "react-router-dom";

import ProductForm from "../components/products/ProductForm";
import { useAddProduct } from "../hooks/useProductMutations";

function AddProduct() {
  const navigate = useNavigate();

  const { mutateAsync, isPending } = useAddProduct();

  const handleSubmit = async (product) => {
    await mutateAsync(product);

    navigate("/admin/products");
  };

  return (
    <section>
      <div
        className="flex flex-wrap items-center
        justify-between gap-4 mb-8"
      >
        <div>
          <h1 className="text-3xl font-bold">Add Product</h1>

          <p className="text-gray-500 mt-2">
            Create a new product for your store.
          </p>
        </div>

        <Link to="/admin/products" className="text-gray-600 hover:text-black">
          ← Back to Products
        </Link>
      </div>

      <ProductForm
        onSubmit={handleSubmit}
        isPending={isPending}
        buttonText="Add Product"
      />
    </section>
  );
}

export default AddProduct;
