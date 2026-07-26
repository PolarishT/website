import { describe, expect, it } from "vitest";
import type { ProductMeta } from "@/features/products";
import {
  buildContentMetadata,
  buildSitemapEntries,
  buildStructuredData,
} from "@/lib/content/seo";
import { getSiteUrl } from "@/lib/content/site-url";
import type { LocalizedContentEntry } from "@/lib/content/types";
import {
  localizedArticle,
  validRepository,
} from "@/tests/fixtures/content-fixture";

const localizedProduct: LocalizedContentEntry<ProductMeta> = {
  kind: "product",
  locale: "en",
  href: "/en/products/bilingual-content-platform",
  frontmatter: {
    title: "Bilingual Content Platform Reference",
    description: "Reference product summary",
    seo: {
      title: "Bilingual Content Platform",
      description: "Localized product search summary",
    },
  },
  body: "## Reference",
  meta: {
    schemaVersion: 1,
    id: "product:bilingual-content-platform",
    slug: "bilingual-content-platform",
    status: "published",
    createdAt: "2026-06-01",
    updatedAt: "2026-07-24",
    tags: ["content-platform"],
    relatedIds: [],
    stage: "alpha",
    architecture: { zh: "静态架构。", en: "Static architecture." },
    versions: [
      {
        version: "foundation-1",
        releasedAt: "2026-07-24",
        notes: { zh: "建立基础。", en: "Establishes the foundation." },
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
};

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

  it.each([
    "https://example.com/path",
    "https://example.com?preview=true",
    "https://example.com?",
    "https://example.com#content",
    "https://example.com#",
    "https://example.com/foo/..",
    "https://example.com/%2e%2e/",
    "https://example.com//",
    "https://user@example.com",
    "https://:password@example.com",
    "https://https://example.com",
    "https:example.com",
    "ftp://example.com",
    "https://",
  ])("rejects a site URL that is not an HTTP(S) origin: %s", (siteUrl) => {
    expect(() =>
      getSiteUrl({
        NEXT_PUBLIC_SITE_URL: siteUrl,
      }),
    ).toThrow("SITE_URL_INVALID");
  });

  it.each([
    ["https://example.com/", "https://example.com/"],
    ["https://example.com:443", "https://example.com/"],
    ["https://[::1]:8443/", "https://[::1]:8443/"],
  ])("accepts and normalizes HTTPS origin %s", (siteUrl, normalized) => {
    expect(
      getSiteUrl({
        VERCEL_ENV: "production",
        NEXT_PUBLIC_SITE_URL: siteUrl,
      }).href,
    ).toBe(normalized);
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
      "zh-CN": "https://example.com/zh-CN/engineering/validated-content-graph",
      en: "https://example.com/en/engineering/validated-content-graph",
      "x-default":
        "https://example.com/zh-CN/engineering/validated-content-graph",
    });
  });

  it("maps localized Article fields to exact Article Open Graph metadata", () => {
    const metadata = buildContentMetadata(
      localizedArticle("zh"),
      new URL("https://example.com"),
    );

    expect(metadata.openGraph).toEqual({
      type: "article",
      title: "内容关系图",
      description: "搜索摘要",
      url: "https://example.com/zh-CN/engineering/validated-content-graph",
      locale: "zh_CN",
      publishedTime: "2026-07-25",
      modifiedTime: "2026-07-25",
    });
    expect(metadata.twitter).toEqual({
      card: "summary",
      title: "内容关系图",
      description: "搜索摘要",
    });
  });

  it("maps localized Product fields to exact website Open Graph metadata", () => {
    const metadata = buildContentMetadata(
      localizedProduct,
      new URL("https://example.com"),
    );

    expect(metadata.openGraph).toEqual({
      type: "website",
      title: "Bilingual Content Platform",
      description: "Localized product search summary",
      url: "https://example.com/en/products/bilingual-content-platform",
      locale: "en",
    });
    expect(metadata.twitter).toEqual({
      card: "summary",
      title: "Bilingual Content Platform",
      description: "Localized product search summary",
    });
  });

  it("emits two sitemap URLs per public entry and no draft", () => {
    const entries = buildSitemapEntries(
      validRepository(),
      new URL("https://example.com"),
    );
    expect(entries).toHaveLength(6);
    expect(
      entries.some((entry) => entry.url.includes("draft-validation-notes")),
    ).toBe(false);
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
