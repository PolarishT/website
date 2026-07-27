# Balance Hero Content Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move the two Hero columns slightly upward on tablet and desktop while preserving the full-screen Hero and current mobile layout.

**Architecture:** Give both Hero columns one shared layout class and apply a responsive CSS transform only from 768px upward. A Playwright regression reads the rendered transform at mobile and desktop widths so the offset and column alignment remain observable behavior.

**Tech Stack:** Next.js, React, TypeScript, CSS, Playwright, Vitest

## Global Constraints

- Preserve the current `calc(100svh - 5rem)` Hero layout height.
- Use an upward offset between 32px and 48px on tablet and desktop.
- Keep the current mobile position with no vertical transform.
- Do not change copy, typography, Signal Flow dimensions, navigation, or the work-index action.

---

### Task 1: Raise the Hero Composition

**Files:**
- Modify: `tests/e2e/home.spec.ts:44-72`
- Modify: `components/home/LocaleHome.tsx:107,121`
- Modify: `app/globals.css:333-335,780-793`

**Interfaces:**
- Consumes: `.signal-hero__layout`, the left Hero content column, and `.signal-visual`.
- Produces: `.signal-hero__column`, shared by exactly two aligned Hero columns.

- [ ] **Step 1: Write the failing responsive-layout test**

Add this test after the existing full-viewport Hero test:

```ts
test("Hero composition shifts upward only beyond mobile", async ({ page }) => {
  const readLayout = async () =>
    page.locator(".signal-hero").evaluate((hero) => {
      const columns = [...hero.querySelectorAll<HTMLElement>(".signal-hero__column")];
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
```

- [ ] **Step 2: Run the test and verify RED**

Run: `pnpm exec playwright test tests/e2e/home.spec.ts --grep "shifts upward only beyond mobile"`

Expected: FAIL because no elements have the `.signal-hero__column` class.

- [ ] **Step 3: Implement the shared responsive offset**

Add `signal-hero__column` to both Hero column class names in `LocaleHome.tsx`. Add:

```css
.signal-hero__column {
  transform: none;
}

@media (min-width: 768px) {
  .signal-hero__column {
    transform: translateY(clamp(-3rem, -4vh, -2rem));
  }
}
```

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `pnpm exec playwright test tests/e2e/home.spec.ts --grep "shifts upward only beyond mobile"`

Expected: PASS with `1 passed`.

- [ ] **Step 5: Visually inspect mobile and desktop Hero layouts**

Open `/zh` at mobile and desktop widths. Confirm the desktop composition is visibly higher, both columns remain aligned, the mobile position is unchanged, and the Hero still reaches the viewport boundary.

- [ ] **Step 6: Run complete verification**

Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm exec playwright test tests/e2e/home.spec.ts tests/e2e/preferences.spec.ts tests/e2e/shell.spec.ts`. All commands must exit with code `0`.
