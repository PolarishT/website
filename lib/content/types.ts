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

export type LocalizedContentEntry<M extends BaseContentMeta = BaseContentMeta> =
  {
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

export type ContentDomainDefinition<
  M extends BaseContentMeta = BaseContentMeta,
> = {
  kind: ContentKind;
  directory: "articles" | "research" | "products";
  routeSegment: "engineering" | "research" | "products";
  schema: ZodType<M>;
  loadBody: (
    slug: string,
    locale: ContentLocale,
  ) => Promise<{ default: ComponentType }>;
};
