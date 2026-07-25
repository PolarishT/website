import {
  filterLocalizedEntries,
  type ListingFilters,
} from "@/lib/content/discovery";
import { getAllContent, getContentBySlug } from "@/lib/content/queries";
import type {
  ContentLocale,
  ContentRepository,
  LocalizedContentEntry,
} from "@/lib/content/types";
import type { ResearchMeta } from "./content-schema";

export function getAllResearch(
  repository: ContentRepository,
  locale: ContentLocale,
): LocalizedContentEntry<ResearchMeta>[] {
  return getAllContent(repository, locale).filter(
    (entry): entry is LocalizedContentEntry<ResearchMeta> =>
      entry.kind === "research",
  );
}

export function getResearchBySlug(
  repository: ContentRepository,
  slug: string,
  locale: ContentLocale,
) {
  return getContentBySlug(
    repository,
    "research",
    slug,
    locale,
  ) as LocalizedContentEntry<ResearchMeta> | null;
}

export function getFilteredResearch(
  repository: ContentRepository,
  locale: ContentLocale,
  filters: ListingFilters<ResearchMeta["stage"]>,
) {
  return filterLocalizedEntries(getAllResearch(repository, locale), filters);
}
