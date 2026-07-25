# Phase 3 Content Platform Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a version-controlled, build-validated, bilingual Article, Research, and Product content platform with static detail routes, relations, draft isolation, SEO, sitemap, structured data, and author documentation.

**Architecture:** Repository-owned files under `content/` provide shared JSON metadata plus paired `zh.mdx` and `en.mdx` bodies. `lib/content/` owns shared parsing, validation, repository, relation, and SEO primitives; the three domain features own their schemas and queries; App Router routes compose those public interfaces and render MDX as Server Components.

**Tech Stack:** Next.js 16.2.11 App Router, React 19.2.4 Server Components, TypeScript strict, Zod 4.4.3, `@next/mdx` 16.2.11, MDX 3.1.1, gray-matter 4.0.3, Vitest 4.1.10, React Testing Library, Playwright 1.61.1, axe.

## Global Constraints

- Chinese is normative; English companion content and documentation MUST remain semantically equivalent.
- Node.js MUST remain `>=24.18.0 <25`; pnpm MUST remain `>=11.17.0 <12`.
- Every content entity in every publication status MUST contain complete `zh` and `en` metadata and body content.
- Public URLs MUST use `/zh/...` and `/en/...`; both locales MUST share one lowercase ASCII kebab-case slug.
- Publication status MUST be `draft | published | archived`; Research and Product lifecycle stages MUST remain separate fields.
- IDs MUST be globally unique and formatted `<kind>:<stable-name>`.
- Self-relations MUST fail; directed cycles MUST pass; public-to-draft relations MUST fail.
- Drafts MUST NOT enter static params, public indexes, sitemap, metadata inventories, or JSON-LD.
- MDX MUST remain repository-owned and server-rendered; remote MDX, content imports/exports, arbitrary expressions, scripts, styles, iframes, event handlers, and `dangerouslySetInnerHTML` are forbidden.
- Content rendering MUST add no `"use client"` boundary.
- Phase 3 MUST NOT add a CMS, database, remote content source, search service, complete listing/filter UI, RAG/Sales API integration, or invented product facts.
- The accepted design is [Phase 3 Content Platform Design](../specs/2026-07-25-content-platform-design.md).

## File and Dependency Map

### Shared content core

- `lib/content/types.ts`: shared public types and content repository shapes.
- `lib/content/base-schema.ts`: shared Zod fields, frontmatter, tags, and reservations.
- `lib/content/errors.ts`: deterministic issue codes and aggregated errors.
- `lib/content/mdx-policy.ts`: compile-only MDX syntax and capability enforcement.
- `lib/content/parse-source.ts`: JSON, frontmatter, body, and locale parsing.
- `lib/content/repository.ts`: generic discovery, domain-schema dispatch, global integrity checks, and sorting.
- `lib/content/project-repository.ts`: project domain registry and build-scoped cached repository.
- `lib/content/queries.ts`: locale projection, public filtering, relations, and static params.
- `lib/content/seo.ts`: canonical, alternates, metadata, sitemap, and JSON-LD transforms.
- `lib/content/site-url.ts`: environment-aware site-origin validation.
- `lib/content/index.ts`: server-safe public exports that do not expose filesystem internals.

### Domain features

- `features/engineering/content-schema.ts`, `queries.ts`, `body.ts`, `index.ts`.
- `features/research/content-schema.ts`, `queries.ts`, `body.ts`, `index.ts`.
- `features/products/content-schema.ts`, `queries.ts`, `body.ts`, `index.ts`.

### Content sources

- `content/tags.json`, `content/reserved-ids.json`.
- `content/articles/validated-content-graph/{meta.json,zh.mdx,en.mdx}`.
- `content/articles/draft-validation-notes/{meta.json,zh.mdx,en.mdx}`.
- `content/research/retrieval-quality-evaluation/{meta.json,zh.mdx,en.mdx}`.
- `content/products/bilingual-content-platform/{meta.json,zh.mdx,en.mdx}`.

### Rendering and routes

- `mdx-components.tsx`: empty, explicit MDX component registry.
- `components/content/ContentDetail.tsx`: semantic shared detail frame.
- `components/content/JsonLd.tsx`: safe JSON-LD serialization.
- `app/[locale]/engineering/[slug]/page.tsx`.
- `app/[locale]/research/[slug]/page.tsx`.
- `app/[locale]/products/[slug]/page.tsx`.
- `app/sitemap.ts`.

### Tests and author docs

- `tests/unit/content-base-schema.test.ts`.
- `tests/unit/content-domain-schema.test.ts`.
- `tests/unit/content-source.test.ts`.
- `tests/unit/content-seo.test.ts`.
- `tests/integration/content-repository.test.ts`.
- `tests/component/content-detail.test.tsx`.
- `tests/fixtures/content-fixture.ts`.
- `tests/e2e/content.spec.ts`.
- `docs/content/authoring-guide.md`, `docs/content/authoring-guide.en.md`.

---

### Task 1: Install the minimal MDX stack and define shared content contracts

**Files:**

- Modify: `package.json`
- Modify: `pnpm-lock.yaml`
- Modify: `pnpm-workspace.yaml`
- Create: `lib/content/types.ts`
- Create: `lib/content/base-schema.ts`
- Create: `tests/unit/content-base-schema.test.ts`

**Interfaces:**

- Produces `ContentLocale`, `ContentKind`, `PublicationStatus`, `LocalizedText`, `BaseContentMeta`, `LocaleFrontmatter`, `ParsedLocaleSource`, `ParsedContentEntry`, `LocalizedContentEntry`, `ContentRepository`, and `ContentDomainDefinition`.
- Produces `baseMetaSchema`, `localeFrontmatterSchema`, `tagRegistrySchema`, `reservationRegistrySchema`, `localizedTextSchema`, `dateStringSchema`, and `parseContentLocale`.
- Later tasks MUST extend `baseMetaSchema`; they MUST NOT duplicate shared ID, slug, date, tag, relation, or frontmatter rules.

- [ ] **Step 1: Install exact reviewed dependencies**

Run:

```bash
pnpm add @next/mdx@16.2.11 @mdx-js/loader@3.1.1 @mdx-js/mdx@3.1.1 @mdx-js/react@3.1.1 gray-matter@4.0.3 remark-frontmatter@5.0.0 unist-util-visit@5.1.0 zod@4.4.3
pnpm add -D @types/mdx@2.0.14 tsx@4.23.1
```

Add the reviewed `tsx` transitive build dependency to the existing workspace allowlist:

```yaml
allowBuilds:
  esbuild: true
  sharp: true
  unrs-resolver: true
```

Expected: `package.json`, `pnpm-lock.yaml`, and `pnpm-workspace.yaml` change; pnpm reports no unresolved peer dependency, and subsequent package scripts do not stop for an unapproved `esbuild` build.

- [ ] **Step 2: Write the failing shared-schema tests**

Create `tests/unit/content-base-schema.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import {
  baseMetaSchema,
  localeFrontmatterSchema,
  parseContentLocale,
  reservationRegistrySchema,
  tagRegistrySchema,
} from "@/lib/content/base-schema";

const validBase = {
  schemaVersion: 1,
  id: "article:validated-content-graph",
  slug: "validated-content-graph",
  status: "published",
  createdAt: "2026-07-25",
  updatedAt: "2026-07-25",
  tags: ["content-platform"],
  relatedIds: ["research:retrieval-quality-evaluation"],
};

describe("shared content schemas", () => {
  it("accepts the exact shared metadata contract", () => {
    expect(baseMetaSchema.parse(validBase)).toEqual(validBase);
  });

  it.each([
    ["bad slug", { ...validBase, slug: "Bad Slug" }],
    ["bad id", { ...validBase, id: "article/unstable" }],
    ["bad date", { ...validBase, createdAt: "25-07-2026" }],
    ["duplicate tag", { ...validBase, tags: ["ai", "ai"] }],
    ["duplicate relation", { ...validBase, relatedIds: ["product:a", "product:a"] }],
  ])("rejects %s", (_, value) => {
    expect(baseMetaSchema.safeParse(value).success).toBe(false);
  });

  it("requires localized title, description, and SEO text", () => {
    const value = {
      title: "标题",
      description: "摘要",
      seo: { title: "SEO 标题", description: "SEO 摘要" },
    };
    expect(localeFrontmatterSchema.parse(value)).toEqual(value);
    expect(
      localeFrontmatterSchema.safeParse({
        ...value,
        seo: { title: "", description: "SEO 摘要" },
      }).success,
    ).toBe(false);
  });

  it("accepts only supported route locales", () => {
    expect(parseContentLocale("zh")).toBe("zh");
    expect(parseContentLocale("en")).toBe("en");
    expect(parseContentLocale("fr")).toBeNull();
  });

  it("validates bilingual tags and reservations", () => {
    expect(
      tagRegistrySchema.parse([
        { id: "content-platform", label: { zh: "内容平台", en: "Content platform" } },
      ]),
    ).toHaveLength(1);
    expect(
      reservationRegistrySchema.parse([
        {
          id: "product:sales-agent",
          kind: "product",
          slug: "sales-agent",
          label: "Sales Agent",
        },
      ]),
    ).toHaveLength(1);
  });
});
```

- [ ] **Step 3: Run the test and verify the red state**

Run:

```bash
pnpm vitest run tests/unit/content-base-schema.test.ts
```

Expected: FAIL because `@/lib/content/base-schema` does not exist.

- [ ] **Step 4: Implement the shared types**

Create `lib/content/types.ts` with these exact shapes:

```ts
import type { ComponentType } from "react";
import type { ZodType } from "zod";

export const contentLocales = ["zh", "en"] as const;
export const contentKinds = ["article", "research", "product"] as const;
export const publicationStatuses = ["draft", "published", "archived"] as const;

export type ContentLocale = (typeof contentLocales)[number];
export type ContentKind = (typeof contentKinds)[number];
export type PublicationStatus = (typeof publicationStatuses)[number];
export type LocalizedText = Record<ContentLocale, string>;

export type BaseContentMeta = {
  schemaVersion: 1;
  id: string;
  slug: string;
  status: PublicationStatus;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  relatedIds: string[];
};

export type LocaleFrontmatter = {
  title: string;
  description: string;
  seo: { title: string; description: string };
};

export type ParsedLocaleSource = {
  locale: ContentLocale;
  file: string;
  frontmatter: LocaleFrontmatter;
  body: string;
};

export type ParsedContentEntry<M extends BaseContentMeta = BaseContentMeta> = {
  kind: ContentKind;
  directory: string;
  metaFile: string;
  meta: M;
  sources: Record<ContentLocale, ParsedLocaleSource>;
};

export type LocalizedContentEntry<M extends BaseContentMeta = BaseContentMeta> = {
  kind: ContentKind;
  meta: M;
  locale: ContentLocale;
  frontmatter: LocaleFrontmatter;
  body: string;
  href: string;
};

export type ContentRepository = {
  all: readonly ParsedContentEntry[];
  publicEntries: readonly ParsedContentEntry[];
  byId: ReadonlyMap<string, ParsedContentEntry>;
  tags: ReadonlyMap<string, LocalizedText>;
};

export type ContentDomainDefinition<M extends BaseContentMeta = BaseContentMeta> = {
  kind: ContentKind;
  directory: "articles" | "research" | "products";
  routeSegment: "engineering" | "research" | "products";
  schema: ZodType<M>;
  loadBody: (
    slug: string,
    locale: ContentLocale,
  ) => Promise<{ default: ComponentType }>;
};
```

- [ ] **Step 5: Implement the shared Zod schemas**

Create `lib/content/base-schema.ts`. Use `.strict()` for every object, trim all user-visible strings, use `z.iso.date()` for strict dates, and use a reusable uniqueness refinement:

