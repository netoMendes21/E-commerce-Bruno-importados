import { Minus, Plus, Trash2 } from "lucide-react";
import { formatPrice } from "../../utils/format";
import type { CartItem } from "../../hooks/useCart";

interface CartRowProps {
  item: CartItem;
  onQuantityChange: (item: CartItem, quantity: number) => void;
}

export function CartRow({ item, onQuantityChange }: CartRowProps) {
  const { product, size, quantity } = item;

  return (
    <article className="cart-row">
      <img src={product.image} alt={product.alt} width="112" height="112" />
      <div className="cart-description">
        <h3>{product.name}</h3>
        <p>Tamanho {size} · {formatPrice(product.priceCents)} cada</p>
      </div>
      <strong className="item-total">{formatPrice(product.priceCents * quantity)}</strong>
      <div
        className="quantity-control"
        role="group"
        aria-label={`Quantidade de ${product.name}, tamanho ${size}`}
      >
        <button type="button" aria-label="Diminuir quantidade" onClick={() => onQuantityChange(item, quantity - 1)}>
          <Minus size={16} />
        </button>
        <output aria-live="polite">{quantity}</output>
        <button type="button" aria-label="Aumentar quantidade" onClick={() => onQuantityChange(item, quantity + 1)}>
          <Plus size={16} />
        </button>
      </div>
      <button className="cart-remove" type="button" onClick={() => onQuantityChange(item, 0)}>
        <Trash2 size={16} /> Remover
      </button>
    </article>
  );
}
