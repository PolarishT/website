# Phase 4 Platform Experiences Design

> **Normative language: Chinese.** If the Chinese and English documents diverge, the Chinese document governs.
>
> [中文主规范](./2026-07-25-platform-experiences-design.md)

**Status:** Accepted

**Date:** 2026-07-25

## 1. Context and Confirmed Baseline

Phase 3 completed the version-controlled bilingual content platform, build-time validation, public content indexes, detail routes, and SEO foundation. Phase 4 builds the Landing, Home, Engineering, Research, Products, and detail experiences on that foundation, evolving the site from a proof of content capability into a navigable, understandable, and shareable platform.

This design also implements:

- The Phase 4 scope in the [Implementation Roadmap](../../roadmap/implementation-roadmap.en.md).
- The Landing, Home, and three equal tracks in [ADR-004: Information Architecture](../../adr/004-information-architecture.en.md).
- The bilingual, publication-state, and domain-data constraints in [ADR-005: Content Model](../../adr/005-content-model.en.md).
- [ADR-007: Feature-First Code Organization](../../adr/007-feature-first-code-organization.en.md).
- [ADR-008: Design Token First](../../adr/008-design-token-first.en.md) and [ADR-010: Layout System](../../adr/010-layout-system.en.md).
- The server-first, static-generation, SEO, Analytics, and low-client-JavaScript requirements in the [Architecture Blueprint](../../architecture/blueprint.en.md).
- The testing, accessibility, performance, and delivery rules in the [Engineering Handbook](../../engineering/handbook.en.md).

The current public corpus contains only three real entries, one in each track, plus one complete draft. Phase 4 MUST handle this sparse state gracefully and MUST NOT duplicate content, invent counts, or add placeholder projects.

## 2. Confirmed Product and Visual Rules

The following rules are settled and are not implementation-time options:

1. `/` is an independent bilingual Landing; `/zh` and `/en` are complete Home pages.
2. Landing uses Chinese-primary storytelling with English support, explicitly offering “进入中文站 / Enter English Site” without automatic redirection.
3. All site content and navigation use explicit locale prefixes.
4. Language switching preserves the current path and slug when possible; if the target locale page is unavailable, it falls back to the target locale Home.
5. Only current real content is shown. Listings, timelines, and selected-content areas MUST NOT be filled with placeholders.
6. Static Product content always remains complete. An actionable Demo CTA appears only when a real, validated `demoUrl` exists.
7. Listing filters use shareable query parameters, render on the server, and do not maintain extra client-side filter state.
8. The visual direction is **Warm Light First**: a warm, bright foundation, clear structure, restrained decoration, and capsule-shaped actions.
9. Brand expression is approximately 70% professional and 30% lively. Chinese is the primary interface language, with English as a complete companion interface.
10. Page architecture uses “route-first plus shared experience components”: stable capabilities are shared while the three tracks retain distinct narratives.

## 3. Goals

Phase 4 MUST deliver:

1. An independent Landing and complete bilingual Home pages.
2. A locale-aware application shell, navigation, and language switching.
3. An Engineering listing and complete Article detail experience.
4. A Research listing, sparse-friendly timeline, and complete Research detail experience.
5. A Products listing, complete Product detail experience, and controlled Demo state.
6. Shareable server-side filters, tags, related content, empty states, no-results states, error states, and 404s.
7. Complete page coverage for canonical URLs, `hreflang`, Open Graph data, structured data, and the sitemap.
8. Necessary and restrained Analytics events.
9. Phone and desktop responsive acceptance, keyboard paths, axe, reduced motion, overflow, and Core Web Vitals verification.
10. Unit, integration, component, E2E, and production-build verification for critical journeys and failure boundaries.

## 4. Explicit Non-Goals

Phase 4 MUST NOT:

- Implement a product backend, RAG/Sales Agent adapters, or external API integrations.
- Embed complete external products by default.
- Add accounts, identity, authorization, or user-profiling systems.
- Add a CMS, database, remote content source, or content editor.
- Add full-text site search.
- Detect browser language and force a redirect.
- Invent projects, research, customers, metrics, versions, Demo URLs, or product capabilities.
- Add a complete client-side i18n state library.
- Add large animation, icon, or UI dependencies for decoration.
- Promise continuous third-party Demo availability or implement Demo health monitoring.

## 5. Information Architecture and Routes

The public route tree is:

```text
/
├── /zh
│   ├── /engineering
│   │   └── /[slug]
│   ├── /research
│   │   └── /[slug]
│   └── /products
│       └── /[slug]
└── /en
    ├── /engineering
    │   └── /[slug]
    ├── /research
    │   └── /[slug]
    └── /products
        └── /[slug]
```

Required behavior:

- `/` only provides brand positioning and locale entry; it does not duplicate the complete Home.
- `/zh` and `/en` provide complete localized Home pages.
- Each track has its own listing and detail routes.
- Primary site navigation no longer depends on Home-page hashes.
- Unknown locales, unknown slugs, and draft URLs return a proper 404.
- 404, error, and empty states preserve the current language and provide a path to the corresponding Home or listing.
- Every important detail is reachable from Landing within three interactions: `Landing → Home → Track/List → Detail`.

## 6. Landing and Home Experience

### 6.1 Landing

Landing is the platform foyer, not a content directory:

- It uses the Warm Light First language: warm white surfaces, restrained warm accents, a clear grid, and capsule-shaped entries.
- Chinese carries the primary headline and brand narrative; English provides supporting context.
- The first view exposes two semantically clear entries: `进入中文站` and `Enter English Site`.
- It does not read or persist language preferences and does not redirect implicitly.
- Lightweight, non-critical decorative motion is allowed; core information and actions MUST NOT depend on animation.
- Translation and non-essential transitions are removed under `prefers-reduced-motion: reduce`.

### 6.2 Locale Home

`/zh` and `/en` use this hierarchy:

1. **Identity**: one clear expression of identity and mission.
2. **Current Work**: only current real work.
3. **Selected Tracks**: the equal Engineering, Research, and Products tracks.
4. **Selected Content**: representative entries selected deterministically from public content.
5. **Explore**: secondary paths into complete listings and the content model.

Sparse-content rules:

- Layout MUST NOT assume a fixed card count.
- When only one entry exists, it becomes a focused narrative rather than being copied or padded with placeholders.
- When a track has no public content, show its purpose, current boundary, and a valid recovery path.
- Landing and Home share tokens, typography, and action language; Landing is a foyer, while Home is a complete content workspace.

## 7. The Three Content Tracks

### 7.1 Engineering

The Engineering listing highlights the problem, technical context, updated date, category, technologies, and tags. Article details primarily follow “context → approach → trade-offs → result” while preserving the semantic order of author-provided MDX.

Related content first matches by shared-tag count, then by same domain, descending `updatedAt`, and stable ID. When the corpus is small, fewer related entries are preferable to repeating the current item or exposing a draft.

### 7.2 Research

The Research listing expresses both a reading list and timeline semantics. The timeline is generated only from real timeline data; sparse content does not render a meaningless long axis or empty nodes.

Research details emphasize the research question, stage, method, experiments, evidence, timeline, and conclusions. Missing time data is not inferred. Failed and inconclusive experiments remain visible with accurate semantics.

### 7.3 Products

The Products listing highlights product stage, capability summary, limitations, and Demo state. Product details completely present positioning, architecture, versions, capabilities, limitations, and related content.

Demo rules:

- An actionable CTA appears only for an HTTPS `demoUrl` accepted by the schema.
- Without `demoUrl`, the page shows an explicit “暂不提供在线演示 / Demo unavailable” state and capability boundary.
- Disabled links, `#` links, and guessed destinations are not rendered.
- External Demos opened in a new context use safe `rel` attributes.
- External Demo unavailability MUST NOT break static Product content or site navigation.

## 8. Filters, Related Content, and States

### 8.1 Server-Side Filters

Phase 4 supports the smallest filter set backed by real domain data:

- Every listing: `?tag=<tag-id>`
- Research may also use `?stage=<research-stage>`
- Products may also use `?stage=<product-stage>`

Rules:

- Filters are parsed and rendered on the server, so direct visits, refreshes, and shared links produce the same result.
- Multiple parameters use intersection semantics.
- Unknown parameters and values are safely ignored and MUST NOT become errors or open dynamic-query capabilities.
- Known, valid parameters with no matches render a No results state and a Clear filters action.
- Filter UI uses ordinary links or form navigation and does not maintain an extra client-side filter store.
- Query-parameter ordering does not affect results or canonical URLs.

### 8.2 Related Content

Related content comes only from the public index:

- Exclude the current entity and all drafts.
- Prefer shared tags, then domain affinity and update time.
- Sort deterministically so output does not drift between builds.
- Never mix content from another locale when the target locale is unavailable.
- When nothing is related, omit the section or show a concise explanation; do not render an empty carousel.

### 8.3 State Semantics

- **Empty**: the track currently has no public content.
- **No results**: the track has content, but valid filters have no matches.
- **Unavailable**: for example, a Product currently has no available Demo.
- **Error**: page or data processing encountered a recoverable failure.
- **Not Found**: the locale, path, or public entity does not exist.

These states may share layout primitives but MUST have distinct titles, descriptions, and recovery actions. Color MUST NOT be their only signal.

## 9. Language Switching and Localization