```ts
import { z } from "zod";
import {
  contentKinds,
  contentLocales,
  publicationStatuses,
  type ContentLocale,
} from "./types";

const nonEmpty = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const stableId = z
  .string()
  .regex(/^(article|research|product):[a-z0-9]+(?:-[a-z0-9]+)*$/);

const uniqueArray = <T extends z.ZodTypeAny>(item: T) =>
  z
    .array(item)
    .superRefine((items, context) => {
      if (new Set(items.map((value) => JSON.stringify(value))).size !== items.length) {
        context.addIssue({ code: "custom", message: "items must be unique" });
      }
    });

export const localizedTextSchema = z
  .object({ zh: nonEmpty, en: nonEmpty })
  .strict();

export const dateStringSchema = z.iso.date();

export const baseMetaSchema = z
  .object({
    schemaVersion: z.literal(1),
    id: stableId,
    slug,
    status: z.enum(publicationStatuses),
    createdAt: dateStringSchema,
    updatedAt: dateStringSchema,
    tags: uniqueArray(slug),
    relatedIds: uniqueArray(stableId),
  })
  .strict();

export const localeFrontmatterSchema = z
  .object({
    title: nonEmpty,
    description: nonEmpty,
    seo: z.object({ title: nonEmpty, description: nonEmpty }).strict(),
  })
  .strict();

export const tagRegistrySchema = z.array(
  z.object({ id: slug, label: localizedTextSchema }).strict(),
);

export const reservationRegistrySchema = z.array(
  z
    .object({
      id: stableId,
      kind: z.enum(contentKinds),
      slug,
      label: nonEmpty,
    })
    .strict(),
);

export function parseContentLocale(value: string): ContentLocale | null {
  return contentLocales.includes(value as ContentLocale)
    ? (value as ContentLocale)
    : null;
}
```

- [ ] **Step 6: Run the shared-schema test and core static checks**

Run:

```bash
pnpm vitest run tests/unit/content-base-schema.test.ts
pnpm typecheck
pnpm lint
```

Expected: the shared-schema test passes; typecheck and lint exit 0.

- [ ] **Step 7: Commit the content foundation**

```bash
git add package.json pnpm-lock.yaml pnpm-workspace.yaml lib/content/types.ts lib/content/base-schema.ts tests/unit/content-base-schema.test.ts
git commit -m "feat: add content platform contracts"
```

---

### Task 2: Add Article, Research, and Product domain schemas

**Files:**

- Create: `features/engineering/content-schema.ts`
- Create: `features/engineering/index.ts`
- Create: `features/research/content-schema.ts`
- Create: `features/research/index.ts`
- Create: `features/products/content-schema.ts`
- Create: `features/products/index.ts`
- Create: `tests/unit/content-domain-schema.test.ts`

**Interfaces:**

- Consumes `baseMetaSchema`, `localizedTextSchema`, and `dateStringSchema`.
- Produces `articleMetaSchema`/`ArticleMeta`, `researchMetaSchema`/`ResearchMeta`, `productMetaSchema`/`ProductMeta`.
- Produces `articleContentDefinition`, `researchContentDefinition`, and `productContentDefinition`.
- Task 4 passes these definitions into `loadContentRepository`; routes later import definitions and queries only through each feature `index.ts`.

- [ ] **Step 1: Write the failing domain-schema tests**

Create `tests/unit/content-domain-schema.test.ts` with one accepted object and focused rejection per domain:

```ts
import { describe, expect, it } from "vitest";
import { articleMetaSchema } from "@/features/engineering";
import { productMetaSchema } from "@/features/products";
import { researchMetaSchema } from "@/features/research";

const base = {
  schemaVersion: 1 as const,
  status: "published" as const,
  createdAt: "2026-07-25",
  updatedAt: "2026-07-25",
  tags: ["content-platform"],
  relatedIds: [],
};

describe("domain content schemas", () => {
  it("validates Article metadata and the article ID prefix", () => {
    const value = {
      ...base,
      id: "article:validated-content-graph",
      slug: "validated-content-graph",
      category: "architecture",
      readingMinutes: 8,
      technologies: ["Next.js", "TypeScript", "Zod"],
      technicalContext: {
        zh: "使用构建期校验维护内容完整性。",
        en: "Uses build-time validation to preserve content integrity.",
      },
    };
    expect(articleMetaSchema.parse(value)).toEqual(value);
    expect(
      articleMetaSchema.safeParse({ ...value, id: "product:wrong-prefix" }).success,
    ).toBe(false);
  });

  it("accepts failed Research experiments and rejects duplicate local IDs", () => {
    const value = {
      ...base,
      id: "research:retrieval-quality-evaluation",
      slug: "retrieval-quality-evaluation",
      stage: "active",
      timeline: [
        {
          id: "baseline",
          date: "2026-07-25",
          title: { zh: "建立基线", en: "Establish baseline" },
          summary: { zh: "记录首轮测量。", en: "Record the first measurement." },
        },
      ],
      experiments: [
        {
          id: "query-set-a",
          status: "failed",
          startedAt: "2026-07-25",
          endedAt: "2026-07-25",
          title: { zh: "查询集 A", en: "Query set A" },
          method: { zh: "比较检索结果。", en: "Compare retrieval results." },
          result: { zh: "基线未通过。", en: "The baseline did not pass." },
        },
      ],
      references: [
        {
          id: "schema-reference",
          url: "https://schema.org/",
          title: { zh: "Schema.org", en: "Schema.org" },
        },
      ],
      conclusions: { zh: ["需要修订查询集。"], en: ["The query set needs revision."] },
    };
    expect(researchMetaSchema.parse(value)).toEqual(value);
    expect(
      researchMetaSchema.safeParse({
        ...value,
        timeline: [value.timeline[0], value.timeline[0]],
      }).success,
    ).toBe(false);
  });

  it("validates Product facts without requiring SemVer", () => {
    const value = {
      ...base,
      id: "product:bilingual-content-platform",
      slug: "bilingual-content-platform",
      stage: "alpha",
      architecture: { zh: "静态内容管线。", en: "Static content pipeline." },
      versions: [
        {
          version: "foundation-1",
          releasedAt: "2026-07-25",
          notes: { zh: "建立内容契约。", en: "Establishes content contracts." },
        },
      ],
      capabilities: [
        {
          id: "bilingual-validation",
          title: { zh: "双语校验", en: "Bilingual validation" },
          description: { zh: "两种语言必须完整。", en: "Both locales are required." },
        },
      ],
      limitations: [
        {
          id: "no-cms",
          title: { zh: "无在线编辑器", en: "No online editor" },
          description: { zh: "内容通过 Git 管理。", en: "Content is managed in Git." },
        },
      ],
    };
    expect(productMetaSchema.parse(value)).toEqual(value);
    expect(
      productMetaSchema.safeParse({ ...value, demoUrl: "http://example.com" }).success,
    ).toBe(false);
  });
});
```

- [ ] **Step 2: Run the domain test and verify the red state**

Run:

```bash
pnpm vitest run tests/unit/content-domain-schema.test.ts
```

Expected: FAIL because the three feature modules do not exist.

- [ ] **Step 3: Implement the Article schema and definition**

Create `features/engineering/content-schema.ts`:

```ts
import { z } from "zod";
import { baseMetaSchema, localizedTextSchema } from "@/lib/content/base-schema";
import type { ContentDomainDefinition } from "@/lib/content/types";

export const articleMetaSchema = baseMetaSchema
  .extend({
    category: z.enum([
      "architecture",
      "reliability",
      "developer-tooling",
      "ai-systems",
      "frontend",
      "platform",
    ]),
    readingMinutes: z.number().int().positive(),
    technologies: z.array(z.string().trim().min(1)).min(1).refine(
      (items) => new Set(items).size === items.length,
      "technologies must be unique",
    ),
    technicalContext: localizedTextSchema,
  })
  .strict()
  .refine((value) => value.id.startsWith("article:"), {
    path: ["id"],
    message: "Article id must start with article:",
  });

export type ArticleMeta = z.infer<typeof articleMetaSchema>;

export const articleContentDefinition: ContentDomainDefinition<ArticleMeta> = {
  kind: "article",
  directory: "articles",
  routeSegment: "engineering",
  schema: articleMetaSchema,
  loadBody: (slug, locale) =>
    import(`../../content/articles/${slug}/${locale}.mdx`),
};
```

Create `features/engineering/index.ts`:

```ts
export {
  articleContentDefinition,
  articleMetaSchema,
  type ArticleMeta,
} from "./content-schema";
```

- [ ] **Step 4: Implement the Research schema and definition**

Create `features/research/content-schema.ts`. Define strict schemas for timeline, experiment, reference, and conclusions; refine every local-ID array for uniqueness; refine an experiment so `endedAt` is not before `startedAt`:

```ts
import { z } from "zod";
import {
  baseMetaSchema,
  dateStringSchema,
  localizedTextSchema,
} from "@/lib/content/base-schema";
import type { ContentDomainDefinition } from "@/lib/content/types";

const localId = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const uniqueById = <T extends { id: string }>(items: T[]) =>
  new Set(items.map((item) => item.id)).size === items.length;

const timelineItemSchema = z
  .object({
    id: localId,
    date: dateStringSchema,
    title: localizedTextSchema,
    summary: localizedTextSchema,
  })
  .strict();

const experimentSchema = z
  .object({
    id: localId,
    status: z.enum(["planned", "running", "succeeded", "failed", "inconclusive"]),
    startedAt: dateStringSchema,
    endedAt: dateStringSchema.optional(),
    title: localizedTextSchema,
    method: localizedTextSchema,
    result: localizedTextSchema,
  })
  .strict()
  .refine((value) => !value.endedAt || value.endedAt >= value.startedAt, {
    path: ["endedAt"],
    message: "endedAt must not precede startedAt",
  });

const referenceSchema = z
  .object({
    id: localId,
    url: z.url().refine((url) => url.startsWith("https://"), "HTTPS required"),
    title: localizedTextSchema,
  })
  .strict();

export const researchMetaSchema = baseMetaSchema
  .extend({
    stage: z.enum(["planned", "active", "paused", "completed"]),
    timeline: z.array(timelineItemSchema).min(1).refine(uniqueById, "timeline ids must be unique"),
    experiments: z.array(experimentSchema).min(1).refine(uniqueById, "experiment ids must be unique"),
    references: z.array(referenceSchema).min(1).refine(uniqueById, "reference ids must be unique"),
    conclusions: z
      .object({
        zh: z.array(z.string().trim().min(1)).min(1),
        en: z.array(z.string().trim().min(1)).min(1),
      })
      .strict(),
  })
  .strict()
  .refine((value) => value.id.startsWith("research:"), {
    path: ["id"],
    message: "Research id must start with research:",
  });

export type ResearchMeta = z.infer<typeof researchMetaSchema>;

export const researchContentDefinition: ContentDomainDefinition<ResearchMeta> = {
  kind: "research",
  directory: "research",
  routeSegment: "research",
  schema: researchMetaSchema,
  loadBody: (slug, locale) =>
    import(`../../content/research/${slug}/${locale}.mdx`),
};
```

Create `features/research/index.ts` exporting the schema, type, and definition.

- [ ] **Step 5: Implement the Product schema and definition**

Create `features/products/content-schema.ts`. Use strict schemas, HTTPS-only `demoUrl`, and local-ID/version uniqueness:

```ts
import { z } from "zod";
import {
  baseMetaSchema,
  dateStringSchema,
  localizedTextSchema,
} from "@/lib/content/base-schema";
import type { ContentDomainDefinition } from "@/lib/content/types";

const localId = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const namedItem = z
  .object({
    id: localId,
    title: localizedTextSchema,
    description: localizedTextSchema,
  })
  .strict();
const uniqueBy = <T>(items: T[], key: (item: T) => string) =>
  new Set(items.map(key)).size === items.length;

export const productMetaSchema = baseMetaSchema
  .extend({
    stage: z.enum(["concept", "alpha", "beta", "stable", "maintenance", "retired"]),
    demoUrl: z
      .url()
      .refine((url) => url.startsWith("https://"), "HTTPS required")
      .optional(),
    architecture: localizedTextSchema,
    versions: z
      .array(
        z
          .object({
            version: z.string().trim().min(1),
            releasedAt: dateStringSchema,
            notes: localizedTextSchema,
          })
          .strict(),
      )
      .min(1)
      .refine((items) => uniqueBy(items, (item) => item.version), "versions must be unique"),
    capabilities: z
      .array(namedItem)
      .min(1)
      .refine((items) => uniqueBy(items, (item) => item.id), "capability ids must be unique"),
    limitations: z
      .array(namedItem)
      .min(1)
      .refine((items) => uniqueBy(items, (item) => item.id), "limitation ids must be unique"),
  })
  .strict()
  .refine((value) => value.id.startsWith("product:"), {
    path: ["id"],
    message: "Product id must start with product:",
  });

export type ProductMeta = z.infer<typeof productMetaSchema>;

export const productContentDefinition: ContentDomainDefinition<ProductMeta> = {
  kind: "product",
  directory: "products",
  routeSegment: "products",
  schema: productMetaSchema,
  loadBody: (slug, locale) =>
    import(`../../content/products/${slug}/${locale}.mdx`),
};
```

Create `features/products/index.ts` exporting the schema, type, and definition.

- [ ] **Step 6: Run domain and shared tests**

Run:

```bash
pnpm vitest run tests/unit/content-base-schema.test.ts tests/unit/content-domain-schema.test.ts
pnpm typecheck
```

