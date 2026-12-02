import HeroBanner from "../components/HeroBanner";
import Categories from "../components/Categories";
import FeaturedProducts from "../components/FeaturedProducts";
import ServiceHighlights from "../components/ServiceHighlights";

function Home() {
  return (
    <>
      <HeroBanner />
      <Categories />
      <FeaturedProducts />
      <ServiceHighlights />
    </>
  );
}

export default Home;
