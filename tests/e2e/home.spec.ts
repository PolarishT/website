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
    "/zh-CN",
  );
  await expect(
    page.getByRole("link", { name: "Enter English Site" }),
  ).toHaveAttribute("href", "/en");
});

for (const [path, title, track] of [
  ["/zh-CN", "让判断形成系统。", "探索工程"],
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
      path === "/zh-CN" ? "zh-CN" : "en",
    );
  });
}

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
