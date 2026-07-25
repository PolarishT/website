# Phase 3 Content Platform Design

> **Normative language: Chinese.** If the Chinese and English documents diverge, the Chinese document governs.
>
> [中文主规范](./2026-07-25-content-platform-design.md)

**Status:** Accepted

**Date:** 2026-07-25

## 1. Context and Confirmed Baseline

Phase 2 completed the design system, application shell, responsive behavior, and accessibility baseline. Phase 3 turns [ADR-005: Content Model](../../adr/005-content-model.en.md) into a validated, related, indexable, bilingual, version-controlled content platform with stable public interfaces for the complete Phase 4 experiences.

This design also implements:

- The Phase 3 scope in the [Implementation Roadmap](../../roadmap/implementation-roadmap.en.md).
- The equal Engineering, Research, and Products tracks from [ADR-004: Information Architecture](../../adr/004-information-architecture.en.md).
- [ADR-007: Feature-First Code Organization](../../adr/007-feature-first-code-organization.en.md).
- The build-time validation, SEO, draft isolation, and low-client-JavaScript requirements in the [Architecture Blueprint](../../architecture/blueprint.en.md).
- The dependency, testing, build, and security rules in the [Engineering Handbook](../../engineering/handbook.en.md).

The current technical baseline is Next.js 16, React 19, strict TypeScript, Node.js `24.18.0`, and pnpm `11.17.0`.

## 2. Confirmed Product Rules

The following rules are settled and are not implementation-time options:

1. Every Article, Research item, and Product MUST have complete Chinese and English content in every status.
2. Public URLs use explicit `/zh/...` and `/en/...` language prefixes.
3. Both languages share one stable ASCII kebab-case slug.
4. The shared publication status is `draft | published | archived`; domain lifecycle uses a separate field.
5. Self-relations are forbidden; relation cycles are allowed.
6. Public content that references a draft fails the build; drafts may reference any existing content.
7. Phase 3 uses complete bilingual examples and reserves stable IDs for the real RAG and Sales Agent products without inventing product facts.

## 3. Goals

Phase 3 MUST deliver:

1. Version-controlled bilingual MDX content sources.
2. A Zod-based shared base schema and three domain extensions.
3. Build-time validation for locale pairs, IDs, slugs, dates, tags, relations, and MDX policy.
4. Deterministic public indexes, sorting, draft filtering, and relation resolution.
5. Six minimal bilingual detail routes that prove real build and rendering behavior.
6. Canonical URLs, language alternates, Open Graph data, a sitemap, and JSON-LD.
7. Complete bilingual examples for all three types, invalid fixtures, and reserved RAG/Sales Agent IDs.
8. A Chinese normative authoring guide with an English companion.
9. Unit, integration, component, E2E, and production-build coverage for success and failure paths.

## 4. Explicit Non-Goals

Phase 3 MUST NOT:

- Add an online editor, CMS, database, search service, or remote content source.
- Complete Engineering, Research, or Products listings, filters, or full visual storytelling.
- Integrate the RAG or Sales Agent APIs or invent capabilities, customers, metrics, or demo URLs.
- Add a complete client-side i18n state library.
- Fetch or execute MDX from the network.
- Add a Client Component for content rendering.
- Adopt a complete third-party content framework in place of project-owned schemas, indexes, and relation rules.

## 5. Technical Approach and Dependency Boundary

The selected approach is “directory-based bilingual MDX plus a project-owned Zod content layer”:

- The official Next.js `@next/mdx` integration compiles MDX and renders it as Server Components.
- Zod 4 provides structural validation and static type inference.
- One reviewed frontmatter parser reads YAML frontmatter, and a remark frontmatter plugin lets the Next.js compiler handle that block correctly.
- Project code owns file discovery, locale pairing, global uniqueness, the relation graph, sorting, public filtering, SEO mapping, and error formatting.
- A complete Contentlayer-style framework is not used, so the core content lifecycle does not depend on an additional generator and its Next.js compatibility cycle.

Every added dependency MUST pass the Engineering Handbook admission checks and be locked in `pnpm-lock.yaml`.

## 6. Content Source Layout

```text
content/
  tags.json
  reserved-ids.json
  articles/
    <slug>/
      meta.json
      zh.mdx
      en.mdx
  research/
    <slug>/
      meta.json
      zh.mdx
      en.mdx
  products/
    <slug>/
      meta.json
      zh.mdx
      en.mdx
```

