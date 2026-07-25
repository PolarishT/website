# ADR-011: Locale Routing and Fallbacks

> **Normative language: Chinese.**
>
> [中文主规范](./011-locale-routing-and-fallbacks.md)

**Status:** Accepted

**Date:** 2026-07-25

**Decision owners:** Repository maintainers

## Context

The platform uses `/zh` and `/en` as top-level locales and prerenders public
details through `generateStaticParams()`. In Next.js 16, exporting
`dynamicParams = false` from any route segment causes an ungenerated parameter
to enter no-fallback handling before the page or local `not-found` boundary can
run. The result is still a 404, but it bypasses the current locale's document
language, copy, and recovery link; the production server may also log an
internal `NoFallbackError`.

Landing and locale routes use separate root layouts, so completely unmatched
URLs still require a standalone global 404 document.

## Decision

- `siteLocales` is the only registry of supported locales; the `[locale]`
  layout MUST validate input with `parseSiteLocale()`.
- Locale layouts and content-detail routes MUST NOT block runtime fallback with
  `dynamicParams = false`.
- `generateStaticParams()` continues to prerender only public content; it is a
  build optimization, not an authorization boundary.
- Detail routes MUST query the server-side content repository for a public
  entry. Unknown slugs, draft URLs, and invalid locales MUST call `notFound()`.
- Unmatched paths under a supported locale use a locale catch-all and
  `app/[locale]/not-found.tsx`, retaining the correct `html lang`, localized
  copy, and locale Home recovery link.
- Unsupported locales and completely unmatched URLs use
  `app/global-not-found.tsx`.
- Production verification MUST cover the 404 status, localized DOM, recovery
  link, and absence of `NoFallbackError` in server output.

## Decision Drivers

- A 404 must preserve the visitor's current language and navigation context.
- Prerendering optimization must not perform content authorization or
  publication-state validation.
- Expected missing content must not pollute production error logs.
- Routing behavior must remain consistent between development and production.

## Alternatives

1. **Disable fallback on every dynamic segment:** Gives an explicit build
   boundary but bypasses localized `not-found` and triggers the framework's
   internal fallback exception.
2. **Rewrite every missing path in Proxy:** Can control the target route but
   duplicates content lookup and locale rules, adding request cost and boundary
   drift.
3. **Duplicate static route trees for Chinese and English:** Fixes language on
   the server but duplicates components, metadata, and error states.
4. **Prerender public content and enforce a repository-backed runtime
   allowlist (accepted):** Preserves static public pages while allowing misses
   to reach the correct boundary.

## Consequences

### Positive

- Public details remain statically generated.
- Unknown paths under supported locales receive consistent bilingual recovery.
- Draft and unknown slugs remain rejected by the same public content
  repository.
- Expected 404s no longer log `NoFallbackError`.

### Negative and Costs

- Unknown parameters under a supported locale execute one server route before
  returning 404.
- The locale catch-all and local `not-found` require ongoing production smoke
  coverage.
- Next.js upgrades require rechecking dynamic-parameter and streamed-404
  behavior.

## Verification

- The build manifest reports public details as SSG routes.
- `/en/unknown` and an unknown English detail return 404 and render
  `lang="en"`, the English heading, and an `/en` recovery link.
- Unknown locales use the global 404.
- The production 404 smoke test contains no `NoFallbackError`.
- The sitemap excludes unknown, draft, and runtime-fallback URLs.

## Revisit Triggers

- Next.js provides a new contract that safely rejects unknown parameters while
  retaining the local `not-found` boundary.
- Locale count or route-tree growth requires middleware, subdomains, or
  separate applications.
- The content source can no longer perform a low-cost server-side public
  allowlist lookup.

## Related Decisions

- [ADR-004: Information Architecture](./004-information-architecture.en.md)
- [ADR-005: Content Model](./005-content-model.en.md)
- [Architecture Blueprint](../architecture/blueprint.en.md)
