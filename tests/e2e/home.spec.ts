import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("Landing exposes explicit locale entries without redirecting", async ({
  page,
}) => {
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "把复杂想法，做成可用系统。",
    }),
  ).toBeVisible();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("link", { name: "进入中文站" })).toHaveAttribute(
    "href",
    "/zh",
  );
  await expect(
    page.getByRole("link", { name: "Enter English Site" }),
  ).toHaveAttribute("href", "/en");
});

for (const [path, title, track] of [
  ["/zh", "让判断形成系统。", "探索工程"],
  ["/en", "Turn judgment into systems.", "Explore Engineering"],
] as const) {
  test(`${path} renders a complete locale Home`, async ({ page }) => {
    await page.goto(path);

    await expect(
      page.getByRole("heading", { level: 1, name: title }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: track })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute(
      "lang",
      path === "/zh" ? "zh-CN" : "en",
    );
  });
}

test("Hero fills the first viewport with one work-index action", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/zh");

  const layout = await page.locator(".signal-hero").evaluate((hero) => {
    const heroRect = hero.getBoundingClientRect();
    return {
      heroBottom: heroRect.bottom,
      viewportHeight: window.innerHeight,
    };
  });

  expect(
    Math.abs(layout.heroBottom - layout.viewportHeight),
  ).toBeLessThanOrEqual(1);
  await expect(
    page.locator('.signal-hero a[href="#home-tracks-title"]'),
  ).toHaveCount(1);
  await expect(
    page.getByRole("link", { name: "探索工作索引" }),
  ).toHaveAttribute("href", "#home-tracks-title");
});

test("Hero composition shifts upward only beyond mobile", async ({ page }) => {
  const readLayout = async () =>
    page.locator(".signal-hero").evaluate((hero) => {
      const columns = [
        ...hero.querySelectorAll<HTMLElement>(".signal-hero__column"),
      ];
      return {
        heroBottom: hero.getBoundingClientRect().bottom,
        viewportHeight: window.innerHeight,
        offsets: columns.map((column) => {
          const transform = getComputedStyle(column).transform;
          return transform === "none"
            ? 0
            : new DOMMatrixReadOnly(transform).m42;
        }),
      };
    });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/zh");
  const mobile = await readLayout();
  expect(mobile.offsets).toEqual([0, 0]);

  await page.setViewportSize({ width: 1440, height: 900 });
  const desktop = await readLayout();
  expect(desktop.offsets).toHaveLength(2);
  expect(desktop.offsets[0]).toBe(desktop.offsets[1]);
  expect(desktop.offsets[0]).toBeLessThanOrEqual(-32);
  expect(desktop.offsets[0]).toBeGreaterThanOrEqual(-48);
  expect(
    Math.abs(desktop.heroBottom - desktop.viewportHeight),
  ).toBeLessThanOrEqual(1);
});

for (const viewport of [
  { name: "mobile", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "large", width: 1440, height: 1000 },
]) {
  test(`home page has no blocking axe findings at ${viewport.name}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "把复杂想法，做成可用系统。",
      }),
    ).toBeVisible();
    await expect(page.getByText("Ideas into working form.")).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    const blockingViolations = results.violations.filter((violation) =>
      ["serious", "critical"].includes(violation.impact ?? ""),
    );

    expect(
      blockingViolations,
      JSON.stringify(blockingViolations, null, 2),
    ).toEqual([]);
  });
}
