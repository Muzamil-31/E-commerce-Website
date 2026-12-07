import CollectionCard from "./CollectionCard";

const collections = [
  {
    id: 1,
    title: "Men's Collection",
    description: "Timeless essentials for every occasion.",
    image: "/images/collections/mens-fashion.webp",
    path: "/products?collection=men",
  },
  {
    id: 2,
    title: "Women's Collection",
    description: "Discover elegance in every detail.",
    image: "/images/collections/womens-fashion.webp",
    path: "/products?collection=women",
  },
  {
    id: 3,
    title: "Electronics",
    description: "Innovation meets everyday lifestyle.",
    image: "/images/collections/electronics.webp",
    path: "/products?collection=electronics",
  },
  {
    id: 4,
    title: "Beauty & Care",
    description: "Discover your everyday essentials.",
    image: "/images/collections/beauty.webp",
    path: "/products?collection=beauty",
  },
];

function CollectionBanner() {
  return (
    <section className="max-w-7xl mx-auto px-4 md:px-6 py-16 md:py-20">
      {/* Section Heading */}
      <div className="text-center mb-12">
        <p className="text-xs uppercase tracking-[0.3em] text-gray-600 mb-4">
          Curated For You
        </p>

        <h2 className="font-serif text-3xl md:text-5xl">
          Explore Our Collections
        </h2>

        <p className="text-gray-600 mt-4">Discover a world of possibilities.</p>
      </div>

      {/* Collection Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {collections.map((collection) => (
          <CollectionCard key={collection.id} collection={collection} />
        ))}
      </div>
    </section>
  );
}

export default CollectionBanner;