Expected: both test files pass and TypeScript exits 0.

- [ ] **Step 7: Commit the domain contracts**

```bash
git add features tests/unit/content-domain-schema.test.ts
git commit -m "feat: define content domain schemas"
```

---

### Task 3: Parse bilingual sources and enforce the MDX security policy

**Files:**

- Create: `lib/content/errors.ts`
- Create: `lib/content/mdx-policy.ts`
- Create: `lib/content/parse-source.ts`
- Create: `tests/unit/content-source.test.ts`

**Interfaces:**

- Produces `ContentIssueCode`, `ContentIssue`, `ContentValidationError`, and `formatContentIssues`.
- Produces `validateMdxSource(source, file): Promise<ContentIssue[]>`.
- Produces `parseLocaleSource(file, locale): Promise<{ source?: ParsedLocaleSource; issues: ContentIssue[] }>`.
- Task 4 aggregates these issues; no parser function throws for an expected content mistake.

- [ ] **Step 1: Write failing parser and policy tests**

Create `tests/unit/content-source.test.ts`:

```ts
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseLocaleSource } from "@/lib/content/parse-source";

async function sourceFile(source: string) {
  const directory = await mkdtemp(path.join(tmpdir(), "content-source-"));
  const file = path.join(directory, "zh.mdx");
  await writeFile(file, source);
  return file;
}

const valid = `---
title: 标题
description: 摘要
seo:
  title: SEO 标题
  description: SEO 摘要
---

## 正文

这是仓库内的示例正文。
`;

describe("localized MDX source", () => {
  it("parses valid frontmatter and body", async () => {
    const result = await parseLocaleSource(await sourceFile(valid), "zh");
    expect(result.issues).toEqual([]);
    expect(result.source?.frontmatter.title).toBe("标题");
    expect(result.source?.body).toContain("# 正文");
  });

  it.each([
    ["import", `${valid}\nimport Widget from "./Widget"\n`, "CONTENT_MDX_POLICY"],
    ["expression", `${valid}\n{process.env.SECRET}\n`, "CONTENT_MDX_POLICY"],
    ["script", `${valid}\n<script>alert("x")</script>\n`, "CONTENT_MDX_POLICY"],
    ["event handler", `${valid}\n<button onClick={() => alert("x")}>x</button>\n`, "CONTENT_MDX_POLICY"],
    ["insecure link", `${valid}\n[bad](http://example.com)\n`, "CONTENT_MDX_POLICY"],
    ["level-one heading", valid.replace("## 正文", "# 正文"), "CONTENT_MDX_POLICY"],
  ])("rejects %s", async (_, source, code) => {
    const result = await parseLocaleSource(await sourceFile(source), "zh");
    expect(result.issues.map((issue) => issue.code)).toContain(code);
  });

  it("reports invalid frontmatter without throwing", async () => {
    const result = await parseLocaleSource(
      await sourceFile(valid.replace("title: 标题", "title:")),
      "zh",
    );
    expect(result.source).toBeUndefined();
    expect(result.issues.map((issue) => issue.code)).toContain(
      "CONTENT_FRONTMATTER_INVALID",
    );
  });
});
```

- [ ] **Step 2: Run the source test and verify the red state**

Run:

```bash
pnpm vitest run tests/unit/content-source.test.ts
```

Expected: FAIL because `parse-source.ts` does not exist.

- [ ] **Step 3: Implement deterministic errors**

Create `lib/content/errors.ts`:

```ts
export type ContentIssueCode =
  | "CONTENT_SCHEMA_INVALID"
  | "CONTENT_LOCALE_MISSING"
  | "CONTENT_FRONTMATTER_INVALID"
  | "CONTENT_BODY_EMPTY"
  | "CONTENT_ID_DUPLICATE"
  | "CONTENT_SLUG_DUPLICATE"
  | "CONTENT_TAG_UNKNOWN"
  | "CONTENT_DATE_ORDER_INVALID"
  | "CONTENT_RELATION_MISSING"
  | "CONTENT_RELATION_SELF"
  | "CONTENT_RELATION_NOT_PUBLIC"
  | "CONTENT_MDX_INVALID"
  | "CONTENT_MDX_POLICY"
  | "CONTENT_RESERVED_CONFLICT"
  | "SITE_URL_INVALID";

export type ContentIssue = {
  code: ContentIssueCode;
  file: string;
  path: string;
  message: string;
};

export function sortContentIssues(issues: readonly ContentIssue[]) {
  return [...issues].sort((left, right) =>
    [left.file, left.path, left.code].join("\0").localeCompare(
      [right.file, right.path, right.code].join("\0"),
    ),
  );
}

export function formatContentIssues(issues: readonly ContentIssue[]) {
  return sortContentIssues(issues)
    .map(
      (issue) =>
        `${issue.code}\n${issue.file}\n${issue.path}\n${issue.message}`,
    )
    .join("\n\n");
}

export class ContentValidationError extends Error {
  readonly issues: readonly ContentIssue[];

  constructor(issues: readonly ContentIssue[]) {
    const sorted = sortContentIssues(issues);
    super(`Content validation failed:\n\n${formatContentIssues(sorted)}`);
    this.name = "ContentValidationError";
    this.issues = sorted;
  }
}
```

- [ ] **Step 4: Implement compile-only MDX policy validation**

Create `lib/content/mdx-policy.ts`. Compile but never evaluate the source. Reject ESM, expressions, unregistered JSX, dangerous elements/attributes, insecure external links, and non-local images:

```ts
import { compile } from "@mdx-js/mdx";
import { visit } from "unist-util-visit";
import type { ContentIssue } from "./errors";

const safeElements = new Set([
  "a", "blockquote", "br", "code", "details", "div", "em", "figcaption",
  "figure", "h1", "h2", "h3", "h4", "hr", "img", "kbd", "li", "mark",
  "ol", "p", "pre", "section", "span", "strong", "sub", "summary", "sup",
  "table", "tbody", "td", "th", "thead", "tr", "ul",
]);
const forbiddenElements = new Set(["script", "style", "iframe"]);
const forbiddenAttributes = new Set([
  "className",
  "dangerouslySetInnerHTML",
  "style",
]);

export async function validateMdxSource(
  source: string,
  file: string,
): Promise<ContentIssue[]> {
  const issues: ContentIssue[] = [];
  const issue = (message: string) =>
    issues.push({ code: "CONTENT_MDX_POLICY", file, path: "body", message });

  try {
    await compile(source, {
      remarkPlugins: [
        () => (tree) => {
          visit(tree, (node: Record<string, unknown>) => {
            const type = String(node.type ?? "");
            if (["mdxjsEsm", "mdxFlowExpression", "mdxTextExpression"].includes(type)) {
              issue(`MDX node ${type} is forbidden`);
            }
            if (type === "heading" && node.depth === 1) {
              issue("MDX body headings must start at level 2 because the route owns the page h1");
            }
            if (type === "link") {
              const url = String(node.url ?? "");
              if (!url.startsWith("https://") && !url.startsWith("/") && !url.startsWith("#")) {
                issue(`Link URL must be HTTPS, root-relative, or a fragment: ${url}`);
              }
            }
            if (type === "image") {
              const url = String(node.url ?? "");
              if (!url.startsWith("/")) issue(`Image URL must be root-relative: ${url}`);
            }
            if (type === "mdxJsxFlowElement" || type === "mdxJsxTextElement") {
              const name = String(node.name ?? "");
              if (forbiddenElements.has(name) || !safeElements.has(name)) {
                issue(`MDX element is not allowed: ${name}`);
              }
              for (const attribute of (node.attributes as Array<Record<string, unknown>>) ?? []) {
                const attributeType = String(attribute.type ?? "");
                const attributeName = String(attribute.name ?? "");
                const attributeValue =
                  typeof attribute.value === "string" ? attribute.value : "";
                if (
                  attributeType === "mdxJsxExpressionAttribute" ||
                  attributeName.toLowerCase().startsWith("on") ||
                  forbiddenAttributes.has(attributeName) ||
                  typeof attribute.value === "object"
                ) {
                  issue(`MDX attribute is not allowed: ${attributeName || attributeType}`);
                }
                if (
                  name === "a" &&
                  attributeName === "href" &&
                  !attributeValue.startsWith("https://") &&
                  !attributeValue.startsWith("/") &&
                  !attributeValue.startsWith("#")
                ) {
                  issue(`Link URL must be HTTPS, root-relative, or a fragment: ${attributeValue}`);
                }
                if (
                  name === "img" &&
                  attributeName === "src" &&
                  !attributeValue.startsWith("/")
                ) {
                  issue(`Image URL must be root-relative: ${attributeValue}`);
                }
              }
            }
          });
        },
      ],
    });
  } catch (error) {
    issues.push({
      code: "CONTENT_MDX_INVALID",
      file,
      path: "body",
      message: error instanceof Error ? error.message : "MDX compilation failed",
    });
  }

  return issues;
}
```

- [ ] **Step 5: Implement locale-source parsing**

Create `lib/content/parse-source.ts`:

```ts
import { readFile } from "node:fs/promises";
import matter from "gray-matter";
import { localeFrontmatterSchema } from "./base-schema";
import type { ContentIssue } from "./errors";
import { validateMdxSource } from "./mdx-policy";
import type { ContentLocale, ParsedLocaleSource } from "./types";

export async function parseLocaleSource(
  file: string,
  locale: ContentLocale,
): Promise<{ source?: ParsedLocaleSource; issues: ContentIssue[] }> {
  const raw = await readFile(file, "utf8");
  const parsed = matter(raw);
  const issues = await validateMdxSource(parsed.content, file);
  const frontmatter = localeFrontmatterSchema.safeParse(parsed.data);

  if (!frontmatter.success) {
    issues.push({
      code: "CONTENT_FRONTMATTER_INVALID",
      file,
      path: "frontmatter",
      message: frontmatter.error.issues
        .map((item) => `${item.path.join(".")}: ${item.message}`)
        .join("; "),
    });
  }
  if (!parsed.content.trim()) {
    issues.push({
      code: "CONTENT_BODY_EMPTY",
      file,
      path: "body",
      message: "MDX body must not be empty",
    });
  }
  if (!frontmatter.success || !parsed.content.trim() || issues.length > 0) {
    return { issues };
  }
  return {
    source: {
      locale,
      file,
      frontmatter: frontmatter.data,
      body: parsed.content.trim(),
    },
    issues,
  };
}
```

- [ ] **Step 6: Run parser tests and static checks**

Run:

```bash
pnpm vitest run tests/unit/content-source.test.ts
pnpm typecheck
pnpm lint
```

Expected: all source tests pass; typecheck and lint exit 0.

- [ ] **Step 7: Commit parser, policy, and diagnostics**

```bash
git add lib/content/errors.ts lib/content/mdx-policy.ts lib/content/parse-source.ts tests/unit/content-source.test.ts
git commit -m "feat: validate bilingual mdx sources"
```

---

### Task 4: Build the filesystem repository and global integrity validator

**Files:**

- Modify: `vitest.config.ts`
- Create: `lib/content/repository.ts`
- Create: `tests/fixtures/content-fixture.ts`
- Create: `tests/integration/content-repository.test.ts`

**Interfaces:**

- Consumes the three `ContentDomainDefinition` values, tag/reservation schemas, `parseLocaleSource`, and `ContentValidationError`.
- Produces `loadContentRepository({ root, definitions }): Promise<ContentRepository>`.
- The loader MUST accept an injected root so integration tests never mutate production `content/`.
- All expected content mistakes are aggregated; filesystem I/O failures outside the expected contract may throw their native error.

- [ ] **Step 1: Include integration tests in Vitest**

Change `vitest.config.ts`:

```ts
include: ["tests/{unit,component,integration}/**/*.test.{ts,tsx}"],
```

- [ ] **Step 2: Create a reusable filesystem fixture writer**

Create `tests/fixtures/content-fixture.ts` exporting:

```ts
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

export type FixtureEntry = {
  directory: "articles" | "research" | "products";
  slug: string;
  meta: Record<string, unknown>;
  zh?: string | null;
  en?: string | null;
};

