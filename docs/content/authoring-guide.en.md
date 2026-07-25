# Content Authoring Guide

> **Normative language: Chinese.** The Chinese guide governs these authoring rules. This English companion MUST remain semantically equivalent; if ambiguity exists, the Chinese guide prevails.
>
> [中文主规范](./authoring-guide.md)

## 1. Normative Scope and Bilingual Requirement

This guide applies to repository-owned Article, Research, and Product content. Every entity MUST have complete `meta.json`, `zh.mdx`, and `en.mdx` files. Chinese and English bodies may read naturally, but the same `meta.json` MUST provide their structured facts. The platform generates canonical URLs, language alternates, public URLs, the sitemap, and JSON-LD; authors MUST NOT enter them manually.

## 2. Directories and Naming

The directory structure is fixed:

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

The first-level directory determines the content type: `articles` maps to `article` and the public route `engineering`, `research` maps to `research`, and `products` maps to `product`. `<slug>` MUST exactly match `slug` in `meta.json` and use lowercase ASCII kebab-case. A stable `id` uses `<kind>:<stable-name>`, where `<kind>` is one of `article | research | product`. Do not edit generated files, route registries, or application code.

## 3. Complete Fields

### 3.1 Shared Fields

| Location | Field | Rule |
| --- | --- | --- |
| `meta.json` | `schemaVersion` | Required; exactly `1` |
| `meta.json` | `id` | Required; formatted as `<kind>:<stable-name>` and globally unique across all three content types |
| `meta.json` | `slug` | Required; lowercase ASCII kebab-case, equal to the directory name, and unique within one content type |
| `meta.json` | `status` | Required; `draft | published | archived` |
| `meta.json` | `createdAt` | Required; strict `YYYY-MM-DD` |
| `meta.json` | `updatedAt` | Required; strict `YYYY-MM-DD` and not before `createdAt` |
| `meta.json` | `tags` | Required; unique tag ID array whose items are registered in `tags.json`; an empty array is allowed |
| `meta.json` | `relatedIds` | Required; unique stable ID array; an empty array is allowed |
| `zh.mdx` / `en.mdx` | `title` | Required frontmatter; non-empty localized title |
| `zh.mdx` / `en.mdx` | `description` | Required frontmatter; non-empty localized summary |
| `zh.mdx` / `en.mdx` | `seo.title` | Required frontmatter; non-empty search and sharing title |
| `zh.mdx` / `en.mdx` | `seo.description` | Required frontmatter; non-empty search and sharing summary |
| `zh.mdx` / `en.mdx` | Body | Non-empty renderable body after frontmatter |

Fields containing bilingual structured copy use a strict `{ "zh": "...", "en": "..." }` object, with neither locale missing and no additional keys.

### 3.2 Article Fields

| Field | Rule |
| --- | --- |
| `category` | Required; `architecture | reliability | developer-tooling | ai-systems | frontend | platform` |
| `readingMinutes` | Required; positive integer |
| `technologies` | Required; at least one non-empty technology name, with no duplicates |
| `technicalContext` | Required; `{ "zh": "...", "en": "..." }` |

### 3.3 Research Fields

| Field | Rule |
| --- | --- |
| `stage` | Required; `planned | active | paused | completed` |
| `timeline` | Required; at least one item, with unique `timeline[].id` values within the entry |
| `timeline[].id` | Required; lowercase ASCII kebab-case local ID |
| `timeline[].date` | Required; strict `YYYY-MM-DD` |
| `timeline[].title` | Required; `{ "zh": "...", "en": "..." }` |
| `timeline[].summary` | Required; `{ "zh": "...", "en": "..." }` |
| `experiments` | Required; at least one item, with unique `experiments[].id` values within the entry |
| `experiments[].id` | Required; lowercase ASCII kebab-case local ID |
| `experiments[].status` | Required; `planned | running | succeeded | failed | inconclusive` |
| `experiments[].startedAt` | Required; strict `YYYY-MM-DD` |
| `experiments[].endedAt` | Optional; strict `YYYY-MM-DD` and not before `experiments[].startedAt` |
| `experiments[].title` | Required; `{ "zh": "...", "en": "..." }` |
| `experiments[].method` | Required; `{ "zh": "...", "en": "..." }` |
| `experiments[].result` | Required; `{ "zh": "...", "en": "..." }` |
| `references` | Required; at least one item, with unique `references[].id` values within the entry |
| `references[].id` | Required; lowercase ASCII kebab-case local ID |
| `references[].url` | Required; HTTPS URL |
| `references[].title` | Required; `{ "zh": "...", "en": "..." }` |
| `conclusions.zh` | Required; at least one non-empty Chinese conclusion |
| `conclusions.en` | Required; at least one non-empty English conclusion |

