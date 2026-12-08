import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { products } from "../../src/data/products";

const firstProduct = products[0];

const sampleCart = [
  {
    product: {
      id: firstProduct.id,
      name: firstProduct.name,
      price: firstProduct.price,
      description: firstProduct.description,
      category: firstProduct.category,
      image: firstProduct.image,
      images: firstProduct.images ?? [],
      material: firstProduct.material ?? null,
      dimensions: firstProduct.dimensions ?? null,
      weight: firstProduct.weight ?? null,
      stock: 10,
      variants: firstProduct.variants ?? [],
    },
    variant: firstProduct.variants?.[0],
    quantity: 1,
  },
];

async function seedCart(page: Page) {
  await page.addInitScript((cartJson) => {
    window.localStorage.setItem("kila-cart", cartJson);
  }, JSON.stringify(sampleCart));
}

const axeRoutes = [
  { path: "/", needsCart: false },
  { path: "/katalog", needsCart: false },
  { path: `/produk/${firstProduct.id}`, needsCart: false },
  { path: "/keranjang", needsCart: true },
  { path: "/checkout", needsCart: true },
  { path: "/login", needsCart: false },
  { path: "/faq", needsCart: false },
];

test.describe("Accessibility (WCAG 2.2 AA)", () => {
  for (const route of axeRoutes) {
    test(`has no serious/critical axe violations on ${route.path}`, async ({
      page,
    }) => {
      if (route.needsCart) {
        await seedCart(page);
      }

      await page.goto(route.path, { waitUntil: "networkidle" });

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();

      const seriousOrCritical = results.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical"
      );

      expect(
        seriousOrCritical,
        `Axe violations on ${route.path}: ${JSON.stringify(
          seriousOrCritical.map((v) => ({
            id: v.id,
            impact: v.impact,
            nodes: v.nodes.map((n) => n.html),
          })),
          null,
          2
        )}`
      ).toEqual([]);
    });
  }
});

test.describe("Keyboard & Focus Trap", () => {
  test("CartDrawer traps Tab focus and restores focus on Escape", async ({
    page,
  }) => {
    await seedCart(page);
    await page.goto("/", { waitUntil: "networkidle" });

    const cartButton = page.locator('header button[aria-label^="Keranjang"]');
    await cartButton.click();

    const dialog = page.locator("dialog[open]");
    await expect(dialog).toBeVisible();

    for (let i = 0; i < 20; i++) {
      await page.keyboard.press("Tab");
      const insideDialog = await page.evaluate(() => {
        const active = document.activeElement;
        const openDialog = document.querySelector("dialog[open]");
        return Boolean(active && openDialog && openDialog.contains(active));
      });
      expect(insideDialog, `Tab #${i + 1} escaped dialog`).toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    const focusReturned = await page.evaluate(() => {
      const active = document.activeElement;
      const trigger = document.querySelector(
        'header button[aria-label^="Keranjang"]'
      );
      return active === trigger;
    });
    expect(focusReturned).toBe(true);
  });
});

test.describe("Mobile Touch Targets (375x812)", () => {
  test("all header controls have >= 44x44px bounding box", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/", { waitUntil: "networkidle" });

    const headerControls = page.locator("header button, header a");
    const count = await headerControls.count();
    expect(count).toBeGreaterThan(0);

    const undersized: { label: string; width: number; height: number }[] = [];

    for (let i = 0; i < count; i++) {
      const el = headerControls.nth(i);
      const isVisible = await el.isVisible();
      if (!isVisible) continue;

      const box = await el.boundingBox();
      if (!box) continue;

      if (box.width < 43.5 || box.height < 43.5) {
        const label =
          (await el.getAttribute("aria-label")) ||
          (await el.innerText()) ||
          `control-${i}`;
        undersized.push({
          label: label.trim(),
          width: Math.round(box.width),
          height: Math.round(box.height),
        });
      }
    }

    expect(
      undersized,
      `Undersized header controls: ${JSON.stringify(undersized)}`
    ).toEqual([]);
  });
});

test.describe("Visual Regression Snapshots", () => {
  const viewports = [
    { name: "mobile-375", width: 375, height: 812 },
    { name: "desktop-1280", width: 1280, height: 800 },
  ];

  const visualRoutes = [
    { name: "home", path: "/" },
    { name: "katalog", path: "/katalog" },
    { name: "pdp", path: `/produk/${firstProduct.id}` },
  ];

  for (const vp of viewports) {
    for (const route of visualRoutes) {
      test(`${route.name} at ${vp.name}`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(route.path, { waitUntil: "networkidle" });

        await expect(page).toHaveScreenshot(`${route.name}-${vp.name}.png`, {
          animations: "disabled",
          maxDiffPixelRatio: 0.02,
        });
      });
    }
  }
});
