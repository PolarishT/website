import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const { browserLocale, locale, title } of [
  {
    browserLocale: "zh-CN",
    locale: "zh",
    title: "让判断形成系统。",
  },
  {
    browserLocale: "zh-Hant",
    locale: "zh",
    title: "让判断形成系统。",
  },
  {
    browserLocale: "en-AU",
    locale: "en",
    title: "Turn judgment into systems.",
  },
  {
    browserLocale: "fr-FR",
    locale: "en",
    title: "Turn judgment into systems.",
  },
] as const) {
  test(`root redirects ${browserLocale} to /${locale}`, async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({
      baseURL,
      locale: browserLocale,
    });
    const page = await context.newPage();

    const response = await page.goto("/");

    expect(response?.status()).toBe(200);
    await expect(page).toHaveURL(new RegExp(`/${locale}$`));
    await expect(
      page.getByRole("heading", { level: 1, name: title }),
    ).toBeVisible();

    await context.close();
  });
}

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

test("Home gently snaps two content sections unless motion is reduced", async ({
  page,
}) => {
  await page.goto("/zh");

  const readSnapState = async () =>
    page.evaluate(() => ({
      documentSnap: getComputedStyle(document.documentElement).scrollSnapType,
      targets: [
        ...document.querySelectorAll<HTMLElement>(".home-snap-section"),
      ].map((target) => ({
        align: getComputedStyle(target).scrollSnapAlign,
        marginTop: getComputedStyle(target).scrollMarginTop,
      })),
    }));

  const regular = await readSnapState();
  expect(regular.documentSnap).toBe("y");
  expect(regular.targets).toHaveLength(2);
  expect(regular.targets.every(({ align }) => align === "start")).toBe(true);
  expect(regular.targets.every(({ marginTop }) => marginTop === "112px")).toBe(
    true,
  );
  await expect(page.getByRole("heading", { name: "当前工作" })).toHaveCount(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  expect((await readSnapState()).documentSnap).toBe("none");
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
    await page.goto("/zh");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "让判断形成系统。",
      }),
    ).toBeVisible();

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
