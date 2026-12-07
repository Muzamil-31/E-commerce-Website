import HeroBanner from "../components/home/hero/HeroBanner";
import Categories from "../components/home/categories/Categories";
import FeaturedProducts from "../components/home/featured/FeaturedProducts";
import ServiceHighlights from "../components/home/services/ServiceHighlights";
import BrandLogos from "../components/home/brands/BrandLogos";
import SEO from "../components/common/SEO";
function Home() {
  return (
    <>
      <SEO description="ShopNest is your online shopping destination for electronics, fashion, beauty and everyday essentials." />
      <HeroBanner />
      <BrandLogos />
      <Categories />
      <FeaturedProducts />
      <ServiceHighlights />
    </>
  );
}

export default Home;
