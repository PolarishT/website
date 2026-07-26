import type { Metadata, MetadataRoute } from "next";
import { localizeEntry } from "./queries";
import {
  contentLocales,
  type ContentLocale,
  type ContentRepository,
  type LocalizedContentEntry,
} from "./types";
import { localeRoute } from "@/lib/i18n";

function absolute(siteUrl: URL, href: string) {
  return new URL(href, siteUrl).href;
}

function localizedHref(entry: LocalizedContentEntry, locale: ContentLocale) {
  return localeRoute(locale, entry.href.replace(/^\/(zh-CN|en)/, ""));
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
    twitter: {
      card: "summary",
      title: entry.frontmatter.seo.title,
      description: entry.frontmatter.seo.description,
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
