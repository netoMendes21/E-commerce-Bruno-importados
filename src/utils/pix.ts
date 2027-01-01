import { pixDiscountPercent } from "../data/offers";
import type { Product } from "../data/products";
import type { CartItem } from "../hooks/useCart";

interface PixRecipient {
  key: string;
  name: string;
  city: string;
}

export function pixTotal(subtotal: number) {
  return subtotal - Math.round(subtotal * pixDiscountPercent / 100);
}

export function pixMessage(page: URL, items: CartItem[], payable: number, code: string | null) {
  if (!code) return [];
  // Links de desenvolvimento não abrem no celular de outro cliente.
  if (page.protocol !== "https:" || ["localhost", "127.0.0.1", "[::1]"].includes(page.hostname)) {
    return ["", "Pix Copia e Cola:", code];
  }

  const url = new URL(page.pathname, page.origin);
  url.searchParams.set("pix", String(payable));
  url.searchParams.set("crc", code.slice(-4));
  const quantities = new Map<string, number>();
  for (const { product, quantity } of items) {
    quantities.set(product.id, (quantities.get(product.id) ?? 0) + quantity);
  }
  for (const [id, count] of quantities) url.searchParams.append("item", `${id}.${count}`);
  return ["", "QR Code e Pix Copia e Cola do pedido:", url.href];
}

// Recalcula o Pix com o catálogo e o recebedor da loja, sem ler o carrinho deste aparelho.
export function readPixPayment(params: URLSearchParams, catalog: readonly Product[], recipient: PixRecipient) {
  let subtotal = 0;
  for (const item of params.getAll("item")) {
    const match = /^([a-z0-9-]+)\.([1-9]\d*)$/.exec(item);
    if (!match) return null;
    const product = catalog.find(entry => entry.id === match[1]);
    if (!product) return null;
    subtotal += product.priceCents * Number(match[2]);
  }
  const payable = pixTotal(subtotal);
  if (String(payable) !== params.get("pix")) return null;
  const code = pixCode(recipient, payable);
  if (!code || code.slice(-4) !== params.get("crc")) return null;
  return { code, payable };
}

function field(id: string, value: string) {
  return id + String(value.length).padStart(2, "0") + value;
}

function merchantText(value: string, limit: number) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toUpperCase().replace(/[^A-Z0-9 ]/g, " ").replace(/ +/g, " ").trim().slice(0, limit).trimEnd();
}

function validKey(key: string) {
  return key.length <= 77 && (
    /^(?:\d{11}|\d{14}|\+[1-9]\d{7,14})$/.test(key) ||
    /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(key) ||
    /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(key)
  );
}

// CRC-16/CCITT-FALSE do BR Code, incluindo o identificador e o tamanho do próprio CRC.
function crc16(payload: string) {
  let crc = 0xffff;
  for (const char of payload) {
    crc ^= char.charCodeAt(0) << 8;
    for (let i = 0; i < 8; i++) {
      crc = ((crc << 1) ^ (crc & 0x8000 ? 0x1021 : 0)) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

// QR estático com valor definido, sem identificador de cobrança (txid).
export function pixCode(recipient: PixRecipient, cents: number) {
  const key = recipient.key.trim().toLowerCase();
  const name = merchantText(recipient.name, 25);
  const city = merchantText(recipient.city, 15);
  const amount = (cents / 100).toFixed(2);
  if (!validKey(key) || !name || !city || !Number.isSafeInteger(cents) || cents <= 0 || amount.length > 13) {
    return null;
  }

  const payload = [
    field("00", "01"),
    field("26", field("00", "br.gov.bcb.pix") + field("01", key)),
    field("52", "0000"),
    field("53", "986"),
    field("54", amount),
    field("58", "BR"),
    field("59", name),
    field("60", city),
    field("62", field("05", "***")),
    "6304",
  ].join("");
  return payload + crc16(payload);
}