Responsibilities:

- `meta.json` stores the stable ID, shared slug, status, dates, tags, relations, and structured domain data.
- `zh.mdx` and `en.mdx` store localized frontmatter and long-form body content.
- Structured domain items that MUST align across languages live in `meta.json`; their human-readable text uses `{ "zh": "...", "en": "..." }`.
- `tags.json` is the only registry for governed tag IDs and bilingual display labels.
- `reserved-ids.json` only reserves IDs and slugs for future real content. Reserved entries are not content entities and never enter public output.

The directory name MUST equal the `slug` in `meta.json`. The first-level directory determines the content type, so metadata does not repeat it.

## 7. Shared Schema

Shared publication and language types are:

```ts
type PublicationStatus = "draft" | "published" | "archived";
type ContentLocale = "zh" | "en";
type ContentKind = "article" | "research" | "product";
```

Every `meta.json` MUST contain:

| Field | Rule |
| --- | --- |
| `schemaVersion` | Exactly `1` |
| `id` | Globally unique; formatted as `<kind>:<stable-name>` |
| `slug` | Shared by both languages; lowercase ASCII kebab-case |
| `status` | `draft`, `published`, or `archived` |
| `createdAt` | Strict `YYYY-MM-DD` |
| `updatedAt` | Strict `YYYY-MM-DD`; not before `createdAt` |
| `tags` | Unique tag IDs; every item MUST be registered |
| `relatedIds` | Unique stable content IDs |

Every `zh.mdx` and `en.mdx` MUST contain:

```yaml
---
title: Non-empty localized title
description: Non-empty localized summary
seo:
  title: Non-empty search and sharing title
  description: Non-empty search and sharing summary
---
```

The system generates canonical URLs, language alternates, and public URLs; authors MUST NOT enter them manually. Both MDX bodies MUST contain non-empty renderable content.

## 8. Domain Schemas

### 8.1 Article

Article adds:

- `category`: a controlled engineering category.
- `readingMinutes`: a positive integer.
- `technologies`: a unique, non-empty array of technology names.
- `technicalContext`: required `{ zh, en }` text.

Article publication status describes its public lifecycle; it is not a diary or research-stage field.

### 8.2 Research

Research adds:

- `stage: planned | active | paused | completed`.
- `timeline`: date-based nodes with stable local IDs and bilingual titles and summaries.
- `experiments`: stable local IDs, status, dates, and bilingual titles, method summaries, and results.
- Experiment status is `planned | running | succeeded | failed | inconclusive`.
- `references`: stable local IDs, HTTPS URLs, and bilingual titles.
- `conclusions`: non-empty Chinese and English conclusion arrays.

Failed and inconclusive experiments are valid research data and MUST NOT be rejected by the schema.

### 8.3 Product

Product adds:

- `stage: concept | alpha | beta | stable | maintenance | retired`.
- Optional `demoUrl`, which MUST use HTTPS when present.
- `architecture`: required `{ zh, en }` text.
- `versions`: version identifier, release date, and bilingual notes.
- `capabilities`: bilingual capabilities with stable local IDs.
- `limitations`: bilingual limitations with stable local IDs.

A version identifier only needs to be non-empty and unique within one Product. The platform does not require every product to use SemVer.

## 9. Validation and Public Rules

Validation runs in this order:

```text
Discover directories and files
→ parse metadata, frontmatter, and MDX
→ validate individual files with Zod
→ validate bilingual completeness
→ validate global IDs, slugs, tags, and reserved IDs
→ validate relation integrity
→ filter public content and sort deterministically
```

Rules:

- IDs are globally unique across all three content types.
- Slugs are unique within a content type.
- `relatedIds` MUST point to existing entities and MUST NOT point to self.
- Directed relation cycles are allowed.
- `published` and `archived` are public.
- A public entity that references a `draft` fails validation; the relation is not silently removed.
- A `draft` may reference any existing entity.
- Drafts do not enter static params, public indexes, sitemaps, metadata inventories, or JSON-LD.
- Default ordering is descending `updatedAt`, then ascending `id` as the deterministic tie-breaker.

`pnpm content:check` is the sole content-validation entry point. `pnpm build` MUST call the same entry point before compilation, and `pnpm check` MUST include it.