export async function writeContentFixture(options?: {
  entries?: FixtureEntry[];
  tags?: unknown;
  reservations?: unknown;
}): Promise<string> {
  const root = await mkdtemp(path.join(tmpdir(), "content-repository-"));
  const entries = options?.entries ?? createValidCycleEntries();
  const tags = options?.tags ?? [
    {
      id: "content-platform",
      label: { zh: "内容平台", en: "Content platform" },
    },
  ];
  const reservations = options?.reservations ?? [
    {
      id: "product:sales-agent",
      kind: "product",
      slug: "sales-agent",
      label: "Sales Agent",
    },
  ];
  await writeFile(
    path.join(root, "tags.json"),
    `${JSON.stringify(tags, null, 2)}\n`,
  );
  await writeFile(
    path.join(root, "reserved-ids.json"),
    `${JSON.stringify(reservations, null, 2)}\n`,
  );
  for (const entry of entries) {
    const directory = path.join(root, entry.directory, entry.slug);
    await mkdir(directory, { recursive: true });
    await writeFile(
      path.join(directory, "meta.json"),
      `${JSON.stringify(entry.meta, null, 2)}\n`,
    );
    if (entry.zh !== null) {
      await writeFile(path.join(directory, "zh.mdx"), entry.zh ?? mdx("zh"));
    }
    if (entry.en !== null) {
      await writeFile(path.join(directory, "en.mdx"), entry.en ?? mdx("en"));
    }
  }
  return root;
}
```

The implementation MUST create a `mkdtemp()` directory, write valid default tags and reservations, and write every provided entry as `meta.json`, `zh.mdx`, and `en.mdx`. Use this exact valid MDX template when `zh` or `en` is not overridden:

```ts
const mdx = (locale: "zh" | "en") => `---
title: ${locale === "zh" ? "示例标题" : "Example title"}
description: ${locale === "zh" ? "示例摘要" : "Example summary"}
seo:
  title: ${locale === "zh" ? "示例 SEO" : "Example SEO"}
  description: ${locale === "zh" ? "示例搜索摘要" : "Example search summary"}
---

## ${locale === "zh" ? "示例正文" : "Example body"}

${locale === "zh" ? "这是完整的示例内容。" : "This is complete example content."}
`;
```

The writer MUST skip a locale file when its value is `null`; `undefined` uses
the valid default above. Export this complete baseline factory from the same
file:

```ts
export function createValidCycleEntries(): FixtureEntry[] {
  const shared = {
    schemaVersion: 1,
    status: "published",
    createdAt: "2026-07-24",
    updatedAt: "2026-07-25",
    tags: ["content-platform"],
  };
  return [
    {
      directory: "articles",
      slug: "example",
      meta: {
        ...shared,
        id: "article:example",
        slug: "example",
        relatedIds: ["research:example"],
        category: "architecture",
        readingMinutes: 5,
        technologies: ["TypeScript"],
        technicalContext: { zh: "示例上下文。", en: "Example context." },
      },
    },
    {
      directory: "research",
      slug: "example",
      meta: {
        ...shared,
        id: "research:example",
        slug: "example",
        relatedIds: ["product:example"],
        stage: "active",
        timeline: [
          {
            id: "baseline",
            date: "2026-07-24",
            title: { zh: "基线", en: "Baseline" },
            summary: { zh: "建立基线。", en: "Establish a baseline." },
          },
        ],
        experiments: [
          {
            id: "experiment-a",
            status: "inconclusive",
            startedAt: "2026-07-24",
            endedAt: "2026-07-25",
            title: { zh: "实验 A", en: "Experiment A" },
            method: { zh: "比较结果。", en: "Compare results." },
            result: { zh: "证据不足。", en: "Evidence is insufficient." },
          },
        ],
        references: [
          {
            id: "schema",
            url: "https://schema.org/",
            title: { zh: "Schema.org", en: "Schema.org" },
          },
        ],
        conclusions: { zh: ["继续测量。"], en: ["Continue measuring."] },
      },
    },
    {
      directory: "products",
      slug: "example",
      meta: {
        ...shared,
        id: "product:example",
        slug: "example",
        relatedIds: ["article:example"],
        stage: "alpha",
        architecture: { zh: "静态架构。", en: "Static architecture." },
        versions: [
          {
            version: "foundation-1",
            releasedAt: "2026-07-25",
            notes: { zh: "建立基线。", en: "Establish the baseline." },
          },
        ],
        capabilities: [
          {
            id: "validation",
            title: { zh: "校验", en: "Validation" },
            description: { zh: "校验内容。", en: "Validates content." },
          },
        ],
        limitations: [
          {
            id: "reference-only",
            title: { zh: "仅供参考", en: "Reference only" },
            description: { zh: "不是线上服务。", en: "Not an online service." },
          },
        ],
      },
    },
  ];
}
```

- [ ] **Step 3: Write failing repository tests**

Create `tests/integration/content-repository.test.ts`. Build a three-entry cycle and focused mutations:

```ts
import { describe, expect, it } from "vitest";
import { articleContentDefinition } from "@/features/engineering";
import { productContentDefinition } from "@/features/products";
import { researchContentDefinition } from "@/features/research";
import { ContentValidationError } from "@/lib/content/errors";
import { loadContentRepository } from "@/lib/content/repository";
import {
  createValidCycleEntries,
  writeContentFixture,
} from "@/tests/fixtures/content-fixture";

const definitions = [
  articleContentDefinition,
  researchContentDefinition,
  productContentDefinition,
];

function mutate(
  change: (entries: ReturnType<typeof createValidCycleEntries>) => void,
) {
  const entries = structuredClone(createValidCycleEntries());
  change(entries);
  return entries;
}

const validCycleEntries = createValidCycleEntries();
const selfRelationEntries = mutate((entries) => {
  entries[0].meta.relatedIds = ["article:example"];
});
const missingRelationEntries = mutate((entries) => {
  entries[0].meta.relatedIds = ["research:missing"];
});
const publicToDraftEntries = mutate((entries) => {
  entries[1].meta.status = "draft";
});
const reservedConflictEntries = mutate((entries) => {
  entries[2].meta.id = "product:sales-agent";
  entries[2].meta.slug = "sales-agent";
  entries[2].slug = "sales-agent";
});
const reversedDateEntries = mutate((entries) => {
  entries[0].meta.createdAt = "2026-07-25";
  entries[0].meta.updatedAt = "2026-07-24";
});
const invalidAggregateEntries = mutate((entries) => {
  entries[0].en = null;
  entries[0].meta.tags = ["unknown-tag"];
  entries[1].meta.id = "article:example";
});

async function expectCode(
  root: string,
  code: ContentValidationError["issues"][number]["code"],
) {
  await expect(loadContentRepository({ root, definitions })).rejects.toMatchObject({
    issues: expect.arrayContaining([expect.objectContaining({ code })]),
  });
}

describe("content repository", () => {
  it("loads a valid cross-domain relation cycle deterministically", async () => {
    const root = await writeContentFixture({ entries: validCycleEntries });
    const repository = await loadContentRepository({ root, definitions });
    expect(repository.all.map((entry) => entry.meta.id)).toEqual([
      "article:example",
      "product:example",
      "research:example",
    ]);
    expect(repository.publicEntries).toHaveLength(3);
  });

  it("aggregates missing locale, duplicate id, and unknown tag issues", async () => {
    const root = await writeContentFixture({
      entries: invalidAggregateEntries,
    });
    await expect(loadContentRepository({ root, definitions })).rejects.toMatchObject({
      issues: expect.arrayContaining([
        expect.objectContaining({ code: "CONTENT_LOCALE_MISSING" }),
        expect.objectContaining({ code: "CONTENT_ID_DUPLICATE" }),
        expect.objectContaining({ code: "CONTENT_TAG_UNKNOWN" }),
      ]),
    });
  });

  it.each([
    ["self relation", selfRelationEntries, "CONTENT_RELATION_SELF"],
    ["missing relation", missingRelationEntries, "CONTENT_RELATION_MISSING"],
    ["public-to-draft relation", publicToDraftEntries, "CONTENT_RELATION_NOT_PUBLIC"],
    ["reserved id", reservedConflictEntries, "CONTENT_RESERVED_CONFLICT"],
    ["updated before created", reversedDateEntries, "CONTENT_DATE_ORDER_INVALID"],
  ] as const)("rejects %s", async (_, entries, code) => {
    await expectCode(await writeContentFixture({ entries }), code);
  });
});
```

- [ ] **Step 4: Run the integration test and verify the red state**

Run:

```bash
pnpm vitest run tests/integration/content-repository.test.ts
```

Expected: FAIL because `loadContentRepository` does not exist.

- [ ] **Step 5: Implement repository discovery and local validation**

Create `lib/content/repository.ts` with:

```ts
export async function loadContentRepository({
  root,
  definitions,
}: {
  root: string;
  definitions: readonly ContentDomainDefinition[];
}): Promise<ContentRepository>;
```

Implementation order:

1. Parse `tags.json` and `reserved-ids.json` with the shared schemas.
2. For each definition, list only child directories under its configured directory and sort names.
3. Require `meta.json`, `zh.mdx`, and `en.mdx`; missing locale files add `CONTENT_LOCALE_MISSING`.
4. Parse JSON and pass it to the injected domain schema; Zod issues become `CONTENT_SCHEMA_INVALID` with their field path.
5. Require directory name to equal `meta.slug`.
6. Add `CONTENT_DATE_ORDER_INVALID` when `updatedAt < createdAt`.
7. Parse both sources with `parseLocaleSource`.
8. Retain an entry only when meta and both sources are valid, but continue collecting all other issues.

Use `Promise.all` only after sorting inputs, and sort final entries by `id` so error and repository order stay deterministic.

- [ ] **Step 6: Implement global validation and repository indexes**

In the same module:

1. Detect duplicate IDs globally.
2. Detect duplicate slugs per kind.
3. Detect any active ID or `{kind, slug}` collision with `reserved-ids.json`.
4. Require every tag to exist in `tags.json`.
5. Reject self-relations.
6. Require every relation target to exist.
7. Reject a `published` or `archived` source that points to `draft`.
8. Allow directed cycles.
9. Throw one `ContentValidationError` after all checks if any issue exists.
10. Build the tag map from `tags.json`, then return:

```ts
const byId = new Map(entries.map((entry) => [entry.meta.id, entry]));
const tags = new Map(tagRegistry.map((tag) => [tag.id, tag.label]));
const publicEntries = entries
  .filter((entry) => entry.meta.status !== "draft")
  .sort(
    (left, right) =>
      right.meta.updatedAt.localeCompare(left.meta.updatedAt) ||
      left.meta.id.localeCompare(right.meta.id),
  );
return { all: entries, publicEntries, byId, tags };
```

- [ ] **Step 7: Run repository tests and all content units**

Run:

```bash
pnpm vitest run tests/unit/content-base-schema.test.ts tests/unit/content-domain-schema.test.ts tests/unit/content-source.test.ts tests/integration/content-repository.test.ts
pnpm typecheck
```

Expected: all four files pass and TypeScript exits 0.

- [ ] **Step 8: Commit the repository**

```bash
git add vitest.config.ts lib/content/repository.ts tests/fixtures/content-fixture.ts tests/integration/content-repository.test.ts
git commit -m "feat: build validated content repository"
```

---

### Task 5: Add valid bilingual content, public queries, and the build gate

**Files:**

- Modify: `package.json`
- Modify: `pnpm-lock.yaml`
- Create: `content/tags.json`
- Create: `content/reserved-ids.json`
- Create: `content/articles/validated-content-graph/meta.json`
- Create: `content/articles/validated-content-graph/zh.mdx`
- Create: `content/articles/validated-content-graph/en.mdx`
- Create: `content/articles/draft-validation-notes/meta.json`
- Create: `content/articles/draft-validation-notes/zh.mdx`
- Create: `content/articles/draft-validation-notes/en.mdx`
- Create: `content/research/retrieval-quality-evaluation/meta.json`
- Create: `content/research/retrieval-quality-evaluation/zh.mdx`
- Create: `content/research/retrieval-quality-evaluation/en.mdx`
- Create: `content/products/bilingual-content-platform/meta.json`
- Create: `content/products/bilingual-content-platform/zh.mdx`
- Create: `content/products/bilingual-content-platform/en.mdx`
- Create: `lib/content/project-repository.ts`
- Create: `lib/content/queries.ts`
- Create: `lib/content/index.ts`
- Create: `features/engineering/queries.ts`
- Create: `features/engineering/body.ts`
- Modify: `features/engineering/index.ts`
- Create: `features/research/queries.ts`
- Create: `features/research/body.ts`
- Modify: `features/research/index.ts`
- Create: `features/products/queries.ts`
- Create: `features/products/body.ts`
- Modify: `features/products/index.ts`
- Create: `scripts/check-content.ts`
- Modify: `tests/integration/content-repository.test.ts`

**Interfaces:**

- Produces `getProjectContentRepository(): Promise<ContentRepository>`.
- Produces `localizeEntry`, `getAllContent`, `getContentBySlug`, `getRelatedContent`, and `getStaticContentParams`.
- Domain query signatures:

```ts
getAllArticles(repository, locale): LocalizedContentEntry<ArticleMeta>[];
getArticleBySlug(repository, slug, locale): LocalizedContentEntry<ArticleMeta> | null;
loadArticleBody(slug, locale): Promise<{ default: ComponentType }>;
```

Research and Product expose equivalent names and return their own metadata types.

- [ ] **Step 1: Write production-content query tests first**

Append to `tests/integration/content-repository.test.ts`:

```ts
import { getProjectContentRepository } from "@/lib/content/project-repository";
import {
  getAllContent,
  getContentBySlug,
  getRelatedContent,
  getStaticContentParams,
} from "@/lib/content/queries";

