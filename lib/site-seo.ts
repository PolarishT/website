import type { Metadata, MetadataRoute } from "next";
import { localeHome, localeRoute, type SiteLocale } from "@/lib/i18n";

const absolute = (siteUrl: URL, path: string) => new URL(path, siteUrl).href;

export function buildLandingMetadata(siteUrl: URL): Metadata {
  const url = absolute(siteUrl, "/");
  const title = "Polaris｜工程、研究与产品";
  const description =
    "Polaris 的个人技术平台，连接工程实践、研究证据与产品构建。";
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        "zh-CN": absolute(siteUrl, localeHome("zh")),
        en: absolute(siteUrl, localeHome("en")),
        "x-default": url,
      },
    },
    openGraph: {
      type: "website",
      title,
      description: "连接工程实践、研究证据与产品构建。",
      url,
      locale: "zh_CN",
    },
    twitter: {
      card: "summary",
      title,
      description: "连接工程实践、研究证据与产品构建。",
    },
  };
}

export function buildLocalizedPageMetadata(
  input: {
    locale: SiteLocale;
    path: string;
    alternatePath: string;
    title: string;
    description: string;
  },
  siteUrl: URL,
): Metadata {
  const canonical = absolute(siteUrl, input.path);
  const zhPath = input.locale === "zh" ? input.path : input.alternatePath;
  const enPath = input.locale === "en" ? input.path : input.alternatePath;
  return {
    title: input.title,
    description: input.description,
    alternates: {
      canonical,
      languages: {
        "zh-CN": absolute(siteUrl, zhPath),
        en: absolute(siteUrl, enPath),
        "x-default": absolute(siteUrl, zhPath),
      },
    },
    openGraph: {
      type: "website",
      title: input.title,
      description: input.description,
      url: canonical,
      locale: input.locale === "zh" ? "zh_CN" : "en",
    },
    twitter: {
      card: "summary",
      title: input.title,
      description: input.description,
    },
  };
}

export function buildPlatformSitemapEntries(
  siteUrl: URL,
): MetadataRoute.Sitemap {
  const pairs = [
    [localeHome("zh"), localeHome("en"), 0.9],
    [localeRoute("zh", "/engineering"), localeRoute("en", "/engineering"), 0.8],
    [localeRoute("zh", "/research"), localeRoute("en", "/research"), 0.8],
    [localeRoute("zh", "/products"), localeRoute("en", "/products"), 0.8],
  ] as const;
  return [
    {
      url: absolute(siteUrl, "/"),
      lastModified: "2026-07-25",
      changeFrequency: "monthly",
      priority: 1,
      alternates: {
        languages: {
          "zh-CN": absolute(siteUrl, localeHome("zh")),
          en: absolute(siteUrl, localeHome("en")),
          "x-default": absolute(siteUrl, "/"),
        },
      },
    },
    ...pairs.flatMap(([zhPath, enPath, priority]) => {
      const languages = {
        "zh-CN": absolute(siteUrl, zhPath),
        en: absolute(siteUrl, enPath),
        "x-default": absolute(siteUrl, zhPath),
      };
      return [zhPath, enPath].map((path) => ({
        url: absolute(siteUrl, path),
        lastModified: "2026-07-25",
        changeFrequency: "weekly" as const,
        priority,
        alternates: { languages },
      }));
    }),
  ];
}
