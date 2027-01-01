import { useContext } from "react";
import { ThemeContext } from "../layout/StoreLayout";
import banner from "../../../assets/banners/mega-shark.webp";
import compactBanner from "../../../assets/banners/mega-shark-mobile.webp";
import lightBanner from "../../../assets/banners/mega-shark-claro.webp";
import compactLightBanner from "../../../assets/banners/mega-shark-claro-mobile.webp";

export function HeroBanner() {
  const { isLight } = useContext(ThemeContext);
  return (
    <section className="hero" aria-labelledby="hero-title">
      <picture>
        <source media="(max-width: 1000px)" srcSet={isLight ? compactLightBanner : compactBanner} />
        <img src={isLight ? lightBanner : banner} width="2172" height="724" alt="" fetchPriority="high" />
      </picture>
      <div className="container hero-content">
        <p className="season"><span className="slashes" />Temporada 2026</p>
        <h1 id="hero-title">Vista sua <span>paixão.</span></h1>
        <p className="intro">Camisas e kits para quem vive o futebol.</p>
      </div>
    </section>
  );
}