it("loads the checked-in content and excludes the complete bilingual draft", async () => {
  const repository = await getProjectContentRepository();
  expect(repository.all).toHaveLength(4);
  expect(repository.publicEntries).toHaveLength(3);
  expect(getAllContent(repository, "zh")).toHaveLength(3);
  expect(
    getContentBySlug(repository, "article", "draft-validation-notes", "zh"),
  ).toBeNull();
  expect(getStaticContentParams(repository)).toHaveLength(6);
});

it("projects locale-specific fields and resolves the public cycle", async () => {
  const repository = await getProjectContentRepository();
  const article = getContentBySlug(
    repository,
    "article",
    "validated-content-graph",
    "en",
  );
  expect(article?.frontmatter.title).toBe("Building a Validated Content Graph");
  expect(article?.href).toBe("/en/engineering/validated-content-graph");
  expect(getRelatedContent(repository, article!.meta.id, "en")[0]?.kind).toBe(
    "research",
  );
});
```

- [ ] **Step 2: Run the focused tests and verify the red state**

Run:

```bash
pnpm vitest run tests/integration/content-repository.test.ts
```

Expected: FAIL because production content and query modules do not exist.

- [ ] **Step 3: Add governed tags and reserved IDs**

Create `content/tags.json`:

```json
[
  { "id": "architecture", "label": { "zh": "架构", "en": "Architecture" } },
  { "id": "bilingual", "label": { "zh": "双语", "en": "Bilingual" } },
  { "id": "content-platform", "label": { "zh": "内容平台", "en": "Content platform" } },
  { "id": "evaluation", "label": { "zh": "评估", "en": "Evaluation" } },
  { "id": "retrieval", "label": { "zh": "检索", "en": "Retrieval" } }
]
```

Create `content/reserved-ids.json`:

```json
[
  {
    "id": "product:enterprise-rag-assistant",
    "kind": "product",
    "slug": "enterprise-rag-assistant",
    "label": "RAG Enterprise Knowledge Assistant"
  },
  {
    "id": "product:sales-agent",
    "kind": "product",
    "slug": "sales-agent",
    "label": "Sales Agent"
  }
]
```

- [ ] **Step 4: Add the public Article and complete bilingual draft**

Create `content/articles/validated-content-graph/meta.json`:

```json
{
  "schemaVersion": 1,
  "id": "article:validated-content-graph",
  "slug": "validated-content-graph",
  "status": "published",
  "createdAt": "2026-07-25",
  "updatedAt": "2026-07-25",
  "tags": ["architecture", "content-platform", "bilingual"],
  "relatedIds": ["research:retrieval-quality-evaluation"],
  "category": "architecture",
  "readingMinutes": 8,
  "technologies": ["Next.js", "TypeScript", "Zod"],
  "technicalContext": {
    "zh": "这个示例展示文件发现、schema 校验与稳定 ID 关联如何组成构建期内容边界。",
    "en": "This example shows how file discovery, schema validation, and stable-ID relations form a build-time content boundary."
  }
}
```

Create `zh.mdx`:

```mdx
---
title: 构建可校验的内容关系图
description: 一个仅用于演示稳定 ID、双语配对和构建期关系校验的仓库示例。
seo:
  title: 构建可校验的内容关系图
  description: 使用稳定 ID 与构建期校验维护版本化内容关系。
---

## 内容说明

这是一份仓库内参考内容，不描述线上服务或个人项目成果。

## 为什么使用稳定 ID

标题和 URL 可以调整，关联关系仍然通过稳定 ID 指向同一实体。

## 构建期检查

内容进入公开索引前必须完成双语配对、字段校验和关系完整性检查。
```

Create `en.mdx`:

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

## Why stable IDs

Titles and URLs may change while relations continue to identify the same entity.

## Build-time checks

Content must pass locale pairing, field validation, and relation integrity checks before entering the public index.
```

Create `content/articles/draft-validation-notes/meta.json`:

```json
{
  "schemaVersion": 1,
  "id": "article:draft-validation-notes",
  "slug": "draft-validation-notes",
  "status": "draft",
  "createdAt": "2026-07-25",
  "updatedAt": "2026-07-25",
  "tags": ["content-platform"],
  "relatedIds": ["article:validated-content-graph"],
  "category": "platform",
  "readingMinutes": 3,
  "technologies": ["TypeScript"],
  "technicalContext": {
    "zh": "这个完整双语草稿用于证明草稿过滤，而不是待补全内容。",
    "en": "This complete bilingual draft proves draft filtering rather than representing incomplete content."
  }
}
```

Create its `zh.mdx` and `en.mdx` with this exact content:

```mdx
---
title: 内容校验草稿笔记
description: 用于验证完整草稿仍不会进入公开输出。
seo:
  title: 内容校验草稿笔记
  description: 完整双语草稿过滤示例。
---

## 草稿说明

这份完整双语内容保持草稿状态，只用于自动化验证。
```

```mdx
---
title: Draft Content Validation Notes
description: Verifies that a complete draft still remains outside public output.
seo:
  title: Draft Content Validation Notes
  description: Complete bilingual draft-filtering example.
---

## Draft note

This complete bilingual entry remains a draft and exists only for automated verification.
```

- [ ] **Step 5: Add the public Research and Product**

Create `content/research/retrieval-quality-evaluation/meta.json`:

```json
{
  "schemaVersion": 1,
  "id": "research:retrieval-quality-evaluation",
  "slug": "retrieval-quality-evaluation",
  "status": "published",
  "createdAt": "2026-07-25",
  "updatedAt": "2026-07-25",
  "tags": ["evaluation", "retrieval"],
  "relatedIds": ["product:bilingual-content-platform"],
  "stage": "active",
  "timeline": [
    {
      "id": "baseline-defined",
      "date": "2026-07-25",
      "title": { "zh": "定义评估基线", "en": "Define the evaluation baseline" },
      "summary": {
        "zh": "建立一个可重复的小型检索评估示例。",
        "en": "Establish a small, repeatable retrieval-evaluation example."
      }
    }
  ],
  "experiments": [
    {
      "id": "small-query-set",
      "status": "inconclusive",
      "startedAt": "2026-07-25",
      "endedAt": "2026-07-25",
      "title": { "zh": "小型查询集", "en": "Small query set" },
      "method": {
        "zh": "比较少量示例查询的候选结果。",
        "en": "Compare candidate results for a small example query set."
      },
      "result": {
        "zh": "样本不足，结果不用于推断真实性能。",
        "en": "The sample is insufficient and does not support a real performance claim."
      }
    }
  ],
  "references": [
    {
      "id": "schema-scholarly-article",
      "url": "https://schema.org/ScholarlyArticle",
      "title": {
        "zh": "Schema.org ScholarlyArticle",
        "en": "Schema.org ScholarlyArticle"
      }
    }
  ],
  "conclusions": {
    "zh": ["评估必须记录问题、方法、证据限制和阶段性结论。"],
    "en": ["Evaluation must record the question, method, evidence limits, and interim conclusion."]
  }
}
```

Create its Chinese and English MDX:

```mdx
---
title: 检索质量评估方法
description: 一份展示时间线、实验、证据限制与阶段性结论的研究内容示例。
seo:
  title: 检索质量评估方法
  description: 以结构化研究记录演示检索质量评估。
---

## 方法说明

这是方法结构示例，不代表真实系统的性能结果。

## 研究问题

如何让检索评估过程可重复、可审查，并明确表达证据限制？

## 当前结论

小样本只能验证记录方法，不能支持生产性能声明。
```

```mdx
---
title: Evaluating Retrieval Quality
description: A research-content example covering timelines, experiments, evidence limits, and interim conclusions.
seo:
  title: Evaluating Retrieval Quality
  description: Demonstrate retrieval-quality evaluation with a structured research record.
---

## Method note

This is a method-structure example, not a performance result for a real system.

## Research question

How can retrieval evaluation remain repeatable, reviewable, and explicit about evidence limits?

## Current conclusion

A small sample can verify the recording method but cannot support a production performance claim.
```

Create `content/products/bilingual-content-platform/meta.json`:

```json
{
  "schemaVersion": 1,
  "id": "product:bilingual-content-platform",
  "slug": "bilingual-content-platform",
  "status": "published",
  "createdAt": "2026-07-25",
  "updatedAt": "2026-07-25",
  "tags": ["content-platform", "bilingual"],
  "relatedIds": ["article:validated-content-graph"],
  "stage": "alpha",
  "architecture": {
    "zh": "版本化 JSON 与双语 MDX 经过统一构建期校验，再提供静态查询和渲染数据。",
    "en": "Versioned JSON and bilingual MDX pass one build-time validator before exposing static query and rendering data."
  },
  "versions": [
    {
      "version": "foundation-1",
      "releasedAt": "2026-07-25",
      "notes": {
        "zh": "建立共享 schema、双语配对与关系解析参考。",
        "en": "Establishes the shared-schema, locale-pairing, and relation-resolution reference."
      }
    }
  ],
  "capabilities": [
    {
      "id": "bilingual-validation",
      "title": { "zh": "双语校验", "en": "Bilingual validation" },
      "description": {
        "zh": "中文与英文必须同时完整。",
        "en": "Chinese and English must both be complete."
      }
    },
    {
      "id": "relation-resolution",
      "title": { "zh": "关系解析", "en": "Relation resolution" },
      "description": {
        "zh": "使用稳定 ID 解析跨领域关联。",
        "en": "Resolves cross-domain relations with stable IDs."
      }
    }
  ],
  "limitations": [
    {
      "id": "no-cms",
      "title": { "zh": "无在线编辑器", "en": "No online editor" },
      "description": {
        "zh": "内容通过 Git 与本地命令管理。",
        "en": "Content is managed through Git and local commands."
      }
    },
    {
      "id": "reference-only",
      "title": { "zh": "仅供参考", "en": "Reference only" },
      "description": {
        "zh": "该条目不代表独立部署的线上产品。",
        "en": "This entry does not represent an independently deployed online product."
      }
    }
  ]
}
```

Create its Chinese and English MDX:

```mdx
---
title: 双语内容平台参考实现
description: 展示版本化内容、双语校验、草稿隔离与稳定关联的参考条目。
seo:
  title: 双语内容平台参考实现
  description: 一个不包含线上服务声明的内容平台参考条目。
---

## 参考说明

这是仓库内部的参考产品内容，不是客户案例，也不提供外部演示。

## 能力边界

它说明 schema、双语配对、关系解析和静态输出如何组合。

## 已知限制

它不包含 CMS、数据库、账户系统或远端内容执行。
```

```mdx
---
title: Bilingual Content Platform Reference
description: A reference entry for versioned content, bilingual validation, draft isolation, and stable relations.
seo:
  title: Bilingual Content Platform Reference
  description: A content-platform reference entry with no online-service claim.
---

## Reference note

This is repository reference product content, not a customer case study or an external demo.

## Capability boundary

It explains how schemas, locale pairing, relation resolution, and static output fit together.

## Known limitations

It includes no CMS, database, account system, or remote content execution.
```

- [ ] **Step 6: Implement generic project queries**

Create `lib/content/queries.ts` with these behaviors:

