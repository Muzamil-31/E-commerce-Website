import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";

function CollectionCard({ collection }) {
  return (
    <Link to={collection.path} className="group flex flex-col h-full">
      {/* Collection Image */}
      <div className="relative aspect-[4/5] overflow-hidden bg-gray-100">
        <img
          src={collection.image}
          alt=""
          loading="lazy"
          decoding="async"
          width={800}
          height={1000}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none motion-reduce:transform-none"
        />
      </div>

      {/* Collection Content */}
      <div className="text-center py-6 flex flex-col items-center flex-1">
        <h3 className="font-serif text-xl md:text-2xl min-h-14 flex items-center justify-center">
          {collection.title}
        </h3>

        <p className="text-gray-600 text-sm mt-3 min-h-12">
          {collection.description}
        </p>

        <span className="inline-flex items-center gap-2 border-b border-black pb-1 mt-auto pt-4 text-xs uppercase tracking-wider">
          Explore Collection
          <FiArrowRight aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

export default CollectionCard;
