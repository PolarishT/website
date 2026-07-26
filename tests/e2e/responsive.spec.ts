import { expect, test } from "@playwright/test";

for (const viewport of [
  { name: "minimum", width: 320, height: 720 },
  { name: "mobile", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 1000 },
]) {
  test(`${viewport.name} pages have no horizontal overflow`, async ({
    page,
  }) => {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });

    for (const path of [
      "/",
      "/zh-CN",
      "/en",
      "/zh-CN/engineering",
      "/en/engineering",
      "/zh-CN/research",
      "/en/research",
      "/zh-CN/products",
      "/en/products",
      "/zh-CN/engineering/validated-content-graph",
      "/en/engineering/validated-content-graph",
      "/zh-CN/research/retrieval-quality-evaluation",
      "/en/research/retrieval-quality-evaluation",
      "/zh-CN/products/bilingual-content-platform",
      "/en/products/bilingual-content-platform",
      "/design-system",
    ]) {
      await page.goto(path);
      const sizes = await page.evaluate(() => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      }));
      expect(sizes.scrollWidth).toBeLessThanOrEqual(sizes.clientWidth);
    }
  });
}
