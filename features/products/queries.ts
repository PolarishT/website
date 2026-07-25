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
import type { ProductMeta } from "./content-schema";

export function getAllProducts(
  repository: ContentRepository,
  locale: ContentLocale,
): LocalizedContentEntry<ProductMeta>[] {
  return getAllContent(repository, locale).filter(
    (entry): entry is LocalizedContentEntry<ProductMeta> =>
      entry.kind === "product",
  );
}

export function getProductBySlug(
  repository: ContentRepository,
  slug: string,
  locale: ContentLocale,
) {
  return getContentBySlug(
    repository,
    "product",
    slug,
    locale,
  ) as LocalizedContentEntry<ProductMeta> | null;
}

export function getFilteredProducts(
  repository: ContentRepository,
  locale: ContentLocale,
  filters: ListingFilters<ProductMeta["stage"]>,
) {
  return filterLocalizedEntries(getAllProducts(repository, locale), filters);
}
