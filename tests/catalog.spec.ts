import { expect, test } from "@playwright/test";

test("agrupa por país, combina filtros e encontra países na busca", async ({ page }) => {
  await page.goto("/colecao.html");
  const brasil = page.getByRole("region", { name: "Brasil" });
  const espanha = page.getByRole("region", { name: "Espanha" });
  await expect(brasil.locator(".product-card")).toHaveCount(6);
  await expect(espanha.locator(".product-card")).toHaveCount(1);
  await expect(espanha).toContainText("Barcelona");
  await page.getByRole("button", { name: "Brasil", exact: true }).click();
  await expect(espanha).toHaveCount(0);
  await page.getByRole("button", { name: "Camisas", exact: true }).click();
  await expect(brasil.locator(".product-card")).toHaveCount(5);
  await page.getByRole("button", { name: "Limpar filtros" }).click();
  await page.getByRole("searchbox").fill("ESPANHA");
  await expect(page.locator(".product-card")).toHaveCount(1);
  await expect(espanha).toBeVisible();
});

test("cabeçalho, cards e visualização da camisa se adaptam à largura da tela", async ({ page, hasTouch }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/colecao.html");
  for (const width of hasTouch ? [320, 360, 390, 430, 580, 720] : [740, 850, 900, 1100, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(page.locator(".site-header")).toHaveCSS("height", width <= 850 ? "66px" : "88px");
    await expect(page.locator("#store-logo")).toBeInViewport();
    await expect(page.getByRole("searchbox")).toBeInViewport();
    await expect(page.getByRole("button", { name: "Favoritos" })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const sizes = page.locator(".size-picker").first().getByRole("radio");
    await expect(sizes).toHaveCount(6);
    expect(await sizes.evaluateAll(inputs => inputs.every(input => input.clientWidth >= 28 && input.clientHeight >= 36))).toBe(true);
  }
  await page.setViewportSize(hasTouch ? { width: 667, height: 320 } : { width: 1280, height: 720 });
  await page.getByRole("button", { name: "Ampliar Camisa do Flamengo" }).click();
  const viewer = page.getByRole("dialog");
  await expect(viewer.getByRole("img")).toBeInViewport({ ratio: 1 });
  await expect(viewer.getByRole("button", { name: "Próxima imagem" })).toBeInViewport({ ratio: 1 });
  await viewer.getByRole("button", { name: "Fechar imagem" }).click();
  await expect(viewer).not.toBeVisible();
});

test("busca sem acentos, filtros, categorias e imagens do catálogo", async ({ page }) => {
  await page.goto("/colecao.html");
  const cards = page.locator(".product-card");
  await expect(cards).toHaveCount(7);
  await expect(page.locator("#result-count")).toHaveText("7 produtos");
  const logo = page.locator("header img#store-logo");
  await expect(logo).toBeVisible();
  await expect(logo).toHaveAttribute("alt", "Mega Shark");
  await expect.poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  const logoUrl = await logo.evaluate((img: HTMLImageElement) => img.src);
  await expect(page.locator("footer img#footer-logo")).toHaveJSProperty("src", logoUrl);
  await expect(page.locator('head link[rel="icon"]')).toHaveJSProperty("href", logoUrl);
  await expect(page.locator(".promotions")).toHaveCount(1);
  const hero = cards.first().locator("img");
  await expect.poll(() => hero.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  expect(await hero.evaluate((img: HTMLImageElement) => img.currentSrc)).toMatch(/\.webp$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  await page.getByRole("searchbox").fill("SAO PAULO");
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("Camisa do São Paulo");
  await expect(page.locator("#result-count")).toHaveText("1 produto");
  await expect(cards.locator("img")).toBeInViewport();
  await expect.poll(() => cards.locator("img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);

  await page.getByRole("button", { name: "Treino", exact: true }).click();
  await expect(page.locator("#empty-state")).toBeVisible();
  await expect(cards).toHaveCount(0);
  await page.getByRole("searchbox").clear();
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("Conjunto do Flamengo");
  await page.getByRole("button", { name: "Kits", exact: true }).click();
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("Conjunto do Barcelona");
  await page.getByRole("button", { name: "Camisas", exact: true }).click();
  await expect(cards).toHaveCount(5);
  await page.getByRole("button", { name: "Todos", exact: true }).click();
  await expect(cards).toHaveCount(7);
});

test("galeria amplia fotos da categoria e mantém foco, tamanho e posição ao fechar", async ({ page, hasTouch }) => {
  await page.goto("/colecao.html");
  const category = page.getByRole("button", { name: "Camisas", exact: true });
  await category.click();
  await expect(category).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".product-card")).toHaveCount(5);
  const card = page.locator(".product-card").filter({ hasText: "Camisa do Flamengo" });
  const open = card.getByRole("button", { name: "Ampliar Camisa do Flamengo" });
  await card.getByRole("radio", { name: "G", exact: true }).check();
  await open.focus();
  await open.press("Enter");
  const viewer = page.getByRole("dialog");
  await expect(viewer).toBeVisible();
  await expect(viewer).toContainText("1 / 5");
  await expect(viewer.getByRole("button", { name: "Fechar imagem" })).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(viewer).toContainText("Camisa do Internacional");
  await viewer.getByRole("button", { name: "Próxima imagem" }).click();
  await expect(viewer).toContainText("Camisa do Flamengo");
  await page.keyboard.press("ArrowRight");
  await expect(viewer).toContainText("Camisa do São Paulo");
  if (hasTouch) {
    const input = await page.context().newCDPSession(page);
    await input.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 270, y: 350 }] });
    await input.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 110, y: 350 }] });
    await input.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await input.detach();
    await expect(viewer).toContainText("3 / 5");
  }
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(open).toBeFocused();
  await expect(open).toBeInViewport({ ratio: 0.8 });
  await expect(card.getByRole("radio", { name: "G", exact: true })).toBeChecked();
  await page.getByRole("button", { name: "Kits", exact: true }).click();
  await expect(page.locator(".product-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Ampliar Conjunto do Barcelona" }).click();
  await expect(viewer).toBeVisible();
  await expect(viewer.getByRole("button", { name: "Próxima imagem" })).toHaveCount(0);
  await viewer.getByRole("button", { name: "Fechar imagem" }).click();
  await expect(viewer).toBeHidden();
});