`failed` and `inconclusive` are valid experiment results. Record them accurately; do not rewrite them to satisfy validation.

### 3.4 Product Fields

| Field | Rule |
| --- | --- |
| `stage` | Required; `concept | alpha | beta | stable | maintenance | retired` |
| `demoUrl` | Optional; MUST be an HTTPS URL when present |
| `architecture` | Required; `{ "zh": "...", "en": "..." }` |
| `versions` | Required; at least one item, with unique `versions[].version` values within the entry |
| `versions[].version` | Required; non-empty version identifier; SemVer is not required |
| `versions[].releasedAt` | Required; strict `YYYY-MM-DD` |
| `versions[].notes` | Required; `{ "zh": "...", "en": "..." }` |
| `capabilities` | Required; at least one item, with unique `capabilities[].id` values within the entry |
| `capabilities[].id` | Required; lowercase ASCII kebab-case local ID |
| `capabilities[].title` | Required; `{ "zh": "...", "en": "..." }` |
| `capabilities[].description` | Required; `{ "zh": "...", "en": "..." }` |
| `limitations` | Required; at least one item, with unique `limitations[].id` values within the entry |
| `limitations[].id` | Required; lowercase ASCII kebab-case local ID |
| `limitations[].title` | Required; `{ "zh": "...", "en": "..." }` |
| `limitations[].description` | Required; `{ "zh": "...", "en": "..." }` |

## 4. Publication Status and Domain Stages

`status` is the shared public lifecycle for all three content types:

- `draft`: excluded from public queries, static parameters, routes, the sitemap, and JSON-LD.
- `published`: public and indexable.
- `archived`: still public and indexable, with archived state shown explicitly on the page.

Research `stage` describes research progress, and Product `stage` describes product maturity. Neither determines public visibility nor replaces `status`. For example, public ongoing research may use `status: published` with `stage: active`; a non-public mature product record may use `status: draft` with `stage: stable`. Article has no domain `stage`.

## 5. Tag Registration

`tags.json` is the only registry for tag IDs and bilingual display names. To use an existing tag, add its `id` to `tags` in `meta.json`. To add a tag, add a unique lowercase ASCII kebab-case `id` and a complete `{ "zh": "...", "en": "..." }` `label` to `tags.json` in the same change, then reference that ID from the content. Do not put display names directly in `tags`, and do not remove meaningful classification merely to bypass `CONTENT_TAG_UNKNOWN`.

## 6. Relations, Cycles, and Draft Isolation

`relatedIds` uses stable `id` values and may connect any existing Article, Research, and Product entities. Relations are directed and need not be reciprocal; directed cycles across multiple entities are allowed. An entity MUST NOT relate to itself, the array MUST NOT contain duplicates, and every target ID MUST exist.

A `published` or `archived` entry that references a `draft` triggers `CONTENT_RELATION_NOT_PUBLIC`. Remove that relation or first make the target genuinely ready for public status. A `draft` may reference any existing entity. The platform does not silently discard invalid relations.

## 7. MDX Frontmatter Example

This is a complete, valid `en.mdx` example. A `zh.mdx` uses exactly the same field structure with Chinese copy:

```mdx
---
title: Building a Validated Content Graph
description: A repository example used only to demonstrate stable IDs, locale pairing, and build-time relation validation.
seo:
  title: Building a Validated Content Graph
  description: Preserve version-controlled content relations with stable IDs and build-time validation.
---

## Content note

This is repository reference content. It does not describe an online service or a personal project result.
```

Frontmatter may contain only `title`, `description`, and `seo` (containing only `title` and `description`). Body headings start at level two because the route owns the single level-one heading.

## 8. Markdown, HTML, and MDX Security Boundary

Body content may use ordinary Markdown paragraphs, level-two through level-six headings, emphasis, strong text, links, root-relative images, blockquotes, lists, inline code, code blocks, and thematic breaks. Link URLs may only use HTTPS, a root-relative path, or a fragment. Markdown image URLs MUST be root-relative.

Allowed inline HTML/JSX elements are:

```text
a blockquote br code details div em figcaption figure h2 h3 h4 hr img kbd li mark ol p pre section span strong sub summary sup table tbody td th thead tr ul
```

Elements have no attributes except for this allowlist:

| Element | Allowed attributes |
| --- | --- |
| `a` | `href`, `title` |
| `details` | `open` |
| `img` | `alt`, `decoding`, `height`, `loading`, `src`, `srcset`, `title`, `width` |
| `li` | `value` |
| `ol` | `reversed`, `start`, `type` |
| `td` | `colspan`, `headers`, `rowspan` |
| `th` | `abbr`, `colspan`, `headers`, `rowspan`, `scope` |

