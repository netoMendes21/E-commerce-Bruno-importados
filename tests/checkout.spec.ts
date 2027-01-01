import { expect, test } from "@playwright/test";

test("carrinho por tamanho, tema e mensagem do WhatsApp com o total no Pix", async ({ page }) => {
  await page.goto("/colecao.html");
  await page.getByRole("button", { name: "Alternar para o tema claro" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  const shirt = page.locator(".product-card").filter({ hasText: "Camisa do São Paulo" });
  const add = shirt.getByRole("button", { name: "Comprar" });
  await shirt.getByRole("radio", { name: "GG" }).check();
  await add.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Tamanho GG");
  await expect(dialog).toContainText("R$ 149,99");
  await page.keyboard.press("Escape");
  await expect(add).toBeFocused();
  await add.click();
  await dialog.getByRole("button", { name: "Continuar comprando" }).click();
  await shirt.getByRole("radio", { name: "2XL" }).check();
  await add.click();
  await dialog.getByRole("button", { name: "Fechar" }).click();
  await page.reload();
  await page.getByRole("link", { name: "Carrinho, 3 itens" }).click();
  await expect(page).toHaveURL(/checkout\.html$/);
  await expect(page.getByRole("heading", { name: "Carrinho", exact: true })).toBeVisible();
  await expect(page.locator(".cart-heading .slashes")).toBeVisible();
  await expect(page.locator("header img#store-logo")).toBeVisible();
  await expect(page.locator("footer img#footer-logo")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator(".cart-row")).toHaveCount(2);
  await expect(page.locator("#cart-total")).toHaveText("R$ 440,97");
  await expect.poll(() => page.locator(".checkout-actions img").evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  const gg = page.locator(".cart-row").filter({ hasText: "Tamanho GG" });
  const other = page.locator(".cart-row").filter({ hasText: "Tamanho 2XL" });
  await expect(gg.locator("output")).toHaveText("2");
  await expect(other.locator("output")).toHaveText("1");
  await expect(page.getByRole("radio", { name: "Cartão de crédito" })).toBeDisabled();
  await expect(page.getByRole("radio", { name: "Pix" })).toBeChecked();
  await gg.getByRole("button", { name: "Aumentar quantidade" }).click();
  await expect(page.locator("#cart-total")).toHaveText("R$ 587,96");
  await gg.getByRole("button", { name: "Diminuir quantidade" }).click();

  await page.getByLabel("Nome").fill("  Júlia & João  ");
  await page.route("https://viacep.com.br/ws/01001000/json/", route => route.fulfill({
    json: { logradouro: "Praça da Sé", bairro: "Sé", localidade: "São Paulo", uf: "SP", complemento: "lado ímpar" },
  }));
  await page.getByLabel("CEP").fill("01001000");
  await expect(page.getByLabel("CEP")).toHaveValue("01001-000");
  await expect(page.getByLabel("Rua")).toHaveValue("Praça da Sé");
  await expect(page.getByLabel("Bairro")).toHaveValue("Sé");
  await expect(page.getByLabel("Cidade")).toHaveValue("São Paulo");
  await expect(page.getByLabel("UF")).toHaveValue("SP");
  await page.getByLabel("Número").fill("12");
  await expect(page.getByLabel("Complemento")).toHaveValue("");
  await page.getByLabel("Complemento").fill("Apto #5");
  await page.route("https://wa.me/**", route => route.fulfill({ status: 204 }));
  const request = page.waitForRequest("https://wa.me/**");
  await page.getByRole("button", { name: "Finalizar pedido" }).click();
  const url = new URL((await request).url());
  expect(url.pathname).toBe("/5522998209146");
  const message = url.searchParams.get("text");
  expect(message).toContain("Meu nome é Júlia & João e");
  expect(message).toContain("Praça da Sé, 12, Apto #5, Sé — São Paulo - SP, CEP 01001-000");
  expect(message).toContain("2 × Camisa do São Paulo — tamanho GG — R$ 149,99 cada");
  expect(message).toContain("1 × Camisa do São Paulo — tamanho 2XL — R$ 149,99 cada");
  expect(message).toContain("Desconto no Pix (2%): −R$ 9,00");
  expect(message).toContain("Total no Pix: R$ 440,97");
  await page.reload();
  await expect(page.locator(".cart-count")).toHaveText("3");
});

test("itens salvos na versão anterior, remoção, validação e Pix", async ({ page }) => {
  await page.goto("/colecao.html");
  await page.evaluate(() => {
    localStorage.setItem("bruno-importados-theme", "light");
    localStorage.setItem("bruno-importados-cart", JSON.stringify([
      { id: "vasco", size: "M", quantity: 1 },
      { id: "vasco", size: "M", quantity: "2" },
      { id: "barcelona-kit", size: "P", quantity: 1 },
      { id: "inexistente", size: "P", quantity: 1 },
      { id: "vasco", size: "M", quantity: -1 },
    ]));
  });
  await page.goto("/checkout.html");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator(".cart-count")).toHaveText("4");
  await expect(page.locator(".cart-row")).toHaveCount(2);
  await page.locator(".cart-row").filter({ hasText: "Vasco" }).getByRole("button", { name: "Remover" }).click();
  await expect(page.locator("#cart-total")).toHaveText("R$ 274,30");

  const submit = page.getByRole("button", { name: "Finalizar pedido" });
  await page.getByLabel("Nome").fill("  ");
  await submit.click();
  await expect(page.getByLabel("Nome")).toBeFocused();
  await expect(page.locator("#name-error")).toHaveText("Informe seu nome.");
  await expect(page.locator("#cep-error")).toHaveText("Informe os 8 dígitos.");
  await page.getByLabel("Nome").fill("Cliente");
  await page.getByLabel("CEP").fill("1234");
  await submit.click();
  await expect(page.getByLabel("CEP")).toBeFocused();
  await page.getByRole("button", { name: "Diminuir quantidade" }).click();
  await expect(page.locator("#cart-empty")).toBeVisible();
  await expect(submit).toHaveCount(0);
  await page.getByRole("link", { name: "Explorar coleção" }).click();
  await expect(page).toHaveURL(/colecao\.html$/);
  const title = page.getByRole("heading", { name: "Nossa coleção" });
  await expect(title).toBeInViewport();
  await expect.poll(() => title.evaluate((element) => {
    const header = document.querySelector("header");
    return header && element.getBoundingClientRect().top >= header.getBoundingClientRect().bottom;
  })).toBe(true);
  await expect(page.locator(".cart-count")).toHaveCount(0);
});

test("troca de CEP limpa o endereço anterior e permite preenchimento manual sem conexão", async ({ page }) => {
  await page.goto("/colecao.html");
  await page.evaluate(() => localStorage.setItem("bruno-importados-cart", JSON.stringify([
    { id: "vasco", size: "M", quantity: 1 },
  ])));
  await page.goto("/checkout.html");
  await page.route("https://viacep.com.br/ws/**", route => {
    if (route.request().url().includes("01001000")) {
      return route.fulfill({ json: { localidade: "São Paulo", uf: "SP" } });
    }
    if (route.request().url().includes("99999999")) return route.fulfill({ json: { erro: "true" } });
    return route.abort();
  });
  const cep = page.getByLabel("CEP");
  const status = page.locator("#cep-status");
  await cep.fill("01001-000");
  await expect(page.getByLabel("Cidade")).toHaveValue("São Paulo");
  await expect(status).toContainText("Complete");
  await cep.fill("99999999");
  await expect(status).toContainText("CEP não encontrado");
  await expect(page.getByLabel("Cidade")).toHaveValue("");
  await cep.fill("20040020");
  await expect(status).toContainText("Consulta indisponível");
  await page.getByLabel("Nome").fill("Cliente");
  await page.getByLabel("Rua").fill("Rua de Teste");
  await page.getByLabel("Número").fill("S/N");
  await page.getByLabel("Bairro").fill("Centro");
  await page.getByLabel("Cidade").fill("Rio de Janeiro");
  await page.getByLabel("UF").fill("rj");
  await page.route("https://wa.me/**", route => route.fulfill({ status: 204 }));
  const request = page.waitForRequest("https://wa.me/**");
  await page.getByRole("button", { name: "Finalizar pedido" }).click();
  const message = new URL((await request).url()).searchParams.get("text");
  expect(message).toContain("Rua de Teste, S/N, Centro — Rio de Janeiro - RJ, CEP 20040-020");
  expect(message).toContain("Total no Pix: R$ 146,99");
});

test("dados corrompidos não impedem a validação do carrinho vazio", async ({ page }) => {
  await page.goto("/colecao.html");
  await page.evaluate(() => localStorage.setItem("bruno-importados-cart", "{"));
  await page.goto("/checkout.html");
  await expect(page.locator("#cart-empty")).toBeVisible();
  await expect(page.getByRole("button", { name: "Finalizar pedido" })).toHaveCount(0);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
