import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";

function CollectionCard({ collection }) {
  return (
    <Link to={collection.path} className="group block">
      {/* Collection Image */}
      <div className="relative aspect-[4/5] overflow-hidden bg-gray-100">
        <img
          src={collection.image}
          alt=""
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none motion-reduce:transform-none"
        />
      </div>

      {/* Collection Content */}
      <div className="text-center py-6">
        <h3 className="font-serif text-2xl md:text-3xl">{collection.title}</h3>

        <p className="text-gray-600 text-sm mt-3">{collection.description}</p>

        <span className="inline-flex items-center gap-2 border-b border-black pb-1 mt-5 text-xs uppercase tracking-widest">
          Explore Collection
          <FiArrowRight aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

export default CollectionCard;
