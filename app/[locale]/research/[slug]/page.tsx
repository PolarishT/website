import { notFound } from "next/navigation";
import { JsonLd } from "@/components/content/JsonLd";
import {
  getResearchBySlug,
  loadResearchBody,
  ResearchDetail,
} from "@/features/research";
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
    .filter((item) => item.kind === "research")
    .map(({ locale, slug }) => ({ locale: localePathSegment(locale), slug }));
}

export async function generateMetadata({ params }: RouteProps) {
  const { locale: localeParam, slug } = await params;
  const locale = parseContentLocale(localeParam);
  if (!locale) notFound();
  const repository = await getProjectContentRepository();
  const entry = getResearchBySlug(repository, slug, locale);
  if (!entry) notFound();
  return buildContentMetadata(entry, getSiteUrl());
}

export default async function ResearchDetailPage({ params }: RouteProps) {
  const { locale: localeParam, slug } = await params;
  const locale = parseContentLocale(localeParam);
  if (!locale) notFound();
  const repository = await getProjectContentRepository();
  const entry = getResearchBySlug(repository, slug, locale);
  if (!entry) notFound();
  const [{ default: Body }, related] = await Promise.all([
    loadResearchBody(slug, locale),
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
      <ResearchDetail
        entry={entry}
        related={related}
        tags={entry.meta.tags.map((id) => tagMap.get(id) ?? id)}
        Body={Body}
      />
    </>
  );
}
