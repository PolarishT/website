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
  "/en/products/unknown-product",
]) {
  test(`${path} is not public`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
  });
}

for (const path of [
  "/fr",
  "/fr/unknown",
  "/fr/engineering/validated-content-graph",
  "/locale-fallback/en",
  "/global-fallback",
]) {
  test(`${path} uses the global Not Found document`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    await expect(
      page.getByRole("heading", { name: "没有找到这个页面" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "返回首页" })).toHaveAttribute(
      "href",
      "/",
    );
  });
}

for (const path of ["/en/unknown", "/en/engineering/not-a-real-slug"]) {
  test(`${path} keeps the English locale when missing`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(
      page.getByRole("heading", { name: "This page was not found" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Return to English Home" }),
    ).toHaveAttribute("href", "/en");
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
  const origin = "http://localhost:3000";
  const urlEntries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(
    (match) => match[1],
  );
  const entryFor = (path: string) => {
    const loc = `${origin}${path}`;
    const matches = urlEntries.filter((entry) =>
      entry.includes(`<loc>${loc}</loc>`),
    );
    expect(matches, `sitemap entries for ${loc}`).toHaveLength(1);
    return matches[0]!;
  };

  for (const path of [
    "/",
    "/zh",
    "/en",
    "/zh/engineering",
    "/en/engineering",
    "/zh/research",
    "/en/research",
    "/zh/products",
    "/en/products",
  ]) {
    entryFor(path);
  }

  for (const [zhPath, enPath] of [
    [
      "/zh/engineering/validated-content-graph",
      "/en/engineering/validated-content-graph",
    ],
    [
      "/zh/research/retrieval-quality-evaluation",
      "/en/research/retrieval-quality-evaluation",
    ],
    [
      "/zh/products/bilingual-content-platform",
      "/en/products/bilingual-content-platform",
    ],
  ] as const) {
    for (const path of [zhPath, enPath]) {
      const entry = entryFor(path);
      expect(entry).toContain(
        `<xhtml:link rel="alternate" hreflang="zh-CN" href="${origin}${zhPath}" />`,
      );
      expect(entry).toContain(
        `<xhtml:link rel="alternate" hreflang="en" href="${origin}${enPath}" />`,
      );
    }
  }

  expect(xml).not.toContain("draft-validation-notes");
  expect(xml).not.toContain("/design-system");
});

test("Engineering listing filters by a shareable tag", async ({ page }) => {
  await page.goto("/en/engineering?tag=content-platform");
  await expect(page).toHaveURL("/en/engineering?tag=content-platform");
  await expect(
    page.getByRole("heading", { level: 1, name: "Engineering" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", {
      name: "Building a Validated Content Graph",
    }),
  ).toBeVisible();

  await page.goto("/en/engineering?tag=retrieval");
  await expect(
    page.getByRole("heading", { name: "No matching content" }),
  ).toBeVisible();
});

test("Research supports shareable stage filtering and a real timeline", async ({
  page,
}) => {
  await page.goto("/en/research?stage=active");
  await expect(
    page.getByRole("link", { name: "Evaluating Retrieval Quality" }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Evaluating Retrieval Quality" })
    .click();
  await expect(
    page.getByRole("list", { name: "Research timeline" }),
  ).toBeVisible();
  await expect(page.getByText("Inconclusive")).toBeVisible();
});

test("Products applies shareable tag and stage filters", async ({ page }) => {
  await page.goto("/en/products?tag=content-platform&stage=alpha");
  await expect(page).toHaveURL("/en/products?tag=content-platform&stage=alpha");
  await expect(
    page.getByRole("link", { name: "Bilingual Content Platform Reference" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Content platform", exact: true }),
  ).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("link", { name: "Alpha" })).toHaveAttribute(
    "aria-current",
    "true",
  );

  await page.goto("/en/products?tag=content-platform&stage=stable");
  await expect(
    page.getByRole("heading", { name: "No matching content" }),
  ).toBeVisible();
});

test("Product remains complete without an online Demo", async ({ page }) => {
  await page.goto("/en/products/bilingual-content-platform");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Bilingual Content Platform Reference",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Demo unavailable" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Capabilities" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Limitations", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Open product demo" }),
  ).toHaveCount(0);
});
