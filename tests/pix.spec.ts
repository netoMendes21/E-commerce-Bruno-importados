import { expect, test } from "@playwright/test";
import { pixCode, pixMessage, pixTotal, readPixPayment } from "../src/utils/pix";
import type { CartItem } from "../src/hooks/useCart";

test("Pix estático inclui valor e CRC e exige dados do recebedor", () => {
  const recipient = { key: "123e4567-e12b-12d1-a456-426655440000", name: "Mega Shark", city: "São Paulo" };
  expect(pixCode(recipient, 19590)).toBe(
    "00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-426655440000" +
    "5204000053039865406195.905802BR5910MEGA SHARK6009SAO PAULO62070503***6304DD17",
  );
  expect(pixCode({ ...recipient, key: "" }, 19590)).toBeNull();
  expect(pixCode({ ...recipient, city: "" }, 19590)).toBeNull();
  expect(pixCode({ ...recipient, key: "inválida" }, 19590)).toBeNull();
  expect(pixCode(recipient, 0)).toBeNull();
});

test("link do WhatsApp recupera o mesmo Pix sem dados pessoais ou dependência do carrinho", () => {
  const recipient = { key: "loja@example.com", name: "Loja Teste", city: "São Paulo" };
  const product: CartItem["product"] = {
    id: "sao-paulo", priceCents: 14999, team: "São Paulo", country: "Brasil", name: "Camisa",
    type: "shirt", typeLabel: "Camisas", image: "", alt: "", sizes: ["G", "M"],
  };
  const items: CartItem[] = [{ product, size: "G", quantity: 2 }, { product, size: "M", quantity: 1 }];
  const page = new URL("https://loja.example/loja/checkout.html?nome=Cliente#form");
  const payable = pixTotal(product.priceCents * 3);
  const code = pixCode(recipient, payable);
  const url = new URL(pixMessage(page, items, payable, code).at(-1)!);
  expect(url.pathname).toBe("/loja/checkout.html");
  expect(url.href).not.toContain("Cliente");
  expect(url.href).not.toContain("example.com");
  expect(url.searchParams.getAll("item")).toEqual(["sao-paulo.3"]);
  expect(pixMessage(page, items, payable, null)).toEqual([]);
  expect(pixMessage(new URL("http://localhost/checkout.html"), items, payable, code).at(-1)).toBe(code);
  items.length = 0;
  const payment = () => readPixPayment(url.searchParams, [product], recipient);
  expect(payment()).toEqual({ code, payable: 44097 });
  expect(readPixPayment(url.searchParams, [product], { ...recipient, key: "outra@example.com" })).toBeNull();
  url.searchParams.set("pix", "1");
  expect(payment()).toBeNull();
  url.searchParams.set("pix", String(payable));
  url.searchParams.set("item", "inexistente.3");
  expect(payment()).toBeNull();
});
