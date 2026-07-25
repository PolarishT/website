import Link from "next/link";
import type { FilterOption, ListingFilters } from "@/lib/content";
import { buildListingHref } from "@/lib/content";
import type { SiteLocale } from "@/lib/i18n";

export type StageOption = {
  id: string;
  label: string;
};

export function FilterBar({
  locale,
  basePath,
  filters,
  tagOptions,
  stageOptions = [],
}: {
  locale: SiteLocale;
  basePath: string;
  filters: ListingFilters;
  tagOptions: readonly FilterOption[];
  stageOptions?: readonly StageOption[];
}) {
  const copy =
    locale === "zh"
      ? { label: "筛选内容", tags: "标签", stages: "阶段" }
      : { label: "Filter content", tags: "Tags", stages: "Stages" };

  return (
    <nav aria-label={copy.label} className="grid gap-4">
      {tagOptions.length > 0 ? (
        <div>
          <p className="mb-2 font-mono text-xs uppercase tracking-[0.14em] text-muted">
            {copy.tags}
          </p>
          <div className="flex flex-wrap gap-2">
            {tagOptions.map((option) => {
              const selected = filters.tag === option.id;
              return (
                <Link
                  key={option.id}
                  href={buildListingHref(basePath, {
                    ...filters,
                    tag: selected ? undefined : option.id,
                  })}
                  aria-current={selected ? "true" : undefined}
                  className="filter-chip"
                >
                  {option.label}
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}
      {stageOptions.length > 0 ? (
        <div>
          <p className="mb-2 font-mono text-xs uppercase tracking-[0.14em] text-muted">
            {copy.stages}
          </p>
          <div className="flex flex-wrap gap-2">
            {stageOptions.map((option) => {
              const selected = filters.stage === option.id;
              return (
                <Link
                  key={option.id}
                  href={buildListingHref(basePath, {
                    ...filters,
                    stage: selected ? undefined : option.id,
                  })}
                  aria-current={selected ? "true" : undefined}
                  className="filter-chip"
                >
                  {option.label}
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}
    </nav>
  );
}
