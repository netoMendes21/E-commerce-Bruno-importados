import { products, type Product, type Size } from "../data/products";
import { useStoredState } from "./useStoredState";

export interface CartItem {
  product: Product;
  size: Size;
  quantity: number;
}

function parseCart(value: string | null): CartItem[] {
  const stored: unknown = JSON.parse(value ?? "[]");
  if (!Array.isArray(stored)) return [];

  const items = new Map<string, CartItem>();
  for (const entry of stored) {
    const product = products.find(({ id }) => id === entry?.id);
    const size = product?.sizes.find((size) => size === entry.size);
    const quantity = Math.floor(Number(entry?.quantity));
    if (!product || !size || !Number.isSafeInteger(quantity) || quantity < 1) continue;

    const key = product.id + ":" + size;
    const existing = items.get(key);
    if (existing) existing.quantity += quantity;
    else items.set(key, { product, size, quantity });
  }

  return [...items.values()];
}

// Mantém o formato dos carrinhos salvos antes da migração para React.
function serializeCart(items: CartItem[]) {
  return JSON.stringify(items.map(({ product, size, quantity }) => ({
    id: product.id,
    size,
    quantity,
  })));
}

export function useCart() {
  const [items, setItems] = useStoredState("bruno-importados-cart", parseCart, serializeCart);

  function add(product: Product, size: Size) {
    setItems((current) => {
      const match = current.find((item) => item.product.id === product.id && item.size === size);
      if (!match) return [...current, { product, size, quantity: 1 }];

      return current.map((item) =>
        item === match ? { ...item, quantity: item.quantity + 1 } : item,
      );
    });
  }

  function setQuantity(target: CartItem, quantity: number) {
    setItems((current) =>
      quantity < 1
        ? current.filter((item) => item !== target)
        : current.map((item) => item === target ? { ...item, quantity } : item),
    );
  }

  return {
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    totalCents: items.reduce((sum, item) => sum + item.product.priceCents * item.quantity, 0),
    add,
    setQuantity,
    clear: () => setItems([]),
  };
}
