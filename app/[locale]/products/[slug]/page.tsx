import { notFound } from "next/navigation";
import { JsonLd } from "@/components/content/JsonLd";
import {
  getProductBySlug,
  loadProductBody,
  ProductDetail,
} from "@/features/products";
import {
  buildContentMetadata,
  buildStructuredData,
  getProjectContentRepository,
  getRelatedContent,
  getSiteUrl,
  getStaticContentParams,
  getTagOptions,
  parseContentLocale,
} from "@/lib/content";
import { localePathSegment } from "@/lib/i18n";

type RouteProps = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  const repository = await getProjectContentRepository();
  return getStaticContentParams(repository)
    .filter((item) => item.kind === "product")
    .map(({ locale, slug }) => ({ locale: localePathSegment(locale), slug }));
}

export async function generateMetadata({ params }: RouteProps) {
  const { locale: localeParam, slug } = await params;
  const locale = parseContentLocale(localeParam);
  if (!locale) notFound();
  const repository = await getProjectContentRepository();
  const entry = getProductBySlug(repository, slug, locale);
  if (!entry) notFound();
  return buildContentMetadata(entry, getSiteUrl());
}

export default async function ProductDetailPage({ params }: RouteProps) {
  const { locale: localeParam, slug } = await params;
  const locale = parseContentLocale(localeParam);
  if (!locale) notFound();
  const repository = await getProjectContentRepository();
  const entry = getProductBySlug(repository, slug, locale);
  if (!entry) notFound();
  const [{ default: Body }, related] = await Promise.all([
    loadProductBody(slug, locale),
    Promise.resolve(getRelatedContent(repository, entry.meta.id, locale)),
  ]);
  const tagMap = new Map(
    getTagOptions(repository, locale).map((option) => [
      option.id,
      option.label,
    ]),
  );
  return (
    <>
      <JsonLd data={buildStructuredData(entry, getSiteUrl())} />
      <ProductDetail
        entry={entry}
        related={related}
        tags={entry.meta.tags.map((id) => tagMap.get(id) ?? id)}
        Body={Body}
      />
    </>
  );
}
