import type {
  BaseContentMeta,
  ContentLocale,
  ContentRepository,
  LocalizedContentEntry,
} from "./types";

export type RawSearchParams = Record<string, string | string[] | undefined>;

export type ListingFilters<S extends string = string> = {
  tag?: string;
  stage?: S;
};

export type FilterOption = {
  id: string;
  label: string;
};

function scalar(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

export function resolveListingFilters<S extends string>(
  repository: ContentRepository,
  raw: RawSearchParams,
  allowedStages: readonly S[],
): ListingFilters<S> {
  const tag = scalar(raw.tag);
  const stage = scalar(raw.stage);

  return {
    ...(tag && repository.tags.has(tag) ? { tag } : {}),
    ...(stage && allowedStages.includes(stage as S)
      ? { stage: stage as S }
      : {}),
  };
}

export function buildListingHref(
  basePath: string,
  filters: ListingFilters,
): string {
  const query = new URLSearchParams();
  if (filters.tag) query.set("tag", filters.tag);
  if (filters.stage) query.set("stage", filters.stage);
  const serialized = query.toString();
  return serialized ? `${basePath}?${serialized}` : basePath;
}

export function getTagOptions(
  repository: ContentRepository,
  locale: ContentLocale,
): FilterOption[] {
  return [...repository.tags]
    .map(([id, label]) => ({ id, label: label[locale] }))
    .sort((left, right) => left.id.localeCompare(right.id));
}

export function filterLocalizedEntries<
  M extends BaseContentMeta & { stage?: string },
>(
  entries: readonly LocalizedContentEntry<M>[],
  filters: ListingFilters,
): LocalizedContentEntry<M>[] {
  return entries.filter((entry) => {
    if (filters.tag && !entry.meta.tags.includes(filters.tag)) return false;
    if (filters.stage && entry.meta.stage !== filters.stage) return false;
    return true;
  });
}
