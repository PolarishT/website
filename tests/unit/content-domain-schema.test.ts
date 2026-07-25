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
      articleMetaSchema.safeParse({ ...value, id: "product:wrong-prefix" })
        .success,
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
          summary: {
            zh: "记录首轮测量。",
            en: "Record the first measurement.",
          },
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
      conclusions: {
        zh: ["需要修订查询集。"],
        en: ["The query set needs revision."],
      },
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
          description: {
            zh: "两种语言必须完整。",
            en: "Both locales are required.",
          },
        },
      ],
      limitations: [
        {
          id: "no-cms",
          title: { zh: "无在线编辑器", en: "No online editor" },
          description: {
            zh: "内容通过 Git 管理。",
            en: "Content is managed in Git.",
          },
        },
      ],
    };
    expect(productMetaSchema.parse(value)).toEqual(value);
    expect(
      productMetaSchema.safeParse({ ...value, demoUrl: "http://example.com" })
        .success,
    ).toBe(false);
  });
});