test("fundo Silk e galeria funcionam sem WebGL e com movimento reduzido", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        return type === "webgl2" ? null : Reflect.apply(getContext, this, [type, ...args]);
      },
    });
  });
  await page.goto("/colecao.html");
  const silk = page.locator(".silk-background");
  await expect(silk).toHaveAttribute("aria-hidden", "true");
  await expect(silk).not.toHaveCSS("background-image", "none");
  await expect(page.locator(".gallery-item").first()).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: "Ampliar Camisa do Flamengo" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("ordem alfabética abrange todos os países e não mostra etiquetas de categoria nos cards", async ({ page }) => {
  await page.goto("/colecao.html");
  const names = page.locator(".product-card h3");
  await expect(names).toHaveCount(7);
  const sorted = (await names.allTextContents()).sort((a, b) => a.localeCompare(b, "pt-BR"));
  await expect(page.locator(".product-badge")).toHaveText(["Destaque"]);
  await page.getByLabel("Ordenar produtos").selectOption("az");
  await expect(names).toHaveText(sorted);
  await page.getByLabel("Ordenar produtos").selectOption("za");
  await expect(names).toHaveText(sorted.reverse());
  await page.getByRole("button", { name: "Limpar filtros" }).click();
  await expect(page.locator(".country-section")).toHaveCount(2);
});

test("favoritos persistem e podem ser removidos, filtro de time e ordem de preço", async ({ page }) => {
  await page.goto("/colecao.html");
  const cards = page.locator(".product-card");
  await page.getByLabel("Filtrar por time").selectOption("Flamengo");
  await expect(cards).toHaveCount(2);
  await page.getByLabel("Ordenar produtos").selectOption("desc");
  await expect(cards.first()).toContainText("Conjunto do Flamengo");
  await page.getByLabel("Ordenar produtos").selectOption("asc");
  await expect(cards.first()).toContainText("Camisa do Flamengo");
  const favorite = page.getByRole("button", { name: "Favoritar Camisa do Flamengo" });
  await favorite.click();
  await page.reload();
  await page.getByRole("button", { name: "Favoritos" }).click();
  await expect(cards).toHaveCount(1);
  await expect(favorite).toHaveAttribute("aria-pressed", "true");
  await favorite.click();
  await expect(page.locator("#empty-state")).toContainText("coração");
  await page.getByRole("button", { name: "Ver todos" }).click();
  await expect(cards).toHaveCount(7);
});
