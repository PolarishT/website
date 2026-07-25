import { describe, expect, it } from "vitest";
import {
  buildContentMetadata,
  buildSitemapEntries,
  buildStructuredData,
} from "@/lib/content/seo";
import { getSiteUrl } from "@/lib/content/site-url";
import {
  localizedArticle,
  validRepository,
} from "@/tests/fixtures/content-fixture";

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
