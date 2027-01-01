import { expect, test } from "@playwright/test";

test("vitrine mostra os cinco destaques, com giro, prévia, favorito e tamanho 3XL", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".silk-background")).toHaveCount(1);
  await expect(page.locator(".promotions")).toBeVisible();
  await expect(page.getByRole("searchbox")).toBeVisible();
  await expect(page.locator(".hero h1")).toHaveText("Vista sua paixão.");
  await expect(page.locator(".hero img")).toHaveJSProperty("complete", true);
  await expect(page.locator(".hero img")).toHaveAttribute("src", /\.webp$/);
  await expect(page.getByRole("link", { name: "Ver destaques" })).toHaveCount(0);
  await expect(page.locator(".hero picture")).toHaveCSS("mask-image", /linear-gradient/);
  await expect(page.locator("footer")).toBeVisible();
  await expect(page.getByRole("button", { name: "Voltar ao topo" })).toBeVisible();
  await expect(page.locator(".arc-stage")).not.toContainText("FIT");
  await expect(page.locator(".arc")).toHaveText("");
  await expect(page.locator(".nav-bar a").last()).not.toHaveAttribute("target", "_blank");
  await expect(page.locator(".nav-bar a").last()).toHaveAttribute("href", "colecao.html");
  await expect(page.locator(".product-card")).toHaveCount(0);
  await expect(page.locator(".collection-heading, .filters, .countries, .gallery-tabs")).toHaveCount(0);
  const collectionLink = page.getByRole("link", { name: "Nossa coleção" });
  const layout = await collectionLink.evaluate(link => {
    const header = document.querySelector(".site-header")!.getBoundingClientRect();
    const banner = document.querySelector(".hero")!.getBoundingClientRect();
    const intro = document.querySelector(".hero .intro")!.getBoundingClientRect();
    const frame = document.querySelector(".showcase")!.getBoundingClientRect();
    const button = link.getBoundingClientRect();
    return {
      topGap: banner.top - header.bottom,
      introPosition: (intro.bottom - banner.top) / banner.height,
      gap: frame.top - banner.bottom,
      below: button.top - frame.bottom,
      offset: Math.abs(button.left + button.width / 2 - document.documentElement.clientWidth / 2),
    };
  });
  expect(layout.gap).toBeGreaterThanOrEqual(40);
  expect(layout.topGap).toBeCloseTo(layout.gap, 0);
  expect(layout.introPosition).toBeGreaterThan(.8);
  expect(layout.below).toBeGreaterThan(0);
  expect(layout.offset).toBeLessThan(1);
  await page.locator("#colecao").evaluate(section => section.scrollIntoView({ behavior: "instant" }));
  await expect(page.locator(".arc-controls")).toBeInViewport();
  await expect(collectionLink).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".buy h2")).toHaveText("Camisa do Flamengo");
  await expect(page.locator(".model-photo")).toHaveCSS("background-image", /modelos.*webp/);
  await page.getByRole("button", { name: "Próxima camisa" }).click();
  await expect(page.locator(".buy h2")).toHaveText("Camisa do São Paulo");
  await expect(page.locator(".model-photo")).toHaveCount(1);
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(".buy h2")).toHaveText("Camisa do Flamengo");
  await expect(page.locator(".model-photo")).toHaveCount(1);
  await page.getByRole("button", { name: "Camisa anterior" }).click();
  await expect(page.locator(".buy h2")).toHaveText("Camisa do Internacional");
  await page.getByRole("button", { name: "Favoritar Camisa do Internacional" }).click();
  await page.getByRole("radio", { name: "3XL" }).check();
  await page.getByRole("button", { name: "Adicionar ao carrinho" }).click();
  await expect(page.locator("#cart-toast")).toContainText("3XL");
  await collectionLink.click();
  await expect(page).toHaveURL(/colecao\.html$/);
  expect(page.context().pages()).toHaveLength(1);
  await expect(page.locator(".product-card")).toHaveCount(7);
  await expect(page.getByRole("button", { name: "Favoritar Camisa do Internacional" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".cart-count")).toHaveText("1");
  const barca = page.getByRole("region", { name: "Espanha" });
  await barca.getByRole("radio", { name: "3XL" }).check();
  await barca.getByRole("button", { name: "Adicionar ao carrinho" }).click();
  await expect(page.locator(".cart-count")).toHaveText("2");
  await page.locator(".cart-icon").click();
  await expect(page.locator(".cart-row").filter({ hasText: "Tamanho 3XL" })).toHaveCount(2);
});

