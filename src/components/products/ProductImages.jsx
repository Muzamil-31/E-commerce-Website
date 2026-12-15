import { useState } from "react";

function ProductImages({ images = [], title }) {
  const [selectedImage, setSelectedImage] = useState(0);

  return (
    <div>
      <div className="bg-neutral-100 rounded-2xl p-6">
        <img
          src={images[selectedImage]}
          alt={title}
          decoding="async"
          fetchPriority="high"
          className="w-full h-[400px] object-contain"
        />
      </div>

      <div className="flex gap-3 mt-4 overflow-x-auto">
        {images.map((image, index) => (
          <button
            key={index}
            onClick={() => setSelectedImage(index)}
            className={`border-2 dark:bg-(--shopnest-image) rounded-lg p-2 shrink-0 ${
              selectedImage === index ? "border-black" : "border-gray-200"
            }`}
          >
            <img
              src={image}
              alt={`${title} ${index + 1}`}
              loading="lazy"
              decoding="async"
              width={80}
              height={80}
              className="w-20 h-20 object-contain"
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export default ProductImages;
