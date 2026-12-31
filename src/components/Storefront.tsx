import { ArrowDown, RefreshCw, Truck } from "lucide-react";
import { pixDiscountPercent } from "../data/offers";
import banner from "../../assets/banners/mega-shark.png";
import compactBanner from "../../assets/banners/mega-shark.png?w=1296";

export function Storefront({ onExplore }: { onExplore: () => void }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <picture>
        <source media="(max-width: 1000px)" srcSet={compactBanner} />
        <img src={banner} width="2172" height="724" alt="" fetchPriority="high" />
      </picture>
      <div className="container hero-content">
        <p className="season"><span className="slashes" />Temporada 2026</p>
        <h1 id="hero-title">Vista sua <span>paixão.</span></h1>
        <p className="intro">Camisas e kits para quem vive o futebol.</p>
        <a href="#colecao" onClick={onExplore} className="button-primary">
          Ver destaques <ArrowDown size={20} />
        </a>
      </div>
    </section>
  );
}

export function Promotions() {
  return (
    <aside className="promotions" aria-label="Vantagens da loja">
      <span><Truck /> Frete grátis<span> em qualquer pedido</span></span>
      <span><RefreshCw /> Troca<span> rápida e</span> grátis</span>
      <span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="3.4" transform="rotate(45 12 12)" />
          <path d="M4 8h3l4 4q1 1 2 0l4-4h3M4 16h3l4-4q1-1 2 0l4 4h3" />
        </svg>
        {pixDiscountPercent}% OFF no Pix
      </span>
    </aside>
  );
}
