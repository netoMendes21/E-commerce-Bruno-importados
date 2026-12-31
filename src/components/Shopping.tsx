import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import type { Product, Size } from "../data/products";
import { useCart } from "../hooks/useCart";

type Added = { product: Product; size: Size };

export function useShopping() {
  const cart = useCart();
  const [added, setAdded] = useState<Added | null>(null);

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(null), 3200);
    return () => window.clearTimeout(timer);
  }, [added]);

  function addToCart(product: Product, size: Size) {
    cart.add(product, size);
    setAdded({ product, size });
  }
  return { cart, added, addToCart };
}

export function CartToast({ added }: { added: Added | null }) {
  return (
    <div className="cart-toast" id="cart-toast" role="status" aria-atomic="true">
      {added && (
        <>
          <Check size={20} />
          <span>{added.product.name} · Tamanho {added.size} adicionado ao carrinho</span>
          <a href="checkout.html">Ver carrinho</a>
        </>
      )}
    </div>
  );
}

export function SizePicker({ product, size, onChange }: { product: Product; size: Size; onChange: (size: Size) => void }) {
  return (
    <fieldset className="size-picker">
      <legend className="sr-only">Tamanho</legend>
      {product.sizes.map((option) => (
        <label key={option}>
          <input type="radio" name={`size-${product.id}`} value={option}
            checked={size === option} onChange={() => onChange(option)} />
          <span>{option}</span>
        </label>
      ))}
    </fieldset>
  );
}
