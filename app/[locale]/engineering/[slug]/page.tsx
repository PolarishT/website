import { notFound } from "next/navigation";
import { ContentDetail } from "@/components/content/ContentDetail";
import { JsonLd } from "@/components/content/JsonLd";
import { getArticleBySlug, loadArticleBody } from "@/features/engineering";
import {
  buildContentMetadata,
  buildStructuredData,
  getProjectContentRepository,
  getRelatedContent,
  getSiteUrl,
  getStaticContentParams,
  parseContentLocale,
} from "@/lib/content";

export const dynamicParams = false;

type RouteProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  const repository = await getProjectContentRepository();
  return getStaticContentParams(repository)
    .filter((item) => item.kind === "article")
    .map(({ locale, slug }) => ({ locale, slug }));
}

export async function generateMetadata({ params }: RouteProps) {
  const { locale: localeParam, slug } = await params;
  const locale = parseContentLocale(localeParam);
  if (!locale) notFound();
  const repository = await getProjectContentRepository();
  const entry = getArticleBySlug(repository, slug, locale);
  if (!entry) notFound();
  return buildContentMetadata(entry, getSiteUrl());
}

export default async function EngineeringDetail({ params }: RouteProps) {
  const { locale: localeParam, slug } = await params;
  const locale = parseContentLocale(localeParam);
  if (!locale) notFound();
  const repository = await getProjectContentRepository();
  const entry = getArticleBySlug(repository, slug, locale);
  if (!entry) notFound();
  const [{ default: Body }, related] = await Promise.all([
    loadArticleBody(slug, locale),
    Promise.resolve(getRelatedContent(repository, entry.meta.id, locale)),
  ]);
  return (
    <>
      <JsonLd data={buildStructuredData(entry, getSiteUrl())} />
      <ContentDetail entry={entry} related={related} Body={Body} />
    </>
  );
}