## 10. Code Boundaries and Public Interfaces

Shared capabilities live in `lib/content/` because base schemas, parsing, relations, SEO, and error formatting have three genuine consumers. Domain capabilities live in:

```text
features/engineering/
features/research/
features/products/
```

Each feature owns its domain schema, queries, transforms, and tests, exposing public capability only through its own `index.ts`. Cross-feature relations use shared content IDs and the read-only `lib/content` result; a feature MUST NOT import another feature's internal path.

The route layer consumes:

```ts
getAllContent(locale)
getContentBySlug(kind, slug, locale)
getRelatedContent(id, locale)
getStaticContentParams()
getContentMetadata(kind, slug, locale)
getSitemapEntries()
```

Implementations may narrow return types by domain, but function semantics, public filtering, and error behavior remain consistent. Routes MUST NOT read files, call Zod, or implement their own draft checks.

Loading and validation results are cached within one build. Content modules are server-only and MUST NOT enter the client bundle.

## 11. Routes and Rendering

Phase 3 adds:

```text
/zh/engineering/<slug>
/en/engineering/<slug>
/zh/research/<slug>
/en/research/<slug>
/zh/products/<slug>
/en/products/<slug>
```

Requirements:

- `generateStaticParams()` returns only the Chinese and English combinations for public content.
- Dynamic-param fallback remains enabled. Public content is prerendered through
  `generateStaticParams()`, while unknown paths under a supported locale use
  the build-time URL set and explicit 404 fallback defined by ADR-011.
- Unknown locales, unknown slugs, and draft URLs return 404.
- `@next/mdx` renders the content body as a Server Component.
- Chinese content regions use `lang="zh-CN"`; English regions use `lang="en"`.
- Pages provide only semantic, accessible baseline detail rendering. Complete listings, filters, language switching, and visual storytelling belong to Phase 4.
- The existing `/` home page does not move in this phase. Phase 4 completes the site-wide locale-aware shell.

## 12. Metadata, Sitemap, and Structured Data

The site origin comes from `NEXT_PUBLIC_SITE_URL`:

- Development and tests default to `http://localhost:3000`.
- A Vercel production build fails if the value is missing or not HTTPS.
- A normal local `pnpm build` does not require a private environment variable.

Every public locale version outputs:

- Its own canonical URL.
- Bidirectional `zh-CN` and `en` alternates.
- An `x-default` pointing to the Chinese URL.
- Localized title, description, Open Graph locale, and URL.
- Published and modified information that matches the validated entity dates.

`app/sitemap.ts` consumes only the public content index and emits URLs, `lastModified`, and locale alternates for both languages.

JSON-LD mapping is:

- Article → `TechArticle`
- Research → `ScholarlyArticle`
- Product → `SoftwareApplication`

Structured data may only contain information that genuinely exists on the page and in the validated schema. It MUST NOT infer ratings, prices, user counts, customers, product availability, or any other unrecorded fact. Archived content remains indexable, but the page and structured data MUST express its archived status.

## 13. Error Model and Diagnostics

`ContentValidationError` aggregates all validation issues and sorts them deterministically by file, field, and error code. Each issue contains:

```ts
type ContentIssue = {
  code: ContentIssueCode;
  file: string;
  path: string;
  message: string;
};
```

Error codes cover at least:

- Schema and required-field failures.
- A missing locale file.
- An empty body or invalid frontmatter.
- Duplicate IDs or slugs.
- Unregistered tags.
- Invalid date ordering.
- Missing, self, or non-public relations.
- MDX compilation or policy failures.
- Reserved ID or slug conflicts.
- An invalid production origin.

A query for absent valid content returns `null`, and the route calls `notFound()`. An invalid content repository fails explicitly and MUST NOT masquerade as a normal 404.

## 14. MDX Security Policy

MDX only accepts repository-owned, code-reviewed content. Even with trusted authors, least privilege applies:

- Content cannot declare its own `import` or `export`.
- Only platform-provided MDX components are allowed.
- `script`, `style`, `iframe`, event-handler properties, and `dangerouslySetInnerHTML` are forbidden.
- Citations, references, and `demoUrl` MUST use HTTPS.
- The content build performs no network requests.
- MDX is never compiled from a CMS, API, user input, or another remote source.

