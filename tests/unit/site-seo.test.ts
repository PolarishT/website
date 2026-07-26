import { describe, expect, it } from "vitest";
import {
  buildLandingMetadata,
  buildLocalizedPageMetadata,
  buildPlatformSitemapEntries,
} from "@/lib/site-seo";

const siteUrl = new URL("https://polaris.example/");

describe("platform SEO", () => {
  it("gives Landing a canonical and locale entry alternates", () => {
    expect(buildLandingMetadata(siteUrl).alternates).toEqual({
      canonical: "https://polaris.example/",
      languages: {
        "zh-CN": "https://polaris.example/zh-CN",
        en: "https://polaris.example/en",
        "x-default": "https://polaris.example/",
      },
    });
  });

  it("canonicalizes a localized listing without filter parameters", () => {
    const metadata = buildLocalizedPageMetadata(
      {
        locale: "en",
        path: "/en/research",
        alternatePath: "/zh-CN/research",
        title: "Research | Polaris",
        description: "Research questions, experiments, and evidence.",
      },
      siteUrl,
    );
    expect(metadata.alternates?.canonical).toBe(
      "https://polaris.example/en/research",
    );
    expect(metadata.alternates?.languages).toEqual({
      "zh-CN": "https://polaris.example/zh-CN/research",
      en: "https://polaris.example/en/research",
      "x-default": "https://polaris.example/zh-CN/research",
    });
  });

  it("adds Landing, Home, and all six localized listing routes", () => {
    expect(
      buildPlatformSitemapEntries(siteUrl).map((entry) => entry.url),
    ).toEqual([
      "https://polaris.example/",
      "https://polaris.example/zh-CN",
      "https://polaris.example/en",
      "https://polaris.example/zh-CN/engineering",
      "https://polaris.example/en/engineering",
      "https://polaris.example/zh-CN/research",
      "https://polaris.example/en/research",
      "https://polaris.example/zh-CN/products",
      "https://polaris.example/en/products",
    ]);
  });
});
