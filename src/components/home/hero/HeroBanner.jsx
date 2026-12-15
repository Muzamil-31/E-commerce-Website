import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./HeroBanner.css";

const slides = [
  {
    id: 1,
    image: "/images/banners/banner1.jpg",
    subtitle: "NEW COLLECTION",
    title: "Upgrade Your Everyday",
    description: "Discover premium products at exceptional prices.",
    link: "/products",
    position: "75% 50%",
  },
  {
    id: 2,
    image: "/images/banners/banner2.webp",
    subtitle: "DISCOVER SOMETHING NEW",
    title: "Style Meets Technology",
    description: "Explore the latest technology and accessories.",
    link: "/products",
    position: "80% 50%",
  },
  {
    id: 3,
    image: "/images/banners/banner3.jpg",
    subtitle: "EXCLUSIVE COLLECTION",
    title: "Elevate Your Lifestyle",
    description: "Shop your favourite products in one place.",
    link: "/products",
    position: "70% 50%",
  },
];

function HeroBanner() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentSlide((previous) => (previous + 1) % slides.length);
    }, 10000);

    return () => clearInterval(timer);
  }, [currentSlide]);

  const nextSlide = () => {
    setCurrentSlide((previous) => (previous + 1) % slides.length);
  };

  const previousSlide = () => {
    setCurrentSlide(
      (previous) => (previous - 1 + slides.length) % slides.length,
    );
  };

  const slide = slides[currentSlide];

  return (
    <section className="relative w-full h-[450px] md:h-[550px] lg:h-[700px] overflow-hidden bg-black">
      {/* Background Images */}
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`hero-slide ${currentSlide === index ? "active" : ""}`}
        >
          {currentSlide === index && (
            <img
              src={slide.image}
              alt={slide.title}
              className="hero-image"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          )}
        </div>
      ))}

      {/* Gradient Overlay */}
      <div
        className="absolute inset-0 z-10
        bg-gradient-to-r from-black/80
        via-black/30 to-transparent"
      />

      {/* Banner Content */}
      <div
        className="relative z-20 h-full
        max-w-7xl mx-auto px-8 md:px-16
        flex items-center"
      >
        <div key={slide.id} className="hero-content max-w-xl text-white">
          <p
            className="text-xs md:text-sm
            tracking-[4px] mb-5 font-semibold"
          >
            {slide.subtitle}
          </p>

          <h1
            className="text-4xl md:text-6xl
            lg:text-7xl font-bold leading-tight"
          >
            {slide.title}
          </h1>

          <p
            className="text-gray-200
            text-base md:text-lg mt-5"
          >
            {slide.description}
          </p>

          <Link
            to={slide.link}
            className="inline-block mt-8
            bg-[#fff] text-[#000] dark:bg-(--shopnest-primary) dark:text-(--shopnest-nav) dark:hover:bg-(--shopnest-icon) px-8 py-4
            rounded-lg font-semibold
            hover:bg-[#e5e7eb] transition"
          >
            Shop Now →
          </Link>
        </div>
      </div>

      {/* Navigation Arrows */}
      {slides.length > 1 && (
        <>
          <button
            onClick={previousSlide}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2
            -translate-y-1/2 z-30
            bg-black/30 hover:bg-black/60
            text-white w-10 h-10 rounded-full
            cursor-pointer text-2xl"
          >
            ‹
          </button>

          <button
            onClick={nextSlide}
            aria-label="Next slide"
            className="absolute right-3 top-1/2
            -translate-y-1/2 z-30
            bg-black/30 hover:bg-black/60
            text-white w-10 h-10 rounded-full
            cursor-pointer text-2xl"
          >
            ›
          </button>

          {/* Slide Indicators */}
          <div
            className="absolute bottom-6
            left-1/2 -translate-x-1/2
            z-30 flex items-center gap-3"
          >
            {slides.map((item, index) => (
              <button
                key={item.id}
                onClick={() => setCurrentSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={index === currentSlide}
                className={`h-2 rounded-full
                  transition-all duration-500
                  cursor-pointer ${
                    currentSlide === index ? "w-8 bg-[#fff]" : "w-2 bg-[#fff]/50"
                  }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default HeroBanner;
