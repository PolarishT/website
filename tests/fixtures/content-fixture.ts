import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import type { ArticleMeta } from "@/features/engineering";
import type { ProductMeta } from "@/features/products";
import type { ResearchMeta } from "@/features/research";
import { localizeEntry } from "@/lib/content/queries";
import type {
  ContentLocale,
  ContentRepository,
  ParsedContentEntry,
} from "@/lib/content/types";

export type FixtureEntry = {
  directory: "articles" | "research" | "products";
  slug: string;
  meta: Record<string, unknown>;
  zh?: string | null;
  en?: string | null;
};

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

const localeSource = (locale: ContentLocale) => ({
  locale,
  file: `${locale}.mdx`,
  frontmatter: {
    title:
      locale === "zh"
        ? "构建可校验的内容关系图"
        : "Building a Validated Content Graph",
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

function domainLocaleSource(
  kind: "research" | "product" | "article",
  locale: ContentLocale,
) {
  if (kind === "article") return localeSource(locale);
  const source = localeSource(locale);
  const title =
    kind === "research"
      ? locale === "zh"
        ? "检索质量评估方法"
        : "Evaluating Retrieval Quality"
      : locale === "zh"
        ? "双语内容平台参考实现"
        : "Bilingual Content Platform Reference";
  return {
    ...source,
    frontmatter: {
      ...source.frontmatter,
      title,
    },
  };
}

function baseEntry(
  kind: "research" | "product" | "article",
  id: string,
  slug: string,
  status: "published" | "draft",
): ParsedContentEntry {
  const baseMeta = {
    schemaVersion: 1 as const,
    id,
    slug,
    status,
    createdAt: "2026-07-25",
    updatedAt: "2026-07-25",
    tags: ["content-platform"],
    relatedIds: [],
  };
  const domainMeta =
    kind === "article"
      ? {
          category: "architecture",
          readingMinutes: 5,
          technologies: ["TypeScript"],
          technicalContext: { zh: "示例。", en: "Example." },
        }
      : kind === "research"
        ? {
            stage: "active",
            timeline: [
              {
                id: "baseline-defined",
                date: "2026-07-24",
                title: {
                  zh: "定义评估基线",
                  en: "Define the evaluation baseline",
                },
                summary: {
                  zh: "建立一个可重复的小型评估示例。",
                  en: "Establish a small, repeatable evaluation example.",
                },
              },
            ],
            experiments: [
              {
                id: "small-query-set",
                status: "inconclusive",
                startedAt: "2026-07-24",
                endedAt: "2026-07-25",
                title: { zh: "小型查询集", en: "Small query set" },
                method: { zh: "比较候选结果。", en: "Compare candidates." },
                result: {
                  zh: "样本不足。",
                  en: "The sample is insufficient.",
                },
              },
            ],
            references: [
              {
                id: "schema",
                url: "https://schema.org/ScholarlyArticle",
                title: {
                  zh: "Schema.org 学术文章",
                  en: "Schema.org ScholarlyArticle",
                },
              },
            ],
            conclusions: {
              zh: ["继续测量。"],
              en: ["Continue measuring."],
            },
          }
        : {
            stage: "alpha",
            architecture: { zh: "示例架构。", en: "Example architecture." },
            versions: [
              {
                version: "foundation-1",
                releasedAt: "2026-07-25",
                notes: {
                  zh: "建立内容平台基线。",
                  en: "Establish the content platform baseline.",
                },
              },
            ],
            capabilities: [
              {
                id: "validation",
                title: { zh: "校验", en: "Validation" },
                description: {
                  zh: "校验双语内容。",
                  en: "Validates bilingual content.",
                },
              },
            ],
            limitations: [
              {
                id: "reference-only",
                title: { zh: "仅供参考", en: "Reference only" },
                description: {
                  zh: "不是线上服务。",
                  en: "Not an online service.",
                },
              },
            ],
          };

  return {
    kind,
    directory: `content/${kind}/${slug}`,
    metaFile: `content/${kind}/${slug}/meta.json`,
    meta: { ...baseMeta, ...domainMeta },
    sources: {
      zh: domainLocaleSource(kind, "zh"),
      en: domainLocaleSource(kind, "en"),
    },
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

export const createContentRepositoryFixture = validRepository;

export function localizedArticle(locale: ContentLocale) {
  return localizeEntry(articleEntry, locale) as ReturnType<
    typeof localizeEntry
  > & { meta: ArticleMeta };
}

export const localizedArticleFixture = localizedArticle;

export function localizedResearchFixture(locale: ContentLocale) {
  const entry = validRepository().publicEntries.find(
    (candidate) => candidate.kind === "research",
  );
  if (!entry) throw new Error("Research fixture is missing");
  return localizeEntry(entry, locale) as ReturnType<typeof localizeEntry> & {
    meta: ResearchMeta;
  };
}

export function localizedProductFixture(locale: ContentLocale) {
  const entry = validRepository().publicEntries.find(
    (candidate) => candidate.kind === "product",
  );
  if (!entry) throw new Error("Product fixture is missing");
  return localizeEntry(entry, locale) as ReturnType<typeof localizeEntry> & {
    meta: ProductMeta;
  };
}
