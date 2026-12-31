import { useState } from "react";
import { SizePicker } from "./Shopping";
import { useIsPresent } from "framer-motion";
import { Heart, Maximize2, ShoppingBag } from "lucide-react";
import type { Product, Size } from "../data/products";
import { formatPrice } from "../format";

interface ProductCardProps {
  product: Product;
  favorite: boolean;
  onPreview: () => void;
  onFavorite: () => void;
  onAdd: (product: Product, size: Size) => void;
}

export function ProductCard({ product, favorite, onPreview, onFavorite, onAdd }: ProductCardProps) {
  const [size, setSize] = useState(product.sizes[0]);
  const present = useIsPresent();

  return (
    <article className="product-card" inert={!present}>
      <div className="product-image">
        <button
          className="open-preview"
          type="button"
          aria-label={`Ampliar ${product.name}`}
          aria-haspopup="dialog"
          onClick={onPreview}
        >
          <img
            src={product.image}
            width="500"
            height="500"
            alt={product.alt}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
          <Maximize2 size={17} />
        </button>
        {product.badge && (
          <span className={product.type === "shirt" ? "product-badge featured" : "product-badge"}>
            {product.badge}
          </span>
        )}
        <button
          type="button"
          className="icon-button favorite"
          aria-label={`Favoritar ${product.name}`}
          aria-pressed={favorite}
          onClick={onFavorite}
        >
          <Heart size={19} fill={favorite ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="product-info">
        <h3>{product.name}</h3>
        <strong className="product-price">{formatPrice(product.priceCents)}</strong>
        <div className="product-purchase">
          <SizePicker product={product} size={size} onChange={setSize} />
          <button type="button" className="product-add" onClick={() => onAdd(product, size)}>
            <ShoppingBag size={17} /> Adicionar<span className="sr-only"> ao carrinho</span>
          </button>
        </div>
      </div>
    </article>
  );
}
