import { Link } from "react-router-dom";

function Categories() {
  const categories = [
    {
      name: "Smartphones",
      slug: "smartphones",
      image: "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/thumbnail.webp"
    },
    {
      name: "Laptops",
      slug: "laptops",
      image: "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/thumbnail.webp"
    },
    {
      name: "Fragrances",
      slug: "fragrances",
      image: "https://cdn.dummyjson.com/product-images/fragrances/dior-j'adore/thumbnail.webp"
    },
    {
      name: "Beauty",
      slug: "beauty",
      image: "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp"
    }
  ];

  return (
    <section className="max-w-7xl mx-auto px-6 py-14">

      <h2 className="text-3xl font-bold mb-8">
        Shop by Category
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">

        {categories.map(category => (
          <Link
            key={category.slug}
            to={`/products?category=${category.slug}`}
            className="bg-neutral-100 rounded-xl p-5 text-center hover:shadow-md transition"
          >
            <img
              src={category.image}
              alt={category.name}
              className="w-full h-40 object-contain"
              loading="lazy"
            />

            <h3 className="font-semibold mt-4">
              {category.name}
            </h3>
          </Link>
        ))}

      </div>
    </section>
  );
}

export default Categories;