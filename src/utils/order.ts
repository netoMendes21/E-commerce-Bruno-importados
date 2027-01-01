import { pixDiscountPercent } from "../data/offers";
import type { CartItem } from "../hooks/useCart";
import { formatPrice } from "./format";
import { pixMessage, pixTotal } from "./pix";

interface Order {
  name: string;
  address: string;
  items: CartItem[];
  totalCents: number;
  code: string | null;
}

export function orderMessage({ name, address, items, totalCents, code }: Order, page: URL) {
  const payable = pixTotal(totalCents);
  const discount = totalCents - payable;
  return [
    `Olá, Mega Shark! Meu nome é ${name.trim()} e gostaria de fazer o seguinte pedido:`,
    "",
    ...items.map(({ product, size, quantity }) =>
      `• ${quantity} × ${product.name} — tamanho ${size} — ${formatPrice(product.priceCents)} cada`),
    "",
    `Subtotal: ${formatPrice(totalCents)}`,
    `Desconto no Pix (${pixDiscountPercent}%): −${formatPrice(discount)}`,
    "Frete grátis",
    `*Total no Pix: ${formatPrice(payable)}*`,
    "",
    `Endereço de entrega: ${address}`,
    "",
    "Podem confirmar a disponibilidade e o prazo de entrega, por favor?",
    ...pixMessage(page, items, payable, code),
  ].join("\n").replaceAll("\u00a0", " ");
}
