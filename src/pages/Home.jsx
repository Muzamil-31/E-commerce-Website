import HeroBanner from "../components/home/hero/HeroBanner";
import Categories from "../components/home/categories/Categories";
import ShoppingBenefits from "../components/home/benefits/ShoppingBenefits"
import BrandLogos from "../components/home/brands/BrandLogos";
import SEO from "../components/common/SEO";
import NewArrivals from "../components/home/arrivals/NewArrivals";
import CollectionBanner from "../components/home/collections/CollectionBanner";
import ExclusiveOffers from "../components/home/offers/ExclusiveOffers";
import TopRatedProducts from "../components/home/topRated/TopRatedProducts";
import Newsletter from "../components/home/newsletter/Newsletter";
function Home() {
  return (
    <>
      <SEO description="ShopNest is your online shopping destination for electronics, fashion, beauty and everyday essentials." />
      <HeroBanner />
      <BrandLogos />
      <Categories />
      <ExclusiveOffers />
      <NewArrivals />
      <CollectionBanner />
      <TopRatedProducts />
      <ShoppingBenefits />
      <Newsletter />
      
    </>
  );
}

export default Home;
