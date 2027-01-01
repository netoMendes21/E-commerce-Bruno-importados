import { useState } from "react";
import { ChevronLeft, ChevronRight, Heart, ShoppingBag } from "lucide-react";
import { SizePicker } from "../catalog/SizePicker";
import type { Size } from "../../data/products";
import { featured } from "../../data/showcase";
import { formatPrice } from "../../utils/format";
import { useShirtArc } from "../../hooks/useShirtArc";
import type { ShowcaseProps } from "../../pages/Collection";

const arc = [...featured, ...featured];

export function ShirtShowcase({ favorites, addToCart }: ShowcaseProps) {
  const { stage, index, step } = useShirtArc(featured.length);
  const [size, setSize] = useState<Size>("M");
  const { product, model } = featured[index]!;
  const liked = favorites.ids.includes(product.id);

  return (
    <div id="gallery-grid" className="showcase">
      <div ref={stage} className="arc-stage" role="region" aria-label="Camisas em destaque" aria-roledescription="carrossel">
        <div className="arc">
          {arc.map(({ product: item, silhouette }, slot) => (
            <button type="button" key={slot} className="arc-card" aria-label={`Provar ${item.name}`}>
              <svg viewBox="0 0 500 500" aria-hidden="true">
                <defs>
                  <clipPath id={`shirt-${slot}`}><path d={silhouette} /></clipPath>
                </defs>
                <image href={item.image} width="500" height="500" clipPath={`url(#shirt-${slot})`} />
              </svg>
            </button>
          ))}
        </div>
        <div key={product.id} className="try-model" role="img" aria-label={`Prévia ilustrativa da ${product.name}`}>
          <img className="model-photo" src={model} alt="" />
          <div className="scan-grid" />
          <div className="scan-line" />
        </div>
        <div className="arc-cursor" aria-hidden="true" />
      </div>
      <div className="arc-controls">
        <button className="glass icon-button" type="button" onClick={() => step(-1)} aria-label="Camisa anterior"><ChevronLeft /></button>
        <span>{String(index + 1).padStart(2, "0")} / {String(featured.length).padStart(2, "0")}</span>
        <button className="glass icon-button" type="button" onClick={() => step(1)} aria-label="Próxima camisa"><ChevronRight /></button>
      </div>
      <section className="glass buy" aria-label="Comprar camisa em destaque">
        <img key={product.id} className="buy-thumb" src={product.image} alt={product.alt} />
        <div className="buy-info" aria-live="polite" aria-atomic="true">
          <div key={product.id}>
            <h2>{product.name}</h2>
            <strong>{formatPrice(product.priceCents)}</strong>
          </div>
        </div>
        <button type="button" className="icon-button" aria-label={`Favoritar ${product.name}`}
          aria-pressed={liked} onClick={() => favorites.toggle(product.id)}>
          <Heart size={20} fill={liked ? "currentColor" : "none"} />
        </button>
        <SizePicker product={product} size={size} onChange={setSize} />
        <button className="button-primary" type="button" aria-haspopup="dialog" onClick={() => addToCart(product, size)}>
          <ShoppingBag size={17} /> Comprar
        </button>
      </section>
      <p className="preview-note">Prévia ilustrativa</p>
    </div>
  );
}
