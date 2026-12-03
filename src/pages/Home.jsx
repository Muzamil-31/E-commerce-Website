import HeroBanner from "../components/home/hero/HeroBanner";
import Categories from "../components/home/categories/Categories";
import FeaturedProducts from "../components/home/featured/FeaturedProducts";
import ServiceHighlights from "../components/home/services/ServiceHighlights";
import BrandLogos from "../components/home/brands/BrandLogos";
function Home() {
  return (
    <>
      <HeroBanner />
      <BrandLogos />
      <Categories />
      <FeaturedProducts />
      <ServiceHighlights />
    </>
  );
}

export default Home;