```ts
export function localizeEntry(
  entry: ParsedContentEntry,
  locale: ContentLocale,
): LocalizedContentEntry {
  const route =
    entry.kind === "article"
      ? "engineering"
      : entry.kind === "research"
        ? "research"
        : "products";
  return {
    kind: entry.kind,
    meta: entry.meta,
    locale,
    frontmatter: entry.sources[locale].frontmatter,
    body: entry.sources[locale].body,
    href: `/${locale}/${route}/${entry.meta.slug}`,
  };
}

export function getAllContent(
  repository: ContentRepository,
  locale: ContentLocale,
) {
  return repository.publicEntries.map((entry) => localizeEntry(entry, locale));
}

export function getContentBySlug(
  repository: ContentRepository,
  kind: ContentKind,
  slug: string,
  locale: ContentLocale,
) {
  const entry = repository.publicEntries.find(
    (candidate) =>
      candidate.kind === kind && candidate.meta.slug === slug,
  );
  return entry ? localizeEntry(entry, locale) : null;
}

export function getRelatedContent(
  repository: ContentRepository,
  id: string,
  locale: ContentLocale,
) {
  const source = repository.byId.get(id);
  if (!source) return [];
  return source.meta.relatedIds.flatMap((relatedId) => {
    const target = repository.byId.get(relatedId);
    return target && target.meta.status !== "draft"
      ? [localizeEntry(target, locale)]
      : [];
  });
}

export function getStaticContentParams(repository: ContentRepository) {
  return repository.publicEntries.flatMap((entry) =>
    contentLocales.map((locale) => ({
      locale,
      slug: entry.meta.slug,
      kind: entry.kind,
    })),
  );
}
```

Import `ContentKind`, `ContentLocale`, `ContentRepository`,
`LocalizedContentEntry`, `ParsedContentEntry`, and `contentLocales` from
`types.ts` at the top of the module.

Create `lib/content/project-repository.ts`:

```ts
import path from "node:path";
import { articleContentDefinition } from "@/features/engineering";
import { productContentDefinition } from "@/features/products";
import { researchContentDefinition } from "@/features/research";
import { loadContentRepository } from "./repository";

let projectRepository: ReturnType<typeof loadContentRepository> | undefined;

export function getProjectContentRepository() {
  projectRepository ??= loadContentRepository({
    root: path.join(process.cwd(), "content"),
    definitions: [
      articleContentDefinition,
      researchContentDefinition,
      productContentDefinition,
    ],
  });
  return projectRepository;
}
```

Create `lib/content/index.ts` exporting public types, errors, project repository,
query functions, `parseContentLocale` from `base-schema.ts`, and, after Task 7,
the SEO/site-URL functions. Do not export `node:fs` helpers to Client
Components.

- [ ] **Step 7: Implement domain query wrappers and body loaders**

For each feature, create typed wrappers that delegate to generic queries and narrow by kind. Example `features/engineering/queries.ts`:

```ts
import { getAllContent, getContentBySlug } from "@/lib/content/queries";
import type {
  ContentLocale,
  ContentRepository,
  LocalizedContentEntry,
} from "@/lib/content/types";
import type { ArticleMeta } from "./content-schema";

export function getAllArticles(
  repository: ContentRepository,
  locale: ContentLocale,
): LocalizedContentEntry<ArticleMeta>[] {
  return getAllContent(repository, locale).filter(
    (entry): entry is LocalizedContentEntry<ArticleMeta> =>
      entry.kind === "article",
  );
}

export function getArticleBySlug(
  repository: ContentRepository,
  slug: string,
  locale: ContentLocale,
) {
  return getContentBySlug(repository, "article", slug, locale) as
    | LocalizedContentEntry<ArticleMeta>
    | null;
}
```

Create `features/engineering/body.ts`:

```ts
import type { ContentLocale } from "@/lib/content/types";
import { articleContentDefinition } from "./content-schema";

export const loadArticleBody = (slug: string, locale: ContentLocale) =>
  articleContentDefinition.loadBody(slug, locale);
```

Create `features/research/queries.ts`:

```ts
import { getAllContent, getContentBySlug } from "@/lib/content/queries";
import type {
  ContentLocale,
  ContentRepository,
  LocalizedContentEntry,
} from "@/lib/content/types";
import type { ResearchMeta } from "./content-schema";

export function getAllResearch(
  repository: ContentRepository,
  locale: ContentLocale,
): LocalizedContentEntry<ResearchMeta>[] {
  return getAllContent(repository, locale).filter(
    (entry): entry is LocalizedContentEntry<ResearchMeta> =>
      entry.kind === "research",
  );
}

export function getResearchBySlug(
  repository: ContentRepository,
  slug: string,
  locale: ContentLocale,
) {
  return getContentBySlug(repository, "research", slug, locale) as
    | LocalizedContentEntry<ResearchMeta>
    | null;
}
```

Create `features/products/queries.ts`:

```ts
import { getAllContent, getContentBySlug } from "@/lib/content/queries";
import type {
  ContentLocale,
  ContentRepository,
  LocalizedContentEntry,
} from "@/lib/content/types";
import type { ProductMeta } from "./content-schema";

export function getAllProducts(
  repository: ContentRepository,
  locale: ContentLocale,
): LocalizedContentEntry<ProductMeta>[] {
  return getAllContent(repository, locale).filter(
    (entry): entry is LocalizedContentEntry<ProductMeta> =>
      entry.kind === "product",
  );
}

export function getProductBySlug(
  repository: ContentRepository,
  slug: string,
  locale: ContentLocale,
) {
  return getContentBySlug(repository, "product", slug, locale) as
    | LocalizedContentEntry<ProductMeta>
    | null;
}
```

Create `body.ts` in each feature:

```ts
// features/research/body.ts
import type { ContentLocale } from "@/lib/content/types";
import { researchContentDefinition } from "./content-schema";

export const loadResearchBody = (slug: string, locale: ContentLocale) =>
  researchContentDefinition.loadBody(slug, locale);
```

```ts
// features/products/body.ts
import type { ContentLocale } from "@/lib/content/types";
import { productContentDefinition } from "./content-schema";

export const loadProductBody = (slug: string, locale: ContentLocale) =>
  productContentDefinition.loadBody(slug, locale);
```

Each feature `index.ts` exports its schema/type/definition, both query
functions, and body loader. It exports no filesystem parser or repository
internals.

- [ ] **Step 8: Add the build-time content command**

Create `scripts/check-content.ts`:

```ts
import path from "node:path";
import { articleContentDefinition } from "../features/engineering";
import { productContentDefinition } from "../features/products";
import { researchContentDefinition } from "../features/research";
import { loadContentRepository } from "../lib/content/repository";

const repository = await loadContentRepository({
  root: path.join(process.cwd(), "content"),
  definitions: [
    articleContentDefinition,
    researchContentDefinition,
    productContentDefinition,
  ],
});

console.log(
  `Content valid: ${repository.all.length} entries, ${repository.publicEntries.length} public`,
);
```

Change package scripts:

```json
"content:check": "tsx scripts/check-content.ts",
"build": "pnpm content:check && next build",
"check": "pnpm content:check && pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm test:e2e && pnpm build && pnpm run audit"
```

The intentional second `content:check` inside `pnpm check` proves both the direct command and the build gate consume the same implementation.

- [ ] **Step 9: Verify production content and queries**

Run:

```bash
pnpm content:check
pnpm vitest run tests/integration/content-repository.test.ts
pnpm typecheck
```

Expected:

```text
Content valid: 4 entries, 3 public
```

All integration tests pass and TypeScript exits 0.

- [ ] **Step 10: Commit checked content and queries**

```bash
git add package.json pnpm-lock.yaml content lib/content features scripts/check-content.ts tests/integration/content-repository.test.ts
git commit -m "feat: add bilingual content catalog"
```

---

### Task 6: Configure MDX and render static localized detail routes

**Files:**

- Modify: `next.config.ts`
- Create: `mdx-components.tsx`
- Create: `components/content/ContentDetail.tsx`
- Create: `tests/component/content-detail.test.tsx`
- Create: `app/[locale]/engineering/[slug]/page.tsx`
- Create: `app/[locale]/research/[slug]/page.tsx`
- Create: `app/[locale]/products/[slug]/page.tsx`

**Interfaces:**

- Consumes domain query/body interfaces and `getProjectContentRepository`.
- Produces six public example pages and 404 behavior for invalid locale, slug, or draft.
- `ContentDetail` receives one localized entry, related entries, and a compiled body component.
- Metadata remains for Task 7; route Task 6 focuses on static params and semantic rendering.

- [ ] **Step 1: Configure official MDX compilation**

Change `next.config.ts`:

```ts
import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
};

const withMDX = createMDX({
  extension: /\.mdx?$/,
  options: {
    remarkPlugins: ["remark-frontmatter"],
  },
});

export default withMDX(nextConfig);
```

Create `mdx-components.tsx`:

```tsx
import type { MDXComponents } from "mdx/types";

export function useMDXComponents(
  components: MDXComponents,
): MDXComponents {
  return { ...components };
}
```

- [ ] **Step 2: Write the failing shared-detail component test**

Create `tests/component/content-detail.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ContentDetail } from "@/components/content/ContentDetail";

const entry = {
  kind: "article" as const,
  locale: "en" as const,
  href: "/en/engineering/example",
  frontmatter: {
    title: "Example article",
    description: "Example summary",
    seo: { title: "Example SEO", description: "Example SEO summary" },
  },
  body: "# Body",
  meta: {
    schemaVersion: 1 as const,
    id: "article:example",
    slug: "example",
    status: "archived" as const,
    createdAt: "2026-07-24",
    updatedAt: "2026-07-25",
    tags: ["architecture"],
    relatedIds: ["research:example"],
  },
};

describe("ContentDetail", () => {
  it("renders locale, archive state, dates, body, and related links", () => {
    render(
      <ContentDetail
        entry={entry}
        related={[
          {
            ...entry,
            kind: "research",
            href: "/en/research/example",
            frontmatter: { ...entry.frontmatter, title: "Related research" },
          },
        ]}
        Body={() => <p>Compiled MDX body</p>}
      />,
    );
    expect(screen.getByRole("article")).toHaveAttribute("lang", "en");
    expect(screen.getByRole("heading", { level: 1, name: "Example article" })).toBeInTheDocument();
    expect(screen.getByText("Archived")).toBeInTheDocument();
    expect(screen.getByText("Compiled MDX body")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Related research" })).toHaveAttribute(
      "href",
      "/en/research/example",
    );
  });
});
```

- [ ] **Step 3: Run the component test and verify the red state**

Run:

```bash
pnpm vitest run tests/component/content-detail.test.tsx
```

Expected: FAIL because `ContentDetail` does not exist.

- [ ] **Step 4: Implement the semantic detail component**

Create `components/content/ContentDetail.tsx` exactly as a hook-free Server
Component:

```tsx
import Link from "next/link";
import type { ComponentType } from "react";
import { Container } from "@/components/ui/Container";
import { Surface } from "@/components/ui/Surface";
import type {
  BaseContentMeta,
  ContentLocale,
  LocalizedContentEntry,
} from "@/lib/content/types";

const labels = {
  zh: {
    kinds: { article: "工程文章", research: "研究记录", product: "产品记录" },
    archived: "已归档",
    created: "创建",
    updated: "更新",
    related: "相关内容",
  },
  en: {
    kinds: { article: "Engineering article", research: "Research record", product: "Product record" },
    archived: "Archived",
    created: "Created",
    updated: "Updated",
    related: "Related content",
  },
} as const satisfies Record<ContentLocale, object>;

export function ContentDetail({
  entry,
  related,
  Body,
}: {
  entry: LocalizedContentEntry<BaseContentMeta>;
  related: readonly LocalizedContentEntry<BaseContentMeta>[];
  Body: ComponentType;
}) {
  const copy = labels[entry.locale];
  return (
    <Container className="py-[var(--space-section)]">
      <article
        lang={entry.locale === "zh" ? "zh-CN" : "en"}
        className="mx-auto max-w-[72ch]"
      >
        <Surface as="section" shadow className="p-6 sm:p-8">
          <header>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent-text">
              {copy.kinds[entry.kind]}
            </p>
            <h1 className="mt-4 font-display text-4xl leading-tight sm:text-6xl">
              {entry.frontmatter.title}
            </h1>
            <p className="mt-5 text-lg leading-8 text-muted">
              {entry.frontmatter.description}
            </p>
            {entry.meta.status === "archived" ? (
              <p className="mt-4 font-mono text-xs text-accent-text">
                {copy.archived}
              </p>
            ) : null}
            <dl className="mt-6 grid gap-3 border-t border-border pt-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted">{copy.created}</dt>
                <dd>
                  <time dateTime={entry.meta.createdAt}>{entry.meta.createdAt}</time>
                </dd>
              </div>
              <div>
                <dt className="text-muted">{copy.updated}</dt>
                <dd>
                  <time dateTime={entry.meta.updatedAt}>{entry.meta.updatedAt}</time>
                </dd>
              </div>
            </dl>
          </header>
        </Surface>
        <div className="content-prose py-10">
          <Body />
        </div>
        {related.length > 0 ? (
          <aside
            aria-labelledby="related-content-title"
            className="border-t border-border pt-8"
          >
            <h2 id="related-content-title" className="font-display text-3xl">
              {copy.related}
            </h2>
            <ul className="mt-4 space-y-3">
              {related.map((item) => (
                <li key={item.meta.id}>
                  <Link
                    href={item.href}
                    className="text-accent-text underline underline-offset-4"
                  >
                    {item.frontmatter.title}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        ) : null}
      </article>
    </Container>
  );
}
```

