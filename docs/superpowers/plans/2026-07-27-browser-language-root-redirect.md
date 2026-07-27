# Browser-language root redirect implementation plan

**Goal:** Replace the visual root landing page with a server-side redirect to the localized home that best matches `Accept-Language`.

**Architecture:** Keep language negotiation in a small pure helper under `lib/i18n`, then let the root App Router page read request headers and call Next.js `redirect`. Localized routes remain unchanged; unsupported or unusable language headers fall back to English.

**Tech stack:** Next.js 16 App Router, TypeScript, Vitest, Playwright.

---

### Task 1: Parse `Accept-Language`

**Files:**
- Create: `tests/unit/accept-language.test.ts`
- Create: `lib/i18n/accept-language.ts`
- Modify: `lib/i18n/index.ts`

1. Add table-driven tests for missing headers, Chinese and English region tags, quality ordering, tie ordering, `q=0`, malformed quality values, wildcards, and unsupported languages.
2. Run `pnpm test tests/unit/accept-language.test.ts` and confirm the new contract fails because the helper is absent.
3. Implement the smallest parser that normalizes ranges, sorts valid entries by quality and source order, excludes zero/malformed/wildcard entries, and returns `zh`, `en`, or the English fallback.
4. Re-run the focused unit test and confirm it passes.

### Task 2: Redirect `/` before rendering

**Files:**
- Modify: `tests/e2e/home.spec.ts`
- Modify: `app/(landing)/page.tsx`
- Delete: `components/landing/LandingPage.tsx`
- Modify: `app/globals.css`

1. Replace the root landing-page expectation with redirect cases for Chinese, English, quality ordering, and unsupported-language fallback. Update the accessibility loop to open a localized route directly.
2. Run the focused Playwright root redirect test and confirm it fails because `/` still renders the old landing page.
3. Read `Accept-Language` with `headers()` in the root server page, select a locale with the new helper, and call `redirect(localeHome(locale))`.
4. Remove the now-unused landing component and landing-only CSS selectors without changing shared hero styles.
5. Re-run `pnpm test:e2e --grep "root redirects"` and confirm all redirect cases pass.

### Task 3: Verify the complete change

**Files:**
- Verify all changed files above together with the existing home snap work.

1. Run `pnpm lint`.
2. Run `pnpm typecheck`.
3. Run `pnpm test`.
4. Run `pnpm test:e2e`.
5. Open `/` in the local browser and confirm it resolves directly to a localized home with no intermediate landing UI.