The LanguageSwitcher is part of the locale-aware application shell:

- Equivalent routes and shared slugs are preserved between `/zh/...` and `/en/...`.
- When the target detail exists, switch to the same content; otherwise, fall back to the target locale Home.
- Listing switches preserve valid filters that the target domain can interpret.
- Landing uses two entry actions and does not show a current-language switch state.
- Page `<html lang>`, content-region language, metadata, and structured data match the active locale.
- Chinese and English UI copy comes from a type-safe site dictionary, not strings assembled from URLs or content files.
- Chinese is normative, but both interfaces are functionally complete. English MUST NOT degrade into scattered labels on a Chinese page.

## 10. Component and Code Boundaries

Implementation uses three layers of one-way composition:

```text
Shared experience primitives
  └─ Domain presenters
       └─ Route composition
```

### 10.1 Shared Experience Primitives

Shared capabilities include:

- Locale-aware Header, MobileMenu, Footer, and LanguageSwitcher.
- ContentCard, Tag, StatusPill, and FilterBar.
- Empty, NoResults, Unavailable, Error, and NotFound states.
- RelatedContent.
- Builders for page metadata, canonical URLs, alternates, social metadata, and structured data.

Shared components extract stable behavior with multiple existing consumers. They do not form a universal page generator.

### 10.2 Domain Presenters

Domain components remain inside the existing feature boundaries:

```text
features/engineering/
features/research/
features/products/
```

They respectively own:

- Engineering problem and technical-decision presentation.
- Research stage, experiment, evidence, and timeline presentation.
- Product version, capability, limitation, and Demo-state presentation.

Domain components expose public interfaces through their own `index.ts` and do not import internal paths from another feature.

### 10.3 Route Composition

Routes:

- Validate locale and query parameters.
- Call the content platform's public interfaces.
- Select the appropriate domain presenter.
- Compose page structure and metadata.
- Map missing public resources to 404.

Routes MUST NOT read content files, invoke Zod, or implement draft filtering themselves. Server Components are the default; only components that genuinely require browser state, such as MobileMenu and error boundaries, use `"use client"`.

## 11. Data Flow and Failure Handling

Normal listing data flow:

```text
locale + searchParams
→ validate allowed parameters
→ query the public content index
→ filter and sort deterministically
→ domain presenter
→ server-rendered HTML
```

Detail data flow:

```text
locale + kind + slug
→ query public content
→ call notFound() when absent
→ resolve related content
→ build metadata / JSON-LD
→ server-render the detail
```

Failure rules:

- Build-time content parsing failures continue to block through `pnpm content:check` with file- and field-level errors.
- Unsupported locales, slugs, and draft URLs return 404 instead of silently showing another language or entry.
- Invalid filter parameters preserve a usable base page; valid parameters with no matches enter No results.
- Page error boundaries hide stacks and raw exceptions while preserving locale navigation, retry, and return paths.
- Analytics loading or delivery failures MUST NOT affect content, navigation, filtering, or Demo links.
- External Demos are validated only for format and protocol. Runtime unavailability belongs to the external boundary and is not converted into a site-content error.

## 12. SEO, Sharing, and Analytics

### 12.1 SEO and Sharing

- Landing, both Home pages, and all localized listing/detail paths enter the sitemap; drafts are always excluded.
- Every page generates localized title, description, canonical URL, and `hreflang`.
- `hreflang` includes at least `zh-CN`, `en`, and `x-default` where appropriate.
- Filtered results canonicalize to the base listing without query parameters to avoid duplicate indexing.
- Detail pages generate domain-appropriate Open Graph and Twitter/social metadata.
- JSON-LD expresses only real, verifiable information in the current content source.
- 404s, error pages, the design-system page, and internal pages that should not be indexed receive appropriate robots behavior.

### 12.2 Analytics

The site keeps the existing Vercel Analytics integration and adds no account linkage, user profiling, or sensitive-data collection. Allowed key events are:

- Landing locale entry selection.
- Home track entry.
- Listing filter use.
- A real, valid Product Demo CTA.

Event properties contain only stable, non-sensitive locale, domain, filter ID, or content ID values. Free text, complete URL query contents, MDX bodies, and exception stacks MUST NOT be sent.

## 13. Visual System, Responsiveness, and Accessibility

The visual system continues the Phase 2 tokens with Warm Light First:

- Warm-white backgrounds, dark body copy, and restrained warm accents.
- Structure and typography carry primary hierarchy; decoration does not overpower content.
- Capsule-shaped buttons and statuses are reserved for clear actions and short states; not every container becomes a capsule.
- Sparse content does not force symmetry or create empty cards.

Responsive and accessibility requirements:

