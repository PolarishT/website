import { expect, test, type Page } from "@playwright/test";

const applicationControlSelector =
  "body > a[href], header a[href], header button, main a[href], main button, footer a[href], footer button";

async function expectVisibleApplicationControlsToMeetTouchTarget(page: Page) {
  const controls = page.locator(applicationControlSelector);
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
  await page.goto("/");

  const trigger = page.getByRole("button", { name: "打开导航" });
  await trigger.click();
  const closeTrigger = page.getByRole("button", { name: "关闭导航" });
  await expect(closeTrigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();

  await trigger.click();
  await page
    .getByRole("navigation", { name: "移动导航" })
    .getByRole("link", {
      name: "工程",
    })
    .click();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(page).toHaveURL(/#engineering$/);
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
      await expectVisibleApplicationControlsToMeetTouchTarget(page);
    }
  });
}
