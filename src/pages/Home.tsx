import { useState } from "react";
import { ChevronLeft, ChevronRight, Heart, ShoppingBag } from "lucide-react";
import { Storefront } from "../components/Storefront";
import { SizePicker } from "../components/Shopping";
import { featured, type Size } from "../data/products";
import { formatPrice } from "../format";
import { useShirtArc } from "../hooks/useShirtArc";
import { CollectionPage, type ShowcaseProps } from "./Collection";
import models from "../../assets/banners/modelos.png";

const arc = [...featured, ...featured];
// Recortes com margens simétricas em torno de cada silhueta (imagem de 1983 × 793).
const frames = [[9, 404], [407, 796], [796, 1189], [1191, 1583], [1584, 1975]] as const;

// Contornos das fotos de 500 × 500, usados apenas no arco do provador.
const silhouettes: Record<string, string> = {
  "flamengo-branca": `M28 126 Q40 121 68 116 L94 106 99 100 Q115 98 143 77 L191 43 201 38
    Q211 52 284 50 L302 41 311 44 Q346 72 401 97 L407 102 418 103 421 107 464 119 474 124
    Q452 172 448 198 Q385 182 375 197 Q381 240 375 301 Q371 348 386 444 Q267 476 109 441
    Q133 350 136 202 Q134 184 111 189 Q96 195 54 191 Q43 151 28 126Z`,
  "sao-paulo": `M22 133 L32 124 132 69 Q152 61 177 54 L183 57 197 35 295 33 309 55
    Q320 50 368 69 L463 127 475 137 Q452 165 425 213 L411 207 370 170
    Q393 211 393 241 Q397 358 406 455 Q265 476 100 458 Q109 360 110 224 L118 185
    Q102 203 67 209 Q48 168 22 133Z`,
  palmeiras: `M21 142 L35 133 44 133 115 86 118 80 Q145 62 184 50 L206 38 Q255 54 286 37
    L317 50 Q353 54 368 69 Q435 124 475 145 Q453 184 423 224 Q412 222 390 194
    Q373 297 390 367 Q404 427 401 449 L375 465 112 465 87 455 Q93 430 108 397
    Q117 249 104 197 Q79 218 67 220 L51 206 Q26 164 21 142Z`,
  vasco: `M39 167 L132 90 Q147 82 199 66 L209 59 Q221 67 245 67 Q274 67 286 58 L301 66
    Q354 80 368 91 L459 165 Q434 193 408 230 L385 214 384 351 387 439 Q258 444 113 439
    L115 350 114 215 91 232 Q70 201 39 167Z`,
  internacional: `M26 145 L88 121 97 115 Q161 89 197 58 L211 74 271 80 290 69 297 57
    Q324 78 399 114 L473 154 431 223 388 201 Q383 199 381 210 Q371 288 385 442
    Q164 434 104 437 Q120 325 118 248 L111 199 60 221 Q47 181 26 145Z`,
};

function Model({ index }: { index: number }) {
  const [left, right] = frames[index]!;
  const width = right - left;
  return (
    <div className="model-photo" style={{
      backgroundImage: `url("${models}")`,
      backgroundSize: `${1983 / width * 100}% 100%`,
      backgroundPosition: `${left / (1983 - width) * 100}% center`,
    }} />
  );
}

export function HomePage() {
  return <CollectionPage Banner={Storefront} Showcase={ShirtShowcase} />;
}

function ShirtShowcase({ favorites, addToCart }: ShowcaseProps) {
  const { stage, index, step } = useShirtArc(featured.length);
  const [size, setSize] = useState<Size>("M");
  const product = featured[index]!;
  const liked = favorites.ids.includes(product.id);

  return (
    <div id="gallery-grid" className="showcase">
      <div ref={stage} className="arc-stage" role="region" aria-label="Camisas em destaque" aria-roledescription="carrossel">
        <div className="arc">
          {arc.map((item, slot) => (
            <button type="button" key={slot} className="arc-card" aria-label={`Provar ${item.name}`}>
              <svg viewBox="0 0 500 500" aria-hidden="true">
                <defs>
                  <clipPath id={`shirt-${slot}`}><path d={silhouettes[item.id]} /></clipPath>
                </defs>
                <image href={item.image} width="500" height="500" clipPath={`url(#shirt-${slot})`} />
              </svg>
            </button>
          ))}
        </div>
        <div key={product.id} className="try-model" role="img" aria-label={`Prévia ilustrativa da ${product.name}`}>
          <Model index={index} />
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
        <button className="button-primary" type="button" onClick={() => addToCart(product, size)}>
          <ShoppingBag size={17} /> Adicionar<span className="sr-only"> ao carrinho</span>
        </button>
      </section>
      <p className="preview-note">Prévia ilustrativa</p>
    </div>
  );
}