- No unexpected page-level horizontal overflow from 320px through large screens.
- Long headings, tags, code, URLs, and MDX tables wrap safely or scroll inside a local container.
- Touch targets are at least `44 × 44px`.
- Preserve the SkipLink, semantic landmarks, correct heading hierarchy, and visible focus.
- The sticky Header does not obscure anchors or focused elements.
- Navigation, language switching, filtering, Demo, and recovery actions are fully keyboard operable.
- Status, stage, and selected-filter state do not rely on color alone.
- Reduced-motion removes non-essential translation, parallax, and continuous animation.
- DOM, visual, and keyboard order remain consistent.

## 14. Performance and Client Boundaries

- Listings and details prefer static generation; query-parameter filtering remains server-rendered.
- Content query and validation results are cached appropriately within a build or request.
- Content parsing remains server-only and does not enter the client bundle.
- Filtering, language switching, and related content do not add a client state library.
- No large animation, charting, or general-purpose UI library is added.
- Images have explicit dimensions and responsive strategies; only genuinely critical first-view resources are preloaded.
- Core Web Vitals are checked on representative Landing, locale Home, all three listing types, and all three detail types.
- Performance optimization MUST NOT sacrifice semantic HTML, complete content, or reduced-motion behavior.

## 15. Testing and Visual Verification

### 15.1 Unit, Integration, and Component

Cover:

- Locale, route, and language-switch target resolution.
- Filter allowlists, intersection semantics, invalid values, and deterministic sorting.
- Related-content draft exclusion, self-exclusion, tag priority, and stable ordering.
- Available and unavailable Demo CTA states.
- Metadata, canonical, `hreflang`, social metadata, and JSON-LD mapping.
- Distinct semantics for Empty, No results, Unavailable, Error, and Not Found.
- Consistent navigation across Header, MobileMenu, Footer, and LanguageSwitcher.

Tests focus on public behavior and accessible semantics rather than class names or internal component trees.

### 15.2 Playwright and axe

At minimum, verify:

- `Landing → /zh Home → every track → detail`.
- `Landing → /en Home → every track → detail`.
- Detail language switching and Home fallback when the target is unavailable.
- Tag and stage filters support direct visits, refresh, sharing, and clearing.
- Available and unavailable Product Demo states.
- 404, empty, no-results, and error recovery paths.
- No unexpected horizontal overflow on key pages at 390px, 768px, and 1440px.
- Keyboard access to SkipLink, navigation, language switching, filters, details, and Demo.
- No serious or critical axe violations on key pages.
- No non-essential translation under reduced motion.

Store phone and desktop screenshots for Landing, Home, all three listings, and representative details for human review. Do not use fragile full-page pixel diffs as the only gate.

### 15.3 Production and Performance

- `pnpm content:check`, lint, format, typecheck, Vitest, Playwright, production build, and audit all pass.
- Build output contains only public locale pages; drafts do not enter static paths, the sitemap, or metadata.
- Inspect representative client bundles to confirm content and filtering were not accidentally client-rendered.
- Record a Core Web Vitals/Lighthouse baseline for Landing and at least one content detail.
- At acceptance completion, confirm no development servers remain and the worktree is clean.

## 16. Implementation Slices and Exit Criteria

Recommended independently verifiable slices:

1. Locale routes, dictionaries, navigation, and language switching.
2. Landing and both locale Home pages.
3. Shared listing, filtering, state, and related-content capabilities.
4. Engineering listing and enhanced Article details.
5. Research listing, timeline, and enhanced Research details.
6. Products listing, Product details, and Demo states.
7. SEO, Analytics, responsive behavior, accessibility, visual evidence, and performance closure.

Phase 4 may be marked `Complete` only when all of the following are true:

- `/`, `/zh`, `/en`, and every track listing/detail behave as specified.
- Important content is reachable from Landing within three interactions.
- Current real content is complete and accurate in sparse layouts, without placeholders or invented facts.
- Language switching, server-side filters, related content, and all five states behave deterministically and are testable.
- Static Product content remains complete without a real Demo; when a real Demo exists, its entry is safe and valid.
- Canonical URLs, `hreflang`, social metadata, JSON-LD, and the sitemap are correct, with drafts continuously isolated.
- Keyboard, axe, and reduced-motion acceptance passes without unexpected horizontal overflow from 320px upward.
- The Core Web Vitals baseline shows no obvious regression and client JavaScript remains minimally necessary.
- Unit/component, integration, E2E, lint, format, typecheck, build, and audit all pass.
- Phone and desktop screenshots have been recorded and reviewed.
- The Chinese and English specifications and Roadmap status are updated in the same commit, with Chinese remaining normative.
- All changes are committed on the maintainer-designated `main` branch and the worktree is clean.
