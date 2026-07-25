import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("design-system page exposes all sections without blocking axe findings", async ({
  page,
}) => {
  await page.goto("/design-system");

  await expect(
    page.getByRole("heading", { level: 1, name: "设计系统检查页" }),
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