Add `.content-prose` styles to `app/globals.css` for `h1`–`h4`, `p`, lists,
links, blockquotes, tables, and inline/block code. Use only semantic token
variables already defined in the file; set paragraph/list line-height to
`1.8`, vertical flow spacing to `1.25rem`, and heading top spacing to `2.5rem`.

- [ ] **Step 5: Implement the Engineering route**

Create `app/[locale]/engineering/[slug]/page.tsx`:

```tsx
import { notFound } from "next/navigation";
import { ContentDetail } from "@/components/content/ContentDetail";
import { getArticleBySlug, loadArticleBody } from "@/features/engineering";
import {
  getProjectContentRepository,
  getRelatedContent,
  getStaticContentParams,
  parseContentLocale,
} from "@/lib/content";

export const dynamicParams = false;

type RouteProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  const repository = await getProjectContentRepository();
  return getStaticContentParams(repository)
    .filter((item) => item.kind === "article")
    .map(({ locale, slug }) => ({ locale, slug }));
}

export default async function EngineeringDetail({
  params,
}: RouteProps) {
  const { locale: localeParam, slug } = await params;
  const locale = parseContentLocale(localeParam);
  if (!locale) notFound();
  const repository = await getProjectContentRepository();
  const entry = getArticleBySlug(repository, slug, locale);
  if (!entry) notFound();
  const [{ default: Body }, related] = await Promise.all([
    loadArticleBody(slug, locale),
    Promise.resolve(getRelatedContent(repository, entry.meta.id, locale)),
  ]);
  return <ContentDetail entry={entry} related={related} Body={Body} />;
}
```

- [ ] **Step 6: Implement Research and Product routes**

Create `app/[locale]/research/[slug]/page.tsx`:

```tsx
import { notFound } from "next/navigation";
import { ContentDetail } from "@/components/content/ContentDetail";
import { getResearchBySlug, loadResearchBody } from "@/features/research";
import {
  getProjectContentRepository,
  getRelatedContent,
  getStaticContentParams,
  parseContentLocale,
} from "@/lib/content";

export const dynamicParams = false;
type RouteProps = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  const repository = await getProjectContentRepository();
  return getStaticContentParams(repository)
    .filter((item) => item.kind === "research")
    .map(({ locale, slug }) => ({ locale, slug }));
}

export default async function ResearchDetail({ params }: RouteProps) {
  const { locale: localeParam, slug } = await params;
  const locale = parseContentLocale(localeParam);
  if (!locale) notFound();
  const repository = await getProjectContentRepository();
  const entry = getResearchBySlug(repository, slug, locale);
  if (!entry) notFound();
  const [{ default: Body }, related] = await Promise.all([
    loadResearchBody(slug, locale),
    Promise.resolve(getRelatedContent(repository, entry.meta.id, locale)),
  ]);
  return <ContentDetail entry={entry} related={related} Body={Body} />;
}
```

Create `app/[locale]/products/[slug]/page.tsx`:

```tsx
import { notFound } from "next/navigation";
import { ContentDetail } from "@/components/content/ContentDetail";
import { getProductBySlug, loadProductBody } from "@/features/products";
import {
  getProjectContentRepository,
  getRelatedContent,
  getStaticContentParams,
  parseContentLocale,
} from "@/lib/content";

export const dynamicParams = false;
type RouteProps = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  const repository = await getProjectContentRepository();
  return getStaticContentParams(repository)
    .filter((item) => item.kind === "product")
    .map(({ locale, slug }) => ({ locale, slug }));
}

export default async function ProductDetail({ params }: RouteProps) {
  const { locale: localeParam, slug } = await params;
  const locale = parseContentLocale(localeParam);
  if (!locale) notFound();
  const repository = await getProjectContentRepository();
  const entry = getProductBySlug(repository, slug, locale);
  if (!entry) notFound();
  const [{ default: Body }, related] = await Promise.all([
    loadProductBody(slug, locale),
    Promise.resolve(getRelatedContent(repository, entry.meta.id, locale)),
  ]);
  return <ContentDetail entry={entry} related={related} Body={Body} />;
}
```

Do not introduce a generic route factory that hides `generateStaticParams` or the feature dependency.

- [ ] **Step 7: Verify rendering and production compilation**

Run:

```bash
pnpm vitest run tests/component/content-detail.test.tsx
pnpm typecheck
pnpm build
```

Expected: component test passes; build lists the three localized dynamic route patterns as statically generated; MDX compiles without a client-boundary error.

- [ ] **Step 8: Commit MDX rendering and routes**

```bash
git add next.config.ts mdx-components.tsx components/content app/globals.css app/[locale] tests/component/content-detail.test.tsx
git commit -m "feat: render localized content details"
```

---

### Task 7: Generate canonical metadata, sitemap, and truthful JSON-LD

**Files:**

- Modify: `app/layout.tsx`
- Modify: `app/[locale]/engineering/[slug]/page.tsx`
- Modify: `app/[locale]/research/[slug]/page.tsx`
- Modify: `app/[locale]/products/[slug]/page.tsx`
- Create: `app/sitemap.ts`
- Create: `components/content/JsonLd.tsx`
- Create: `lib/content/site-url.ts`
- Create: `lib/content/seo.ts`
- Modify: `lib/content/index.ts`
- Create: `tests/unit/content-seo.test.ts`
- Modify: `tests/component/content-detail.test.tsx`

**Interfaces:**

- Produces `getSiteUrl(env?)`, `buildContentMetadata(entry, siteUrl)`, `buildSitemapEntries(repository, siteUrl)`, and `buildStructuredData(entry, siteUrl)`.
- `getSiteUrl` defaults to localhost outside Vercel production and returns a `URL`.
- `JsonLd` escapes `<` before injecting serialized data.

- [ ] **Step 1: Write failing URL and SEO tests**

Create `tests/unit/content-seo.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import {
  buildContentMetadata,
  buildSitemapEntries,
  buildStructuredData,
} from "@/lib/content/seo";
import { getSiteUrl } from "@/lib/content/site-url";
import { validRepository, localizedArticle } from "@/tests/fixtures/content-fixture";

describe("content SEO", () => {
  it("defaults locally and requires HTTPS on Vercel production", () => {
    expect(getSiteUrl({}).href).toBe("http://localhost:3000/");
    expect(() =>
      getSiteUrl({
        VERCEL_ENV: "production",
        NEXT_PUBLIC_SITE_URL: "http://example.com",
      }),
    ).toThrow("SITE_URL_INVALID");
    expect(
      getSiteUrl({
        VERCEL_ENV: "production",
        NEXT_PUBLIC_SITE_URL: "https://example.com",
      }).href,
    ).toBe("https://example.com/");
  });

  it("builds locale-specific canonical and bidirectional alternates", () => {
    const metadata = buildContentMetadata(
      localizedArticle("en"),
      new URL("https://example.com"),
    );
    expect(metadata.alternates?.canonical).toBe(
      "https://example.com/en/engineering/validated-content-graph",
    );
    expect(metadata.alternates?.languages).toEqual({
      "zh-CN": "https://example.com/zh/engineering/validated-content-graph",
      en: "https://example.com/en/engineering/validated-content-graph",
      "x-default": "https://example.com/zh/engineering/validated-content-graph",
    });
  });

  it("emits two sitemap URLs per public entry and no draft", () => {
    const entries = buildSitemapEntries(
      validRepository(),
      new URL("https://example.com"),
    );
    expect(entries).toHaveLength(6);
    expect(entries.some((entry) => entry.url.includes("draft-validation-notes"))).toBe(false);
  });

  it("maps content kinds without inventing commercial fields", () => {
    const json = buildStructuredData(
      localizedArticle("zh"),
      new URL("https://example.com"),
    );
    expect(json["@type"]).toBe("TechArticle");
    expect(json).not.toHaveProperty("aggregateRating");
    expect(json).not.toHaveProperty("offers");
  });
});
```

Export these typed in-memory helpers from
`tests/fixtures/content-fixture.ts`; they contain no filesystem access, so SEO
tests stay unit-level:

```ts
import type { ArticleMeta } from "@/features/engineering";
import { localizeEntry } from "@/lib/content/queries";
import type {
  ContentLocale,
  ContentRepository,
  ParsedContentEntry,
} from "@/lib/content/types";

const localeSource = (locale: ContentLocale) => ({
  locale,
  file: `${locale}.mdx`,
  frontmatter: {
    title: locale === "zh" ? "构建可校验的内容关系图" : "Building a Validated Content Graph",
    description: locale === "zh" ? "示例摘要" : "Example summary",
    seo: {
      title: locale === "zh" ? "内容关系图" : "Content graph",
      description: locale === "zh" ? "搜索摘要" : "Search summary",
    },
  },
  body: locale === "zh" ? "## 正文" : "## Body",
});

const articleEntry: ParsedContentEntry<ArticleMeta> = {
  kind: "article",
  directory: "content/articles/validated-content-graph",
  metaFile: "content/articles/validated-content-graph/meta.json",
  meta: {
    schemaVersion: 1,
    id: "article:validated-content-graph",
    slug: "validated-content-graph",
    status: "published",
    createdAt: "2026-07-25",
    updatedAt: "2026-07-25",
    tags: ["content-platform"],
    relatedIds: [],
    category: "architecture",
    readingMinutes: 8,
    technologies: ["TypeScript"],
    technicalContext: { zh: "示例。", en: "Example." },
  },
  sources: { zh: localeSource("zh"), en: localeSource("en") },
};

function baseEntry(
  kind: "research" | "product" | "article",
  id: string,
  slug: string,
  status: "published" | "draft",
): ParsedContentEntry {
  return {
    kind,
    directory: `content/${kind}/${slug}`,
    metaFile: `content/${kind}/${slug}/meta.json`,
    meta: {
      schemaVersion: 1,
      id,
      slug,
      status,
      createdAt: "2026-07-25",
      updatedAt: "2026-07-25",
      tags: ["content-platform"],
      relatedIds: [],
    },
    sources: { zh: localeSource("zh"), en: localeSource("en") },
  };
}

export function validRepository(): ContentRepository {
  const publicEntries: ParsedContentEntry[] = [
    articleEntry,
    baseEntry("research", "research:example", "example", "published"),
    baseEntry("product", "product:example", "example", "published"),
  ];
  const draft = baseEntry(
    "article",
    "article:draft-validation-notes",
    "draft-validation-notes",
    "draft",
  );
  const all = [...publicEntries, draft];
  return {
    all,
    publicEntries,
    byId: new Map(all.map((entry) => [entry.meta.id, entry])),
    tags: new Map([
      ["content-platform", { zh: "内容平台", en: "Content platform" }],
    ]),
  };
}

export function localizedArticle(locale: ContentLocale) {
  return localizeEntry(articleEntry, locale) as ReturnType<
    typeof localizeEntry
  > & { meta: ArticleMeta };
}
```

- [ ] **Step 2: Run the SEO test and verify the red state**

Run:

```bash
pnpm vitest run tests/unit/content-seo.test.ts
```

Expected: FAIL because the SEO modules do not exist.

- [ ] **Step 3: Implement environment-aware site URL validation**

Create `lib/content/site-url.ts`:

```ts
import { ContentValidationError } from "./errors";

type SiteEnvironment = Partial<
  Pick<NodeJS.ProcessEnv, "NEXT_PUBLIC_SITE_URL" | "VERCEL_ENV">
>;

export function getSiteUrl(environment: SiteEnvironment = process.env): URL {
  const raw = environment.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throwSiteUrl(raw, "Site URL must be absolute");
  }
  if (environment.VERCEL_ENV === "production" && url.protocol !== "https:") {
    throwSiteUrl(raw, "Vercel production site URL must use HTTPS");
  }
  return url;
}

function throwSiteUrl(value: string, message: string): never {
  throw new ContentValidationError([
    { code: "SITE_URL_INVALID", file: "environment", path: "NEXT_PUBLIC_SITE_URL", message: `${message}: ${value}` },
  ]);
}
```

- [ ] **Step 4: Implement metadata, sitemap, and structured data transforms**

Create `lib/content/seo.ts` using this implementation:

