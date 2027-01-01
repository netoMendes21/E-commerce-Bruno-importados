import { expect, test } from "@playwright/test";

test("vitrine mostra os cinco destaques, com giro, prévia, favorito e tamanho 3XL", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".cart-count")).toHaveCount(0);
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
  expect(layout.below).toBeGreaterThanOrEqual(40);
  expect(layout.offset).toBeLessThan(1);
  await page.locator("#colecao").evaluate(section => section.scrollIntoView({ behavior: "instant" }));
  await expect(page.locator(".arc-controls")).toBeInViewport();
  await expect(collectionLink).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".buy h2")).toHaveText("Camisa do Flamengo");
  await expect(page.locator(".model-photo")).toHaveAttribute("src", /modelos.*webp/);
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
  await page.getByRole("button", { name: "Comprar" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Camisa do Internacional");
  await expect(dialog).toContainText("Tamanho 3XL");
  await dialog.getByRole("button", { name: "Continuar comprando" }).click();
  await collectionLink.click();
  await expect(page).toHaveURL(/colecao\.html$/);
  expect(page.context().pages()).toHaveLength(1);
  await expect(page.locator(".product-card")).toHaveCount(7);
  await expect(page.getByRole("button", { name: "Favoritar Camisa do Internacional" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".cart-count")).toHaveText("1");
  const barca = page.getByRole("region", { name: "Espanha" });
  await barca.getByRole("radio", { name: "3XL" }).check();
  await barca.getByRole("button", { name: "Comprar" }).click();
  await expect(page.locator(".cart-count")).toHaveText("2");
  await dialog.getByRole("link", { name: "Ir para o carrinho" }).click();
  await expect(page.locator(".cart-row").filter({ hasText: "Tamanho 3XL" })).toHaveCount(2);
});

test("vídeos carregam depois da vitrine e compartilham um único player", async ({ page, hasTouch }) => {
  const media: string[] = [];
  page.on("request", request => {
    if (request.resourceType() === "media") media.push(request.url());
  });
  await page.goto("/");
  await expect(page.locator(".buy")).toBeVisible();
  expect(media).toHaveLength(0);
  await page.locator(".shirt-videos").evaluate(section => section.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(page.getByRole("heading", { name: "Olhe no detalhe" })).toBeInViewport();
  const tiles = page.locator(".video-tile");
  await expect(tiles).toHaveCount(7);
  await expect(page.locator("video")).toHaveCount(1);
  await expect.poll(() => page.locator("video").evaluate(video => (video as HTMLVideoElement).videoWidth)).toBe(576);
  await expect(page.locator("video")).toHaveJSProperty("muted", true);
  expect(new Set(media).size).toBe(1);
  await tiles.first().click();
  const viewer = page.getByRole("dialog");
  await expect(viewer.locator("video")).toHaveJSProperty("controls", true);
  await expect(viewer).toContainText("1 / 7");
  await viewer.getByRole("button", { name: "Próximo vídeo" }).click();
  await expect(viewer).toContainText("2 / 7");
  await page.keyboard.press("ArrowLeft");
  await expect(viewer).toContainText("1 / 7");
  if (hasTouch) {
    const input = await page.context().newCDPSession(page);
    await input.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 275, y: 300 }] });
    await input.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 105, y: 300 }] });
    await input.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await input.detach();
    await expect(viewer).toContainText("2 / 7");
  }
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await page.getByRole("button", { name: "Rolar vídeos para a direita" }).click();
  await expect.poll(() => page.locator(".video-track").evaluate(row => row.scrollLeft)).toBeGreaterThan(100);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(page.locator("video")).toHaveCount(0);
});

test("vídeos com movimento reduzido só carregam ao toque", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator(".shirt-videos").scrollIntoViewIfNeeded();
  await expect(page.locator(".video-tile")).toHaveCount(7);
  await expect(page.locator("video")).toHaveCount(0);
  await page.locator(".video-tile").last().click();
  await expect(page.getByRole("dialog")).toContainText("7 / 7");
  await page.getByRole("button", { name: "Fechar vídeo" }).click();
  await expect(page.locator("video")).toHaveCount(0);
});

test("provador mantém só a foto da camisa atual mesmo com movimento reduzido", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#colecao");
  const photo = page.locator(".model-photo");
  const sources = new Set<string>();
  for (const team of ["São Paulo", "Palmeiras", "Vasco", "Internacional", "Flamengo"]) {
    await page.locator('.arc-card[tabindex="0"]').and(page.getByRole("button", { name: `Provar Camisa do ${team}` })).click();
    await expect(page.locator(".buy h2")).toContainText(team);
    await expect(photo).toHaveCount(1);
    sources.add(await photo.evaluate((el: HTMLImageElement) => el.currentSrc));
  }
  expect(sources.size).toBe(5);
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
