import { useState } from "react";
import type { Product, Size } from "../data/products";
import { useCart } from "./useCart";

export type AddedItem = { product: Product; size: Size };

export function useShopping() {
  const cart = useCart();
  const [added, setAdded] = useState<AddedItem | null>(null);

  function addToCart(product: Product, size: Size) {
    cart.add(product, size);
    setAdded({ product, size });
  }
  return { cart, added, addToCart, dismiss: () => setAdded(null) };
}
