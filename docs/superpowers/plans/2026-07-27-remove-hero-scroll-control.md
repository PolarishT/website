# Remove Hero Scroll Control Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove the Hero bottom-edge scroll control without changing the full-height Hero or its primary work-index action.

**Architecture:** Delete the redundant secondary anchor from `LocaleHome`, remove its localized label and isolated CSS, and convert the existing layout regression into an absence-and-primary-action regression. No replacement component or interaction is introduced.

**Tech Stack:** Next.js, React, TypeScript, CSS, Playwright, Vitest

## Global Constraints

- Do not leave an invisible click target or empty interactive element.
- Preserve the full-height Hero, primary Hero action, Signal Flow animation, and the work-index anchor target.
- Do not change Hero content, navigation, or subsequent sections.

---

### Task 1: Remove the Hero Scroll Control

**Files:**
- Modify: `tests/e2e/home.spec.ts:44-101`
- Modify: `components/home/LocaleHome.tsx:10-55,139-149`
- Modify: `app/globals.css:337-451,767-779`

**Interfaces:**
- Consumes: the existing `ButtonLink` with `href="#home-tracks-title"` and the `.signal-hero` full-height layout.
- Produces: a Hero with one visible work-index action and no `.scroll-cue` element or localized scroll-cue label.

- [ ] **Step 1: Write the failing regression test**

Replace the two scroll-cue tests with:

```ts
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
```

- [ ] **Step 2: Run the regression test and verify RED**

Run: `pnpm exec playwright test tests/e2e/home.spec.ts --grep "with one work-index action"`

Expected: FAIL because the Hero still contains two links to `#home-tracks-title`.

- [ ] **Step 3: Remove the control implementation**

In `LocaleHome.tsx`, delete both `scrollCue` localized strings and delete the complete `.scroll-cue` anchor after the Hero `Container`. In `globals.css`, delete every `.scroll-cue`, `.scroll-cue__corners`, `.scroll-cue__arrow`, and `.scroll-cue__signal` rule plus the `scroll-cue` and `cue-signal-pulse` keyframes.

- [ ] **Step 4: Run the focused regression and verify GREEN**

Run: `pnpm exec playwright test tests/e2e/home.spec.ts --grep "with one work-index action"`

Expected: PASS with `1 passed`.

- [ ] **Step 5: Run complete verification**

Run: `pnpm lint`

Expected: exit code `0`.

Run: `pnpm typecheck`

Expected: exit code `0`.

Run: `pnpm test`

Expected: all Vitest suites pass.

Run: `pnpm exec playwright test tests/e2e/home.spec.ts tests/e2e/preferences.spec.ts tests/e2e/shell.spec.ts`

Expected: all related Playwright tests pass.
