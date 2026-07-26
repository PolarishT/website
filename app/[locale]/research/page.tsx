import { notFound } from "next/navigation";
import { CollectionPage } from "@/components/content/CollectionPage";
import { FilterBar } from "@/components/content/FilterBar";
import {
  getAllResearch,
  getFilteredResearch,
  ResearchCard,
  researchStageCopy,
} from "@/features/research";
import {
  getProjectContentRepository,
  getSiteUrl,
  getTagOptions,
  resolveListingFilters,
  type RawSearchParams,
} from "@/lib/content";
import { localeRoute, parseSiteLocale } from "@/lib/i18n";
import { buildLocalizedPageMetadata } from "@/lib/site-seo";

const researchStages = ["planned", "active", "paused", "completed"] as const;

type ListingRouteProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<RawSearchParams>;
};

export async function generateMetadata({ params }: ListingRouteProps) {
  const locale = parseSiteLocale((await params).locale);
  if (!locale) notFound();
  const path = localeRoute(locale, "/research");
  return buildLocalizedPageMetadata(
    {
      locale,
      path,
      alternatePath: localeRoute(locale === "zh" ? "en" : "zh", "/research"),
      title: locale === "zh" ? "研究｜Polaris" : "Research | Polaris",
      description:
        locale === "zh"
          ? "问题、方法、实验、证据限制与阶段性结论。"
          : "Questions, methods, experiments, evidence limits, and interim conclusions.",
    },
    getSiteUrl(),
  );
}

export default async function ResearchListing({
  params,
  searchParams,
}: ListingRouteProps) {
  const locale = parseSiteLocale((await params).locale);
  if (!locale) notFound();

  const repository = await getProjectContentRepository();
  const raw = await searchParams;
  const filters = resolveListingFilters(repository, raw, researchStages);
  const all = getAllResearch(repository, locale);
  const filtered = getFilteredResearch(repository, locale, filters);
  const tagOptions = getTagOptions(repository, locale);
  const tagMap = new Map(tagOptions.map((option) => [option.id, option.label]));
  const stageOptions = researchStages.map((id) => ({
    id,
    label: researchStageCopy[locale][id],
  }));
  const basePath = localeRoute(locale, "/research");

  return (
    <CollectionPage
      locale={locale}
      title={locale === "zh" ? "研究" : "Research"}
      description={
        locale === "zh"
          ? "问题、方法、实验、证据限制与阶段性结论。"
          : "Questions, methods, experiments, evidence limits, and interim conclusions."
      }
      total={all.length}
      filtered={filtered.length}
      clearHref={basePath}
      filters={
        <FilterBar
          locale={locale}
          basePath={basePath}
          filters={filters}
          tagOptions={tagOptions}
          stageOptions={stageOptions}
        />
      }
    >
      {filtered.map((entry) => (
        <ResearchCard
          key={entry.meta.id}
          entry={entry}
          tags={entry.meta.tags.map((id) => tagMap.get(id) ?? id)}
        />
      ))}
    </CollectionPage>
  );
}