test("provador mantém só a foto da camisa atual mesmo com movimento reduzido", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#colecao");
  const photo = page.locator(".model-photo");
  const positions = new Set<string>();
  for (const team of ["São Paulo", "Palmeiras", "Vasco", "Internacional", "Flamengo"]) {
    await page.locator('.arc-card[tabindex="0"]').and(page.getByRole("button", { name: `Provar Camisa do ${team}` })).click();
    await expect(page.locator(".buy h2")).toContainText(team);
    await expect(photo).toHaveCount(1);
    positions.add(await photo.evaluate(el => getComputedStyle(el).backgroundPosition));
  }
  expect(positions.size).toBe(5);
});

test("modelo e controles ficam no centro da tela em larguras de celular", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#colecao");
  await page.getByRole("button", { name: "Camisa anterior" }).click();
  await expect(page.locator(".buy h2")).toHaveText("Camisa do Internacional");
  for (const width of [280, 320, 354, 375, 390, 430]) {
    await page.setViewportSize({ width, height: 762 });
    await expect(page.locator(".cart-icon")).toBeInViewport({ ratio: 1 });
    const bounds = await page.evaluate(() => {
      const center = document.documentElement.clientWidth / 2;
      const offsets = [".try-model", ".arc-controls", ".buy"].map(selector => {
        const rect = document.querySelector(selector)!.getBoundingClientRect();
        return Math.abs(rect.left + rect.width / 2 - center);
      });
      return { offset: Math.max(...offsets), width: document.documentElement.scrollWidth };
    });
    expect(bounds.width).toBeLessThanOrEqual(width);
    expect(bounds.offset).toBeLessThan(1);
  }
});