```ts
import type { Metadata, MetadataRoute } from "next";
import { contentLocales, type ContentLocale, type ContentRepository, type LocalizedContentEntry } from "./types";
import { localizeEntry } from "./queries";

function absolute(siteUrl: URL, href: string) {
  return new URL(href, siteUrl).href;
}

function localizedHref(entry: LocalizedContentEntry, locale: ContentLocale) {
  return entry.href.replace(/^\/(zh|en)\//, `/${locale}/`);
}

function alternates(entry: LocalizedContentEntry, siteUrl: URL) {
  const zh = absolute(siteUrl, localizedHref(entry, "zh"));
  const en = absolute(siteUrl, localizedHref(entry, "en"));
  return { "zh-CN": zh, en, "x-default": zh };
}

export function buildContentMetadata(
  entry: LocalizedContentEntry,
  siteUrl: URL,
): Metadata {
  const url = absolute(siteUrl, entry.href);
  const shared = {
    title: entry.frontmatter.seo.title,
    description: entry.frontmatter.seo.description,
    url,
    locale: entry.locale === "zh" ? "zh_CN" : "en",
  };
  return {
    title: entry.frontmatter.seo.title,
    description: entry.frontmatter.seo.description,
    alternates: {
      canonical: url,
      languages: alternates(entry, siteUrl),
    },
    robots: { index: true, follow: true },
    openGraph:
      entry.kind === "product"
        ? { ...shared, type: "website" }
        : {
            ...shared,
            type: "article",
            publishedTime: entry.meta.createdAt,
            modifiedTime: entry.meta.updatedAt,
          },
  };
}

export function buildSitemapEntries(
  repository: ContentRepository,
  siteUrl: URL,
): MetadataRoute.Sitemap {
  return repository.publicEntries.flatMap((entry) =>
    contentLocales.map((locale) => {
      const localized = localizeEntry(entry, locale);
      return {
        url: absolute(siteUrl, localized.href),
        lastModified: localized.meta.updatedAt,
        alternates: { languages: alternates(localized, siteUrl) },
      };
    }),
  );
}

export function buildStructuredData(
  entry: LocalizedContentEntry,
  siteUrl: URL,
): Record<string, unknown> {
  const url = absolute(siteUrl, entry.href);
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type":
      entry.kind === "article"
        ? "TechArticle"
        : entry.kind === "research"
          ? "ScholarlyArticle"
          : "SoftwareApplication",
    "@id": url,
    url,
    name: entry.frontmatter.title,
    description: entry.frontmatter.description,
    inLanguage: entry.locale === "zh" ? "zh-CN" : "en",
    dateCreated: entry.meta.createdAt,
    dateModified: entry.meta.updatedAt,
    creativeWorkStatus: entry.meta.status,
    keywords: entry.meta.tags,
  };
  if (
    entry.kind === "article" &&
    "readingMinutes" in entry.meta &&
    typeof entry.meta.readingMinutes === "number"
  ) {
    data.timeRequired = `PT${entry.meta.readingMinutes}M`;
  }
  if (
    entry.kind === "product" &&
    "versions" in entry.meta &&
    Array.isArray(entry.meta.versions) &&
    entry.meta.versions.length > 0
  ) {
    const latest = entry.meta.versions.at(-1);
    if (
      latest &&
      typeof latest === "object" &&
      "version" in latest &&
      typeof latest.version === "string"
    ) {
      data.softwareVersion = latest.version;
    }
  }
  return data;
}
```

Do not add rating, offers, price, customer, user-count, or availability
fields.

- [ ] **Step 5: Implement safe JSON-LD rendering**

Create `components/content/JsonLd.tsx`:

```tsx
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replaceAll("<", "\\u003c"),
      }}
    />
  );
}
```

This application-owned serialization is allowed; the MDX policy still forbids author-controlled `dangerouslySetInnerHTML`.

- [ ] **Step 6: Wire metadata and JSON-LD into each route**

The Engineering route exports:

```ts
export async function generateMetadata({ params }: RouteProps) {
  const { locale: localeParam, slug } = await params;
  const locale = parseContentLocale(localeParam);
  if (!locale) notFound();
  const repository = await getProjectContentRepository();
  const entry = getArticleBySlug(repository, slug, locale);
  if (!entry) notFound();
  return buildContentMetadata(entry, getSiteUrl());
}
```

The Research route exports:

```ts
export async function generateMetadata({ params }: RouteProps) {
  const { locale: localeParam, slug } = await params;
  const locale = parseContentLocale(localeParam);
  if (!locale) notFound();
  const repository = await getProjectContentRepository();
  const entry = getResearchBySlug(repository, slug, locale);
  if (!entry) notFound();
  return buildContentMetadata(entry, getSiteUrl());
}
```

The Product route exports:

```ts
export async function generateMetadata({ params }: RouteProps) {
  const { locale: localeParam, slug } = await params;
  const locale = parseContentLocale(localeParam);
  if (!locale) notFound();
  const repository = await getProjectContentRepository();
  const entry = getProductBySlug(repository, slug, locale);
  if (!entry) notFound();
  return buildContentMetadata(entry, getSiteUrl());
}
```

Every page renders
`<JsonLd data={buildStructuredData(entry, getSiteUrl())} />` adjacent to
`ContentDetail`.

Update `app/layout.tsx` metadata:

```ts
metadataBase: getSiteUrl(),
```

Keep the existing title and description unchanged.

- [ ] **Step 7: Add the sitemap route**

Create `app/sitemap.ts`:

```ts
import type { MetadataRoute } from "next";
import {
  buildSitemapEntries,
  getProjectContentRepository,
  getSiteUrl,
} from "@/lib/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const repository = await getProjectContentRepository();
  return [
    {
      url: getSiteUrl().href,
      lastModified: new Date("2026-07-25"),
      changeFrequency: "monthly",
      priority: 1,
    },
    ...buildSitemapEntries(repository, getSiteUrl()),
  ];
}
```

- [ ] **Step 8: Verify SEO transforms, components, and build**

Run:

```bash
pnpm vitest run tests/unit/content-seo.test.ts tests/component/content-detail.test.tsx
pnpm typecheck
pnpm build
```

Expected: tests pass; build includes `/sitemap.xml` and all localized content routes.

- [ ] **Step 9: Commit content SEO**

```bash
git add app components/content lib/content tests/unit/content-seo.test.ts tests/component/content-detail.test.tsx tests/fixtures/content-fixture.ts
git commit -m "feat: add localized content seo"
```

---

### Task 8: Document authoring, verify public behavior, and close Phase 3

**Files:**

- Create: `docs/content/authoring-guide.md`
- Create: `docs/content/authoring-guide.en.md`
- Modify: `docs/README.md`
- Modify: `docs/README.en.md`
- Modify: `docs/roadmap/implementation-roadmap.md`
- Modify: `docs/roadmap/implementation-roadmap.en.md`
- Create: `tests/e2e/content.spec.ts`
- Modify: `tests/e2e/responsive.spec.ts`

**Interfaces:**

- Consumes the completed platform only.
- Produces author-facing bilingual instructions, public-route acceptance coverage, and synchronized Roadmap completion.
- This task MUST NOT change schema semantics to make a test pass; a schema change requires updating the accepted design first.

- [ ] **Step 1: Write the route acceptance tests**

Create `tests/e2e/content.spec.ts`:

```ts
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const publicPages = [
  ["/zh/engineering/validated-content-graph", "构建可校验的内容关系图"],
  ["/en/engineering/validated-content-graph", "Building a Validated Content Graph"],
  ["/zh/research/retrieval-quality-evaluation", "检索质量评估方法"],
  ["/en/research/retrieval-quality-evaluation", "Evaluating Retrieval Quality"],
  ["/zh/products/bilingual-content-platform", "双语内容平台参考实现"],
  ["/en/products/bilingual-content-platform", "Bilingual Content Platform Reference"],
] as const;

for (const [path, title] of publicPages) {
  test(`${path} renders static bilingual content`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
  });
}

for (const path of [
  "/zh/engineering/draft-validation-notes",
  "/fr/engineering/validated-content-graph",
  "/en/products/unknown-product",
]) {
  test(`${path} is not public`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
  });
}

for (const viewport of [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1440, height: 1000 },
]) {
  test(`content detail passes accessibility and overflow at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/en/research/retrieval-quality-evaluation");
    const sizes = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    expect(sizes.scrollWidth).toBeLessThanOrEqual(sizes.clientWidth);
    const results = await new AxeBuilder({ page }).analyze();
    expect(
      results.violations.filter((item) =>
        ["serious", "critical"].includes(item.impact ?? ""),
      ),
    ).toEqual([]);
  });
}

test("sitemap contains public alternates and no draft", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.ok()).toBe(true);
  const xml = await response.text();
  expect(xml).toContain("/zh/engineering/validated-content-graph");
  expect(xml).toContain("/en/engineering/validated-content-graph");
  expect(xml).toContain('hreflang="zh-CN"');
  expect(xml).toContain('hreflang="en"');
  expect(xml).not.toContain("draft-validation-notes");
});
```

Add the six public content paths to the existing overflow loop in `tests/e2e/responsive.spec.ts`.

- [ ] **Step 2: Run E2E and verify the red or green state accurately**

Run:

```bash
pnpm test:e2e -- tests/e2e/content.spec.ts
```

Expected: PASS if Tasks 6–7 fully satisfy the public contract. If a test fails, use `superpowers:systematic-debugging`, identify the root cause, and fix only the responsible earlier-task implementation before continuing.

- [ ] **Step 3: Write the Chinese normative author guide**

Create `docs/content/authoring-guide.md` with:

1. Chinese normative-language notice and English companion link.
2. Exact directory tree and naming rules.
3. Complete shared-field table and three domain-field tables.
4. `draft | published | archived` versus Research/Product stage explanation.
5. `tags.json` registration instructions.
6. Relation rules including allowed cycles and rejected public-to-draft references.
7. Exact MDX frontmatter example.
8. Allowed Markdown/HTML subset and forbidden imports, exports, expressions, scripts, styles, iframes, handlers, and remote MDX.
9. RAG/Sales Agent reservation rule.
10. Step-by-step author workflow and `pnpm content:check`, `pnpm check`.
11. Every `ContentIssueCode` from `lib/content/errors.ts` with a concrete correction.

- [ ] **Step 4: Write the semantically equivalent English guide**

Create `docs/content/authoring-guide.en.md` with the same 11 sections, Chinese-governs notice, and backlink to the Chinese guide. Keep code, field names, enum values, commands, and error codes byte-for-byte equivalent.

Add both guides to `docs/README.md` and `docs/README.en.md`.

- [ ] **Step 5: Mark Phase 3 complete in both Roadmaps**

In both Roadmaps:

- Change only Phase 3 status from `Not started` to `Complete`.
- Add a completion note naming the bilingual MDX pipeline, validation, relations, draft isolation, SEO/sitemap/JSON-LD, examples, tests, and author guides.
- Do not change Phase 4 status or scope.

- [ ] **Step 6: Run the complete local gate**

Run on Node `v24.18.0` and pnpm `11.17.0`:

```bash
node --version
pnpm --version
pnpm content:check
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
pnpm audit --prod
git diff --check
```

Expected:

- Content reports `4 entries, 3 public`.
- All unit, integration, and component tests pass.
- All existing and new Playwright tests pass.
- Build lists `/sitemap.xml` and all six localized detail outputs.
- Production audit reports no known vulnerabilities.
- `git diff --check` exits 0.

- [ ] **Step 7: Verify the server-only and source-policy invariants**

Run:

```bash
test "$(rg -l '^\"use client\";$' app components | sort)" = $'app/error.tsx\ncomponents/shell/MobileMenu.tsx'
test -z "$(rg -n 'http://|dangerouslySetInnerHTML|<script|<iframe|\\bon[A-Z][A-Za-z]+=' content || true)"
test "$(find content -name zh.mdx | wc -l | tr -d ' ')" = "$(find content -name en.mdx | wc -l | tr -d ' ')"
```

Expected: only the two pre-existing client boundaries; no forbidden content-source patterns; locale-file counts match.

- [ ] **Step 8: Commit documentation, acceptance tests, and Roadmap**

```bash
git add docs tests/e2e
git commit -m "docs: complete phase 3 content platform"
```

- [ ] **Step 9: Review the full implementation range**

Run:

```bash
git diff --check 71b763d..HEAD
git status --short
```

Expected: no whitespace errors and a clean worktree.

Use `superpowers:requesting-code-review` for the full range `71b763d..HEAD`. Address Critical and Important findings with focused commits, then rerun the complete local gate before invoking `superpowers:finishing-a-development-branch`.
