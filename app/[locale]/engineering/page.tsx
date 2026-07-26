import { notFound } from "next/navigation";
import { CollectionPage } from "@/components/content/CollectionPage";
import { FilterBar } from "@/components/content/FilterBar";
import {
  EngineeringCard,
  getAllArticles,
  getFilteredArticles,
} from "@/features/engineering";
import {
  getProjectContentRepository,
  getSiteUrl,
  getTagOptions,
  resolveListingFilters,
  type RawSearchParams,
} from "@/lib/content";
import { localeRoute, parseSiteLocale } from "@/lib/i18n";
import { buildLocalizedPageMetadata } from "@/lib/site-seo";

type ListingRouteProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<RawSearchParams>;
};

export async function generateMetadata({ params }: ListingRouteProps) {
  const locale = parseSiteLocale((await params).locale);
  if (!locale) notFound();
  const path = localeRoute(locale, "/engineering");
  return buildLocalizedPageMetadata(
    {
      locale,
      path,
      alternatePath: localeRoute(locale === "zh" ? "en" : "zh", "/engineering"),
      title: locale === "zh" ? "工程｜Polaris" : "Engineering | Polaris",
      description:
        locale === "zh"
          ? "架构、可靠性、开发工具与可复用实践。"
          : "Architecture, reliability, developer tooling, and reusable practice.",
    },
    getSiteUrl(),
  );
}

export default async function EngineeringListing({
  params,
  searchParams,
}: ListingRouteProps) {
  const locale = parseSiteLocale((await params).locale);
  if (!locale) notFound();

  const repository = await getProjectContentRepository();
  const raw = await searchParams;
  const filters = resolveListingFilters(repository, raw, []);
  const all = getAllArticles(repository, locale);
  const filtered = getFilteredArticles(repository, locale, filters);
  const tagOptions = getTagOptions(repository, locale);
  const tagMap = new Map(tagOptions.map((option) => [option.id, option.label]));
  const basePath = localeRoute(locale, "/engineering");

  return (
    <CollectionPage
      locale={locale}
      title={locale === "zh" ? "工程" : "Engineering"}
      description={
        locale === "zh"
          ? "架构、可靠性、开发工具与可复用实践。"
          : "Architecture, reliability, developer tooling, and reusable practice."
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
        />
      }
    >
      {filtered.map((entry) => (
        <EngineeringCard
          key={entry.meta.id}
          entry={entry}
          tags={entry.meta.tags.map((id) => tagMap.get(id) ?? id)}
        />
      ))}
    </CollectionPage>
  );
}
