import { expect, test } from "@playwright/test";

function relativeLuminance(rgb: string) {
  const channels = rgb
    .match(/\d+(?:\.\d+)?/g)
    ?.slice(0, 3)
    .map(Number);
  if (!channels || channels.length !== 3) {
    throw new Error(`Expected an rgb() color, received ${rgb}`);
  }

  const [red, green, blue] = channels.map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.04045
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastRatio(first: string, second: string) {
  const light = Math.max(relativeLuminance(first), relativeLuminance(second));
  const dark = Math.min(relativeLuminance(first), relativeLuminance(second));
  return (light + 0.05) / (dark + 0.05);
}

test("dark preference activates the approved canvas", async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: "dark" });
  const page = await context.newPage();
  await page.goto("/");

  const background = await page
    .locator("body")
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(background).toBe("rgb(24, 21, 23)");
  await context.close();
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`selection uses accessible semantic colors in ${colorScheme} mode`, async ({
    browser,
  }) => {
    const context = await browser.newContext({ colorScheme });
    const page = await context.newPage();
    await page.goto("/");

    const colors = await page.locator("body").evaluate((element) => {
      const selection = getComputedStyle(element, "::selection");
      const probe = document.createElement("span");
      probe.style.color = "var(--accent-text)";
      document.body.append(probe);
      const accentText = getComputedStyle(probe).color;
      probe.style.color = "var(--canvas)";
      const canvas = getComputedStyle(probe).color;
      probe.remove();
      return {
        selectionBackground: selection.backgroundColor,
        selectionText: selection.color,
        accentText,
        canvas,
      };
    });

    expect(colors.selectionBackground).toBe(colors.accentText);
    expect(colors.selectionText).toBe(colors.canvas);
    expect(
      contrastRatio(colors.selectionBackground, colors.selectionText),
    ).toBeGreaterThanOrEqual(4.5);
    await context.close();
  });
}

test("reduced motion removes interactive displacement", async ({ browser }) => {
  const context = await browser.newContext({
    reducedMotion: "reduce",
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto("/");

  const primaryAction = page.getByRole("link", { name: "进入中文站" });
  await expect(primaryAction).toHaveAttribute("href", "/zh");
  await primaryAction.hover();
  const style = await primaryAction.evaluate((element) => {
    const computed = getComputedStyle(element);
    return {
      transform: computed.transform,
      transitionDuration: computed.transitionDuration,
    };
  });

  expect(style.transform).toBe("none");
  expect(
    style.transitionDuration.split(",").every((value) => value.trim() === "0s"),
  ).toBe(true);

  await page.goto("/zh/engineering/validated-content-graph");
  await page.getByRole("button", { name: "打开导航" }).click();
  const menuMotion = await page
    .getByRole("navigation", { name: "移动导航" })
    .evaluate((element) => {
      const computed = getComputedStyle(element);
      return {
        animationDuration: computed.animationDuration,
        transform: computed.transform,
      };
    });
  expect(menuMotion.animationDuration).toBe("0s");
  expect(menuMotion.transform).toBe("none");
  await context.close();
});