test("busca e favoritos da página inicial permitem voltar aos destaques", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox").fill("Barcelona");
  await expect(page.locator(".filters, .countries, .gallery-tabs")).toHaveCount(0);
  await expect(page.locator(".product-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Favoritar Conjunto do Barcelona" }).click();
  await page.getByRole("button", { name: "Favoritos", exact: true }).click();
  await expect(page.locator(".product-card")).toContainText("Barcelona");
  await expect(page.locator(".filters, .countries, .gallery-tabs")).toHaveCount(0);
  await page.getByRole("button", { name: "Voltar aos destaques" }).click();
  await expect(page.locator(".buy")).toBeVisible();
  await expect(page.locator(".product-card")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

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

test("o banner acompanha o tema escolhido e mantém a versão clara ao recarregar", async ({ page }) => {
  await page.goto("/");
  const image = page.locator(".hero img");
  const loadedBanner = () => image.evaluate(async (img: HTMLImageElement) => {
    await img.decode();
    return img.currentSrc;
  });
  const night = await loadedBanner();
  await page.getByRole("button", { name: "Alternar para o tema claro" }).click();
  await expect.poll(loadedBanner).toContain("mega-shark-claro");
  await expect(image).toHaveCSS("filter", "none");
  await page.reload();
  await expect.poll(loadedBanner).toContain("mega-shark-claro");
  await page.getByRole("button", { name: "Alternar para o tema escuro" }).click();
  await expect.poll(loadedBanner).toBe(night);
});

test("modo claro usa Gelo, escuro usa Grafite e a seta central retorna ao topo", async ({ page }) => {
  await page.goto("/colecao.html");
  const root = page.locator("html");
  await expect(page.getByRole("button", { name: "Escolher paleta" })).toHaveCount(0);
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(root).toHaveCSS("--silk", "#89979d");
  await page.getByRole("button", { name: "Alternar para o tema claro" }).click();
  await expect(root).toHaveCSS("--silk", "#76a9b7");
  const top = page.getByRole("button", { name: "Voltar ao topo" });
  await top.scrollIntoViewIfNeeded();
  await expect(top).toBeInViewport();
  expect(await top.evaluate((button) => {
    const box = button.getBoundingClientRect();
    return Math.abs(box.x + box.width / 2 - document.documentElement.clientWidth / 2);
  })).toBeLessThan(1);
  await top.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.getByRole("link", { name: "Carrinho, 0 itens" }).click();
  await expect(root).toHaveAttribute("data-theme", "light");
  await expect(root).toHaveCSS("--silk", "#76a9b7");
  await page.getByRole("button", { name: "Alternar para o tema escuro" }).click();
  await expect(root).toHaveCSS("--silk", "#89979d");
  await page.reload();
  await expect(root).toHaveAttribute("data-theme", "dark");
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
  const logoUrl = await logo.getAttribute("src");
  expect(await page.locator("footer img#footer-logo").getAttribute("src")).toBe(logoUrl);
  await expect(page.locator('head link[rel="icon"]')).toHaveAttribute("href", logoUrl!);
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
  await expect(cards).toContainText("Conjunto de treino do Flamengo");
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

test("favoritos persistem e podem ser removidos, filtro de time e ordem de preço", async ({ page }) => {
  await page.goto("/colecao.html");
  const cards = page.locator(".product-card");
  await page.getByLabel("Filtrar por time").selectOption("Flamengo");
  await expect(cards).toHaveCount(2);
  await page.getByLabel("Ordenar por preço").selectOption("desc");
  await expect(cards.first()).toContainText("Conjunto de treino do Flamengo");
  await page.getByLabel("Ordenar por preço").selectOption("asc");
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

test("carrinho por tamanho, tema e pagamento demonstrativo com cartão", async ({ page }) => {
  await page.goto("/colecao.html");
  await page.getByRole("button", { name: "Alternar para o tema claro" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  const shirt = page.locator(".product-card").filter({ hasText: "Camisa do São Paulo" });
  const add = shirt.getByRole("button", { name: "Adicionar ao carrinho" });
  await shirt.getByRole("radio", { name: "GG" }).check();
  await add.click();
  await expect(page.locator("#cart-toast")).toContainText("Tamanho GG");
  await add.click();
  await shirt.getByRole("radio", { name: "2XL" }).check();
  await add.click();
  await page.reload();
  await page.getByRole("link", { name: "Carrinho, 3 itens" }).click();
  await expect(page).toHaveURL(/checkout\.html$/);
  await expect(page.locator("header img#store-logo")).toBeVisible();
  await expect(page.locator("footer img#footer-logo")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator(".cart-row")).toHaveCount(2);
  await expect(page.locator("#cart-total")).toHaveText("R$ 599,70");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  const gg = page.locator(".cart-row").filter({ hasText: "Tamanho GG" });
  const other = page.locator(".cart-row").filter({ hasText: "Tamanho 2XL" });
  await expect(gg.locator("output")).toHaveText("2");
  await other.getByRole("button", { name: "Diminuir quantidade" }).click();
  await expect(other).toHaveCount(0);

  await page.getByRole("radio", { name: "Cartão de crédito" }).check();
  const parcels = page.getByLabel("Parcelas");
  await expect(parcels.locator("option")).toHaveCount(12);
  await parcels.selectOption("3");
  await expect(parcels.locator(":checked")).toHaveText("3x de R$ 133,27 sem juros");
  await gg.getByRole("button", { name: "Aumentar quantidade" }).click();
  await expect(parcels.locator(":checked")).toHaveText("3x de R$ 199,90 sem juros");

  await page.getByLabel("Nome").fill("Cliente Teste");
  await page.getByLabel("E-mail").fill("teste@example.com");
  await page.getByRole("button", { name: "Finalizar pedido" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Obrigado, Cliente Teste!");
  await expect(dialog).toContainText("Cartão de crédito em 3x de R$ 199,90");
  await dialog.getByRole("button", { name: "Fechar confirmação" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator("#cart-empty")).toBeVisible();
  await page.reload();
  await expect(page.locator("#cart-total")).toHaveText("R$ 0,00");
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
  await page.locator(".cart-row").filter({ hasText: "Vasco" }).getByText("Remover").click();
  await expect(page.locator("#cart-total")).toHaveText("R$ 279,90");

  const submit = page.getByRole("button", { name: "Finalizar pedido" });
  await page.getByLabel("E-mail").fill("invalido");
  await submit.click();
  await expect(page.locator("#name-error")).toHaveText("Preencha este campo.");
  await expect(page.locator("#email-error")).toHaveText("Informe um e-mail válido.");
  await expect(page.locator("#payment-error")).toHaveText("Preencha este campo.");
  await page.getByLabel("Nome").fill("Cliente");
  await page.getByLabel("E-mail").fill("cliente@example.com");
  await page.getByRole("radio", { name: "Pix" }).check();
  await expect(page.locator("#cart-total")).toHaveText("R$ 274,30");
  await page.getByRole("radio", { name: "Cartão de crédito" }).check();
  await expect(page.locator("#cart-total")).toHaveText("R$ 279,90");
  await page.getByRole("radio", { name: "Pix" }).check();
  await expect(page.locator("#installment-field")).toBeHidden();
  await submit.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Forma de pagamento: Pix. Nenhum pagamento foi processado.");
  await dialog.getByRole("link").click();
  await expect(page).toHaveURL(/colecao\.html$/);
  const title = page.getByRole("heading", { name: "Nossa coleção" });
  await expect(title).toBeInViewport();
  await expect.poll(() => title.evaluate((element) => {
    const header = document.querySelector("header");
    return header && element.getBoundingClientRect().top >= header.getBoundingClientRect().bottom;
  })).toBe(true);
  await expect(page.locator(".cart-count")).toHaveText("0");
});

test("dados corrompidos não impedem a validação do carrinho vazio", async ({ page }) => {
  await page.goto("/colecao.html");
  await page.evaluate(() => localStorage.setItem("bruno-importados-cart", "{"));
  await page.goto("/checkout.html");
  await expect(page.locator("#cart-empty")).toBeVisible();
  await page.getByRole("button", { name: "Finalizar pedido" }).click();
  await expect(page.locator("#checkout-message")).toContainText("Adicione um produto");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
