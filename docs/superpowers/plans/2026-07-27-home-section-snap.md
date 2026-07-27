# Home Section Snap Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove the Home current-work section and gently snap the work-index and selected-content sections near the sticky header.

**Architecture:** Mark exactly two Home sections with one shared snap-target class. Activate `y proximity` snapping on the document only when Home snap targets are present, and override it to `none` for reduced motion.

**Tech Stack:** Next.js, React, TypeScript, CSS, Playwright, Vitest

## Global Constraints

- Remove the complete `当前工作` / `Current work` section and its localized copy.
- Mark only the work-index and selected-content sections as snap targets.
- Preserve free wheel, trackpad, touch, and keyboard scrolling with `proximity` snapping.
- Account for the sticky header through the existing `--header-offset` token.
- Disable snapping for `prefers-reduced-motion: reduce`.

---

### Task 1: Remove Current Work and Add Home Snap Targets

**Files:**
- Modify: `tests/component/locale-home.test.tsx`
- Modify: `tests/e2e/home.spec.ts`
- Modify: `components/home/LocaleHome.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: the Home work-index and selected-content sections plus `--header-offset`.
- Produces: `.home-snap-section`, used by exactly two sections and detected through `html:has(...)`.

- [ ] **Step 1: Write failing component and browser regressions**

In the Chinese Home component test, assert that the current-work heading is absent and that exactly two `.home-snap-section` elements exist. Add this browser test:

```ts
test("Home gently snaps two content sections unless motion is reduced", async ({
  page,
}) => {
  await page.goto("/zh");

  const readSnapState = async () =>
    page.evaluate(() => ({
      documentSnap: getComputedStyle(document.documentElement).scrollSnapType,
      targets: [...document.querySelectorAll<HTMLElement>(".home-snap-section")].map(
        (target) => ({
          align: getComputedStyle(target).scrollSnapAlign,
          marginTop: getComputedStyle(target).scrollMarginTop,
        }),
      ),
    }));

  const regular = await readSnapState();
  expect(regular.documentSnap).toBe("y");
  expect(regular.targets).toHaveLength(2);
  expect(regular.targets.every(({ align }) => align === "start")).toBe(true);
  expect(regular.targets.every(({ marginTop }) => marginTop === "112px")).toBe(
    true,
  );
  await expect(
    page.getByRole("heading", { name: "当前工作" }),
  ).toHaveCount(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  expect((await readSnapState()).documentSnap).toBe("none");
});
```

- [ ] **Step 2: Run focused tests and verify RED**

Run `pnpm test tests/component/locale-home.test.tsx` and `pnpm exec playwright test tests/e2e/home.spec.ts --grep "gently snaps two content sections"`.

Expected: failures because the current-work section still renders and no snap targets or scroll-snap styles exist.

- [ ] **Step 3: Implement the minimal Home snap behavior**

Delete `current`, `currentDescription`, and the complete current-work section from `LocaleHome.tsx`. Add `home-snap-section` to the work-index and selected-content section class names. Add:

```css
html:has(.home-snap-section) {
  scroll-snap-type: y proximity;
}

.home-snap-section {
  scroll-margin-top: var(--header-offset);
  scroll-snap-align: start;
}
```

Inside the existing reduced-motion media query add:

```css
html:has(.home-snap-section) {
  scroll-snap-type: none;
}
```

- [ ] **Step 4: Run focused tests and verify GREEN**

Run the same focused component and Playwright commands. Both must pass.

- [ ] **Step 5: Visually verify scroll behavior**

Open `/zh`, scroll through the Hero, work index, and selected content, and confirm the two targets settle below the sticky header without trapping ordinary scrolling.

- [ ] **Step 6: Run complete verification**

Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm exec playwright test tests/e2e/home.spec.ts tests/e2e/preferences.spec.ts tests/e2e/shell.spec.ts`. All commands must exit with code `0`.
