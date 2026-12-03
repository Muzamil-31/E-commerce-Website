import HeroBanner from "../components/HeroBanner";
import Categories from "../components/Categories";
import FeaturedProducts from "../components/FeaturedProducts";
import ServiceHighlights from "../components/ServiceHighlights";
import BrandLogos from "../components/BrandLogos";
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
