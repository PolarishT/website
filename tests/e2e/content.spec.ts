import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const publicPages = [
  ["/zh/engineering/validated-content-graph", "构建可校验的内容关系图"],
  [
    "/en/engineering/validated-content-graph",
    "Building a Validated Content Graph",
  ],
  ["/zh/research/retrieval-quality-evaluation", "检索质量评估方法"],
  ["/en/research/retrieval-quality-evaluation", "Evaluating Retrieval Quality"],
  ["/zh/products/bilingual-content-platform", "双语内容平台参考实现"],
  [
    "/en/products/bilingual-content-platform",
    "Bilingual Content Platform Reference",
  ],
] as const;

for (const [path, title] of publicPages) {
  test(`${path} renders static bilingual content`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { level: 1, name: title }),
    ).toBeVisible();
  });
}

for (const path of [
  "/zh/engineering/draft-validation-notes",
  "/fr/engineering/validated-content-graph",
  "/en/products/unknown-product",
]) {
  test(`${path} is not public`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
  });
}

for (const viewport of [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1440, height: 1000 },
]) {
  test(`content detail passes accessibility and overflow at ${viewport.name}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/en/research/retrieval-quality-evaluation");
    const sizes = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    expect(sizes.scrollWidth).toBeLessThanOrEqual(sizes.clientWidth);
    const results = await new AxeBuilder({ page }).analyze();
    expect(
      results.violations.filter((item) =>
        ["serious", "critical"].includes(item.impact ?? ""),
      ),
    ).toEqual([]);
  });
}

test("sitemap contains public alternates and no draft", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.ok()).toBe(true);
  const xml = await response.text();
  expect(xml).toContain("/zh/engineering/validated-content-graph");
  expect(xml).toContain("/en/engineering/validated-content-graph");
  expect(xml).toContain('hreflang="zh-CN"');
  expect(xml).toContain('hreflang="en"');
  expect(xml).not.toContain("draft-validation-notes");
});
