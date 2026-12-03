import LogoLoop from "./LogoLoop";

import {
  SiApple,
  SiSamsung,
  SiNike,
  SiAdidas,
  SiLenovo,
  SiDell,
  SiPuma,
  SiSony,
  SiHp,
  SiAsus,
  SiXiaomi,
  SiOppo,
} from "react-icons/si";

const brandLogos = [
  { node: <SiApple />, title: "Apple", hoverColor: "#000000" },
  { node: <SiSamsung />, title: "Samsung", hoverColor: "#1428A0" },
  { node: <SiNike />, title: "Nike", hoverColor: "#000000" },
  { node: <SiAdidas />, title: "Adidas", hoverColor: "#000000" },
  { node: <SiLenovo />, title: "Lenovo", hoverColor: "#E2231A" },
  { node: <SiDell />, title: "Dell", hoverColor: "#007DB8" },
  { node: <SiPuma />, title: "Puma", hoverColor: "#000000" },
  { node: <SiSony />, title: "Sony", hoverColor: "#000000" },
  { node: <SiHp />, title: "HP", hoverColor: "#0096D6" },
  { node: <SiAsus />, title: "ASUS", hoverColor: "#00539B" },
  { node: <SiXiaomi />, title: "Xiaomi", hoverColor: "#FF6900" },
  { node: <SiOppo />, title: "OPPO", hoverColor: "#008A56" },
];

function BrandLogos() {
  return (
    <section className="w-full bg-white py-12 overflow-hidden">
      <div className="text-center mb-10 px-4">
        <h2 className="text-3xl font-bold">Shop by Brands</h2>

        <p className="text-gray-500 mt-2">Explore your favourite brands</p>
      </div>

      <div className="max-w-7xl mx-auto px-4 text-gray-500">
        <LogoLoop
          logos={brandLogos}
          speed={60}
          direction="left"
          logoHeight={60}
          gap={90}
          hoverSpeed={0}
          scaleOnHover
          fadeOut
          muted={0.3}
          labels="none"
          layout="line"
          draggable
          ariaLabel="Shopping brand logos"
        />
      </div>
    </section>
  );
}

export default BrandLogos;
