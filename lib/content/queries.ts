import {
  contentLocales,
  type ContentKind,
  type ContentLocale,
  type ContentRepository,
  type LocalizedContentEntry,
  type ParsedContentEntry,
} from "./types";

export function localizeEntry(
  entry: ParsedContentEntry,
  locale: ContentLocale,
): LocalizedContentEntry {
  const route =
    entry.kind === "article"
      ? "engineering"
      : entry.kind === "research"
        ? "research"
        : "products";
  return {
    kind: entry.kind,
    meta: entry.meta,
    locale,
    frontmatter: entry.sources[locale].frontmatter,
    body: entry.sources[locale].body,
    href: `/${locale}/${route}/${entry.meta.slug}`,
  };
}

export function getAllContent(
  repository: ContentRepository,
  locale: ContentLocale,
) {
  return repository.publicEntries.map((entry) => localizeEntry(entry, locale));
}

export function getContentBySlug(
  repository: ContentRepository,
  kind: ContentKind,
  slug: string,
  locale: ContentLocale,
) {
  const entry = repository.publicEntries.find(
    (candidate) => candidate.kind === kind && candidate.meta.slug === slug,
  );
  return entry ? localizeEntry(entry, locale) : null;
}

export function getRelatedContent(
  repository: ContentRepository,
  id: string,
  locale: ContentLocale,
) {
  const source = repository.byId.get(id);
  if (!source) return [];
  return source.meta.relatedIds.flatMap((relatedId) => {
    const target = repository.byId.get(relatedId);
    return target && target.meta.status !== "draft"
      ? [localizeEntry(target, locale)]
      : [];
  });
}

export function getStaticContentParams(repository: ContentRepository) {
  return repository.publicEntries.flatMap((entry) =>
    contentLocales.map((locale) => ({
      locale,
      slug: entry.meta.slug,
      kind: entry.kind,
    })),
  );
}
