import { notFound } from "next/navigation";
import { ContentDetail } from "@/components/content/ContentDetail";
import { getProductBySlug, loadProductBody } from "@/features/products";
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
    .filter((item) => item.kind === "product")
    .map(({ locale, slug }) => ({ locale, slug }));
}

export default async function ProductDetail({ params }: RouteProps) {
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
  return <ContentDetail entry={entry} related={related} Body={Body} />;
}
