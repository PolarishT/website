import { expect, test } from "@playwright/test";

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

test("reduced motion removes interactive displacement", async ({ browser }) => {
  const context = await browser.newContext({
    reducedMotion: "reduce",
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto("/");

  const primaryAction = page.getByRole("link", { name: "浏览方向" });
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
