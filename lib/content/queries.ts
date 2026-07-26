import {
  contentLocales,
  type ContentKind,
  type ContentLocale,
  type ContentRepository,
  type LocalizedContentEntry,
  type ParsedContentEntry,
} from "./types";
import { localeRoute } from "@/lib/i18n";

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
    href: localeRoute(locale, `/${route}/${entry.meta.slug}`),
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
  limit = 3,
) {
  const source = repository.byId.get(id);
  if (!source) return [];
  const sourceTags = new Set(source.meta.tags);

  return repository.publicEntries
    .filter((candidate) => candidate.meta.id !== id)
    .map((candidate) => ({
      candidate,
      sharedTags: candidate.meta.tags.filter((tag) => sourceTags.has(tag))
        .length,
      sameKind: candidate.kind === source.kind ? 1 : 0,
      explicitRelation: source.meta.relatedIds.includes(candidate.meta.id)
        ? 1
        : 0,
    }))
    .filter(
      ({ sharedTags, sameKind, explicitRelation }) =>
        sharedTags > 0 || sameKind > 0 || explicitRelation > 0,
    )
    .sort(
      (left, right) =>
        right.sharedTags - left.sharedTags ||
        right.sameKind - left.sameKind ||
        right.explicitRelation - left.explicitRelation ||
        right.candidate.meta.updatedAt.localeCompare(
          left.candidate.meta.updatedAt,
        ) ||
        left.candidate.meta.id.localeCompare(right.candidate.meta.id),
    )
    .slice(0, limit)
    .map(({ candidate }) => localizeEntry(candidate, locale));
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
