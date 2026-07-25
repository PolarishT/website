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
    [
      "duplicate relation",
      { ...validBase, relatedIds: ["product:a", "product:a"] },
    ],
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
        {
          id: "content-platform",
          label: { zh: "内容平台", en: "Content platform" },
        },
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

  it("rejects duplicate tag registry ids", () => {
    expect(
      tagRegistrySchema.safeParse([
        {
          id: "content-platform",
          label: { zh: "内容平台", en: "Content platform" },
        },
        {
          id: "content-platform",
          label: { zh: "重复标签", en: "Duplicate tag" },
        },
      ]).success,
    ).toBe(false);
  });
});
