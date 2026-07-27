# Browser-Language Root Redirect Design

## Goal

Replace the bilingual root landing page with an immediate server-side redirect to the best supported locale.

## Routing

- Read the request `Accept-Language` header on `/` before rendering UI.
- Parse language ranges by descending quality weight while preserving header order for ties.
- Redirect the first supported `zh` or `zh-*` range to `/zh`.
- Redirect the first supported `en` or `en-*` range to `/en`.
- Default to `/en` when the header is absent, malformed, wildcard-only, or contains no supported language.
- Keep `/zh`, `/en`, and the existing language switcher behavior unchanged.

## Cleanup

- Remove the root `LandingPage` component because it becomes unreachable.
- Remove CSS used only by that landing page.
- Replace the existing root-entry browser regression with redirect cases for Chinese, English, weighted mixed, and unsupported language headers.
- Keep localized page metadata and sitemap behavior unchanged.

## Verification

- Unit-test language-range ordering, region variants, zero-quality exclusions, malformed quality values, and the English fallback.
- Confirm `/` redirects before rendering any locale-choice controls.
- Confirm direct `/zh` and `/en` navigation still renders the correct locale.
- Run lint, type checking, unit tests, and the related Playwright suite.
