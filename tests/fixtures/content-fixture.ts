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
