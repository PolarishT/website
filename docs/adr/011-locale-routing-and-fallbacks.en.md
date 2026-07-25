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

Even with dynamic-parameter fallback enabled, Next.js 16 initially returns an
`html#__next_error__` document for `notFound()` thrown from a dynamic App
Route, relying on Flight scripts to restore the local boundary. The hydrated
page is correct, but the raw response and browsers without JavaScript lack a
complete document language, heading, and recovery link. A local `not-found`
therefore cannot own the public HTTP 404 contract by itself.

Landing and locale routes use separate root layouts, so completely unmatched
URLs still require a standalone global 404 document.

## Decision

- `siteLocales` is the only registry of supported locales; the `[locale]`
  layout MUST validate input with `parseSiteLocale()`.
- After complete content validation succeeds, Next configuration derives a
  public-detail URL set from validated metadata and exposes it to Proxy as a
  build constant. Proxy MUST NOT read content files or query the repository at
  request time.
- Proxy allows Landing, the design system, locale Home, all three listing
  entries, and public details in the generated set to continue into App Router.
- Paths under a supported locale that are outside the allowlist MUST be
  rewritten with status 404 to `/locale-fallback/<locale>`. That internal page
  is a normal static page and MUST provide the correct `html lang`,
  localized copy, and locale Home recovery without JavaScript.
- Unsupported locale prefixes MUST be rewritten with status 404 to the static
  `/global-fallback` page before filesystem route matching;
  `app/global-not-found.tsx` remains framework-level defense in depth.
- Fallback rewrites MUST carry a private token generated at build time and
  stable across every instance of that build. Proxy passes a request through
  with status 404 only when the token matches and the path is one of the three
  exact internal fallbacks; an external request MUST NOT bypass classification
  by spoofing a fixed marker.
- Rewrite targets MUST use a server-configured HTTP loopback origin validated
  as `127.0.0.1`; the client-controlled `Host` MUST NOT participate. When not
  configured explicitly, only a loopback default derived from server-side port
  information is allowed.
- Internal fallback URLs MUST NOT become public entries; direct requests are
  treated as globally unknown paths.
- Locale layouts and content-detail routes MUST NOT block runtime fallback with
  `dynamicParams = false`.
- `generateStaticParams()` continues to prerender only public content; it is a
  build optimization, not an authorization boundary.
- Detail routes MUST query the server-side content repository for a public
  entry. Unknown slugs, draft URLs, and invalid locales MUST call `notFound()`.
- `app/[locale]/not-found.tsx` and repository checks in detail routes remain
  defense in depth, while explicit Proxy status rewrites own the primary public
  HTTP 404 path.
- Production verification MUST cover the 404 status, localized DOM, recovery
  link, and absence of `NoFallbackError` in server output. The production
  server MUST be bound explicitly to `127.0.0.1` to cover a non-`localhost`
  host.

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
2. **Run repository queries in Proxy:** Can control the target route but
   repeats file reads, schema validation, and publication-state rules at
   request time, adding latency and boundary drift.
3. **Duplicate static route trees for Chinese and English:** Fixes language on
   the server but duplicates components, metadata, and error states.
4. **Derive a public URL set at build time and explicitly rewrite 404s
   (accepted):** Preserves static public pages, reduces runtime work to set
   membership, and gives misses complete server HTML.

## Consequences

### Positive

- Public details remain statically generated.
- Unknown paths under supported locales receive consistent bilingual recovery.
- Draft and unknown slugs remain rejected by the same public content
  repository.
- Expected 404s no longer log `NoFallbackError`.
- Complete 404 semantics and recovery remain available without JavaScript.

### Negative and Costs

- Non-static page requests pass through one lightweight path-set lookup.
- Next configuration reads validated metadata during startup and build to
  generate the public URL set.
- Internal locale/global fallbacks, Proxy classification, and local
  `not-found` require ongoing production smoke coverage.
- Next.js upgrades require rechecking dynamic-parameter and streamed-404
  behavior.

## Verification

- The build manifest reports public details as SSG routes.
- With JavaScript disabled, `/en/unknown` and an unknown English detail return
  404 and render `lang="en"`, the English heading, and an `/en` recovery link.
- `/fr`, `/fr/unknown`, and `/fr/...` paths shaped like known details all use
  the global 404.
- Direct requests to `/locale-fallback/...` or `/global-fallback` do not expose
  internal pages and instead use the global 404.
- A spoofed internal marker or malicious `Host` does not change localized 404
  classification or initiate an external proxy request.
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