The content check and production build MUST consume the same policy so forbidden syntax is not blocked only by a separate command.

## 15. Examples, Fixtures, and Reservations

Valid examples are:

- Article: Building a Validated Content Graph.
- Research: Evaluating Retrieval Quality.
- Product: Bilingual Content Platform Reference.

Examples MUST identify themselves as demonstrations and MUST NOT imply unconfirmed personal history, production metrics, or customer facts.

Reserved entries are:

```text
product:enterprise-rag-assistant
product:sales-agent
```

They exist only in `reserved-ids.json`, have no MDX, are not exposed by content queries, and never enter routes, sitemaps, or structured data. When real material is ready, one change MUST remove the reservation and add the complete bilingual Product.

Invalid fixtures cover at least: missing locale files, missing frontmatter, duplicate IDs, duplicate slugs, bad dates, unregistered tags, missing relations, self-relations, public-to-draft relations, forbidden MDX, reserved ID conflicts, and an invalid production origin.

## 16. Author Workflow

An author only needs to:

```text
Copy a valid example of the same type
→ edit meta.json
→ complete zh.mdx and en.mdx
→ run pnpm content:check
→ run pnpm check
→ commit the three content files
```

The Chinese normative authoring guide and English companion MUST explain:

- Directory and naming rules.
- Shared and domain fields.
- Bilingual completeness.
- Publication status versus domain stage.
- Tag registration.
- Relation and draft rules.
- Allowed and forbidden MDX capabilities.
- Common error codes and fixes.
- Local verification commands.

Authors do not edit generated files, route registries, or application code.

## 17. Testing Strategy

### 17.1 Unit

- Base schemas, all three domain extensions, and controlled enums.
- Dates, slugs, bilingual objects, HTTPS URLs, and local-ID uniqueness.
- Pure metadata, URL, and JSON-LD transforms.

### 17.2 Content Repository Integration

- File discovery, bilingual parsing, global validation, and deterministic ordering.
- Every invalid fixture returns the expected code, file, and field.
- Draft filtering, public-to-draft relation failure, and allowed relation cycles.
- Reserved IDs never appear in public queries.

### 17.3 Component and SEO

- Chinese and English bodies render for all three content types.
- `lang`, heading hierarchy, related links, and archived indicators are accurate.
- Canonical URLs, hreflang, Open Graph, JSON-LD, and the sitemap contain only real public data.

### 17.4 E2E

- All six valid example detail URLs are reachable.
- Draft, unknown locale, and unknown slug URLs return 404.
- Detail pages have no serious or critical axe violations.
- Phone and desktop viewports have no page-level horizontal overflow.

### 17.5 Production

- `pnpm build` compiles every valid MDX file.
- `pnpm check` covers content, lint, format, typecheck, unit/component tests, E2E, build, and production audit.
- Content implementation adds no `"use client"` boundary.

## 18. Completion Criteria

Phase 3 is `Complete` only when:

- Article, Research, and Product each have a complete bilingual valid example.
- Six localized detail routes build statically and render.
- Shared and domain schemas, bilingual completeness, IDs, slugs, tags, dates, and relation rules are automated.
- Every specified failure category has a deterministic error-code test.
- Drafts enter no public output.
- Canonical, alternate, sitemap, Open Graph, and JSON-LD checks pass.
- MDX policy rejects forbidden syntax, and the build reads no remote content.
- Authors can add an entry using only the bilingual guide.
- The content layer remains server-only and adds no client JavaScript.
- `pnpm check` and the production dependency audit pass.
- Chinese and English designs, authoring guides, and Roadmaps remain semantically aligned, and both Roadmaps mark Phase 3 `Complete`.
- All changes are committed on the maintainer-selected `main` branch with a clean worktree.

## 19. References

- [Next.js MDX Guide](https://nextjs.org/docs/app/guides/mdx)
- [Next.js `generateMetadata`](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)
- [Next.js `sitemap`](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap)
- [MDX Security](https://mdxjs.com/docs/getting-started/#security)
- [Zod](https://zod.dev/)
- [Schema.org `TechArticle`](https://schema.org/TechArticle)
- [Schema.org `ScholarlyArticle`](https://schema.org/ScholarlyArticle)
- [Schema.org `SoftwareApplication`](https://schema.org/SoftwareApplication)
