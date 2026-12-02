import { Link } from "react-router-dom";

function HeroBanner() {
  return (
    <section className="bg-neutral-100">
      <div className="max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-2 items-center gap-10">

        <div>
          <p className="text-sm uppercase tracking-widest text-gray-500 mb-4">
            New Collection
          </p>

          <h1 className="text-4xl md:text-6xl font-bold leading-tight">
            Discover Your Next Favourite Product.
          </h1>

          <p className="text-gray-600 mt-6 mb-8">
            Explore our collection of quality products designed
            for your everyday lifestyle.
          </p>

          <Link
            to="/products"
            className="inline-block bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800"
          >
            Shop Now
          </Link>
        </div>

        <img
          src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000"
          alt="Shopping collection"
          className="w-full h-[400px] object-cover rounded-2xl"
        />

      </div>
    </section>
  );
}

export default HeroBanner;