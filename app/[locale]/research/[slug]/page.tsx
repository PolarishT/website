import { notFound } from "next/navigation";
import { ContentDetail } from "@/components/content/ContentDetail";
import { getResearchBySlug, loadResearchBody } from "@/features/research";
import {
  getProjectContentRepository,
  getRelatedContent,
  getStaticContentParams,
  parseContentLocale,
} from "@/lib/content";

export const dynamicParams = false;
type RouteProps = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  const repository = await getProjectContentRepository();
  return getStaticContentParams(repository)
    .filter((item) => item.kind === "research")
    .map(({ locale, slug }) => ({ locale, slug }));
}

export default async function ResearchDetail({ params }: RouteProps) {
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
  return <ContentDetail entry={entry} related={related} Body={Body} />;
}
