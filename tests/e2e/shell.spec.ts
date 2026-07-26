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
  await page.goto("/");
  await page.keyboard.press("Tab");

  const skipLink = page.getByRole("link", { name: "跳到主要内容" });
  await expect(skipLink).toBeFocused();
  await skipLink.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});

test("mobile menu supports button, selection, and Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/zh-CN/engineering/validated-content-graph");

  const trigger = page.getByRole("button", { name: "打开导航" });
  await trigger.click();
  const closeTrigger = page.getByRole("button", { name: "关闭导航" });
  await expect(closeTrigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();

  await trigger.click();
  const engineeringLink = page
    .getByRole("navigation", { name: "移动导航" })
    .getByRole("link", {
      name: "工程",
    });
  await expect(engineeringLink).toHaveAttribute("href", "/zh-CN/engineering");
  await engineeringLink.evaluate((element) => {
    element.addEventListener("click", (event) => event.preventDefault());
  });
  await engineeringLink.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(page).toHaveURL("/zh-CN/engineering/validated-content-graph");
});

test("localized language switcher is reachable by keyboard", async ({
  page,
}) => {
  await page.goto("/zh-CN");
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

    for (const path of ["/", "/design-system"]) {
      await page.goto(path);
      await expectVisibleControlsToMeetTouchTarget(
        page,
        applicationControlSelector,
      );
    }
    await page.goto("/zh-CN/engineering/validated-content-graph");
    await expectVisibleControlsToMeetTouchTarget(page, shellControlSelector);
  });
}