HTML/JSX `img` `src` and `srcset` values MUST also be root-relative. All custom components, `import`, `export`, MDX expressions, expression attributes, level-one headings, `script`, `style`, `iframe`, event-handler attributes, `className`, `dangerouslySetInnerHTML`, and any unlisted element or attribute are forbidden. The content build MUST NOT make network requests or fetch or execute MDX from a CMS, API, user input, or another remote source.

## 9. RAG and Sales Agent Reservation Rule

The stable IDs and slugs for these real products are reserved only in `reserved-ids.json`:

```text
product:enterprise-rag-assistant
product:sales-agent
```

Reservations are not content entities, have no MDX, and do not enter queries, routes, the sitemap, or JSON-LD. Do not create placeholder Products with these IDs or slugs, and do not invent capabilities, customers, metrics, demo URLs, or integration behavior. When real source material is complete, one change MUST remove the corresponding reservation and add a complete, valid bilingual Product. External API integration remains outside content authoring.

## 10. Author Workflow and Local Verification

1. Copy a valid example directory of the same type.
2. Rename the directory to the new `slug`, then update `id`, `slug`, status, dates, tags, relations, and every domain field in `meta.json`.
3. Complete the frontmatter and non-empty body in `zh.mdx` and `en.mdx`, confirming that both languages express the same facts.
4. If a new tag is required, update `tags.json` first as described in section 5.
5. When claiming a Product ID or slug reserved in section 9, remove its reservation from `content/reserved-ids.json` in the same change.
6. Run `pnpm content:check`; expect content-entry and public-entry counts with no validation issues.
7. Run `pnpm check`; it reruns content validation, then linting, formatting, types, tests, E2E, the build, and the production dependency audit.
8. Commit the new `meta.json`, `zh.mdx`, and `en.mdx`, plus `tags.json` only when it genuinely needs a synchronized update. A reserved Product claim MUST also commit `content/reserved-ids.json`. Do not commit generated files.

## 11. Error Codes and Concrete Corrections

| Error code | Concrete correction |
| --- | --- |
| `CONTENT_SCHEMA_INVALID` | Open the reported file and field path. Fix JSON/YAML syntax, add the fields from section 3, remove extra keys, and make values satisfy the required type, format, uniqueness, and enum. |
| `CONTENT_LOCALE_MISSING` | Add the missing `zh.mdx` or `en.mdx` in the same content directory, with complete frontmatter and a non-empty body. |
| `CONTENT_FRONTMATTER_INVALID` | Replace frontmatter with the strict section 7 structure: keep only `title`, `description`, `seo.title`, and `seo.description`, and make all four values non-empty. |
| `CONTENT_BODY_EMPTY` | Add non-empty renderable body content after the frontmatter-closing `---`, beginning headings at level two. |
| `CONTENT_ID_DUPLICATE` | Choose a new globally unique `id` for the conflicting entity and update every `relatedIds` reference that should point to the renamed entity. |
| `CONTENT_SLUG_DUPLICATE` | Choose a new unique `slug` within the content type, and change both the directory name and `slug` in `meta.json` to that value. |
| `CONTENT_TAG_UNKNOWN` | Change the `tags` value to an existing tag ID, or first register a unique ID and complete bilingual `label` in `tags.json`. |
| `CONTENT_DATE_ORDER_INVALID` | Change `updatedAt` to a valid `YYYY-MM-DD` date that is not before `createdAt`. |
| `CONTENT_RELATION_MISSING` | Correct the mistyped `relatedIds` value so it targets an existing stable ID; if the target should not exist, remove the relation. |
| `CONTENT_RELATION_SELF` | Remove the value from `relatedIds` that equals the current entity's own `id`. |
| `CONTENT_RELATION_NOT_PUBLIC` | Remove the public entity's relation to the `draft`, or change the target `status` to `published` or `archived` only after that target is genuinely ready to be public. |
| `CONTENT_MDX_INVALID` | Repair the reported MDX/Markdown syntax, such as an unclosed tag or broken frontmatter delimiter, then rerun compilation checks. |
| `CONTENT_MDX_POLICY` | Remove the reported forbidden node, element, attribute, expression, or URL and use only the allowlist in section 8. |
| `CONTENT_RESERVED_CONFLICT` | Choose an unreserved `id` and `slug` for ordinary content. Only when the real reserved product material is complete may one change remove its reservation and add the complete bilingual Product described in section 9. |
| `SITE_URL_INVALID` | Set `NEXT_PUBLIC_SITE_URL` to a complete HTTP(S) origin without credentials, path, query, or fragment; it MUST use HTTPS when `VERCEL_ENV=production`. |

After any correction, rerun `pnpm content:check` and `pnpm check`. Do not eliminate an error by loosening the schema, removing meaningful data, or bypassing validation.
