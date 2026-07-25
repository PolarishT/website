import { getAllContent, getContentBySlug } from "@/lib/content/queries";
import type {
  ContentLocale,
  ContentRepository,
  LocalizedContentEntry,
} from "@/lib/content/types";
import type { ArticleMeta } from "./content-schema";

export function getAllArticles(
  repository: ContentRepository,
  locale: ContentLocale,
): LocalizedContentEntry<ArticleMeta>[] {
  return getAllContent(repository, locale).filter(
    (entry): entry is LocalizedContentEntry<ArticleMeta> =>
      entry.kind === "article",
  );
}

export function getArticleBySlug(
  repository: ContentRepository,
  slug: string,
  locale: ContentLocale,
) {
  return getContentBySlug(
    repository,
    "article",
    slug,
    locale,
  ) as LocalizedContentEntry<ArticleMeta> | null;
}
