import { notFound } from "next/navigation";
import { CollectionPage } from "@/components/content/CollectionPage";
import { FilterBar } from "@/components/content/FilterBar";
import {
  getAllProducts,
  getFilteredProducts,
  ProductCard,
  productStageCopy,
} from "@/features/products";
import {
  getProjectContentRepository,
  getSiteUrl,
  getTagOptions,
  resolveListingFilters,
  type RawSearchParams,
} from "@/lib/content";
import { localeRoute, parseSiteLocale } from "@/lib/i18n";
import { buildLocalizedPageMetadata } from "@/lib/site-seo";

const productStages = [
  "concept",
  "alpha",
  "beta",
  "stable",
  "maintenance",
  "retired",
] as const;

type ListingRouteProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<RawSearchParams>;
};

export async function generateMetadata({ params }: ListingRouteProps) {
  const locale = parseSiteLocale((await params).locale);
  if (!locale) notFound();
  const path = localeRoute(locale, "/products");
  return buildLocalizedPageMetadata(
    {
      locale,
      path,
      alternatePath: localeRoute(locale === "zh" ? "en" : "zh", "/products"),
      title: locale === "zh" ? "产品｜Polaris" : "Products | Polaris",
      description:
        locale === "zh"
          ? "版本化的架构、能力、限制与真实可用边界。"
          : "Versioned architecture, capabilities, limitations, and honest availability boundaries.",
    },
    getSiteUrl(),
  );
}

export default async function ProductsListing({
  params,
  searchParams,
}: ListingRouteProps) {
  const locale = parseSiteLocale((await params).locale);
  if (!locale) notFound();

  const repository = await getProjectContentRepository();
  const raw = await searchParams;
  const filters = resolveListingFilters(repository, raw, productStages);
  const all = getAllProducts(repository, locale);
  const filtered = getFilteredProducts(repository, locale, filters);
  const tagOptions = getTagOptions(repository, locale);
  const tagMap = new Map(tagOptions.map((option) => [option.id, option.label]));
  const stageOptions = productStages.map((id) => ({
    id,
    label: productStageCopy[locale][id],
  }));
  const basePath = localeRoute(locale, "/products");

  return (
    <CollectionPage
      locale={locale}
      title={locale === "zh" ? "产品" : "Products"}
      description={
        locale === "zh"
          ? "版本化的架构、能力、限制与真实可用边界。"
          : "Versioned architecture, capabilities, limitations, and honest availability boundaries."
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
        <ProductCard
          key={entry.meta.id}
          entry={entry}
          tags={entry.meta.tags.map((id) => tagMap.get(id) ?? id)}
        />
      ))}
    </CollectionPage>
  );
}
