import { expect, test, type Page } from "@playwright/test";

const applicationControlSelector =
  "body > a[href], header a[href], header button, main a[href], main button, footer a[href], footer button";
const shellControlSelector =
  "body > a[href], header a[href], header button, footer a[href], footer button";

async function expectVisibleControlsToMeetTouchTarget(
  page: Page,
  selector: string,
) {
  const controls = page.locator(selector);
  for (let index = 0; index < (await controls.count()); index += 1) {
    const control = controls.nth(index);
    if (!(await control.isVisible())) continue;
    const box = await control.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }
}

test("skip link moves keyboard focus to main content", async ({ page }) => {
  await page.goto("/zh");
  await page.keyboard.press("Tab");

  const skipLink = page.getByRole("link", { name: "跳到主要内容" });
  await expect(skipLink).toBeFocused();
  await skipLink.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});

test("mobile shell keeps navigation focused on locale and context", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/zh/engineering/validated-content-graph");

  await expect(page.locator("header[data-shell='signal']")).toBeVisible();
  await expect(page.getByRole("button", { name: "打开导航" })).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "返回内容索引" }),
  ).toHaveAttribute("href", "/zh/engineering");
});

test("localized language switcher is reachable by keyboard", async ({
  page,
}) => {
  await page.goto("/zh");
  const switcher = page.getByRole("link", { name: "Switch to English" });

  for (let index = 0; index < 10; index += 1) {
    await page.keyboard.press("Tab");
    if (
      await switcher.evaluate((element) => document.activeElement === element)
    ) {
      break;
    }
  }

  await expect(switcher).toBeFocused();
  await expect(switcher).toHaveAttribute("href", "/en");
});

for (const viewport of [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop navigation", width: 1440, height: 1000 },
]) {
  test(`visible application controls meet the minimum touch target at ${viewport.name}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);

    for (const path of ["/zh", "/design-system"]) {
      await page.goto(path);
      await expectVisibleControlsToMeetTouchTarget(
        page,
        applicationControlSelector,
      );
    }
    await page.goto("/zh/engineering/validated-content-graph");
    await expectVisibleControlsToMeetTouchTarget(page, shellControlSelector);
  });
}
