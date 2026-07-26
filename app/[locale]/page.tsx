import { notFound } from "next/navigation";
import { LocaleHome } from "@/components/home/LocaleHome";
import { getSelectedHomeContent } from "@/features/home";
import { localeHome, parseSiteLocale } from "@/lib/i18n";
import { getProjectContentRepository, getSiteUrl } from "@/lib/content";
import { buildLocalizedPageMetadata } from "@/lib/site-seo";

type HomePageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: HomePageProps) {
  const locale = parseSiteLocale((await params).locale);
  if (!locale) notFound();
  return buildLocalizedPageMetadata(
    {
      locale,
      path: localeHome(locale),
      alternatePath: localeHome(locale === "zh" ? "en" : "zh"),
      title:
        locale === "zh"
          ? "Polaris｜工程、研究与产品"
          : "Polaris | Engineering, Research, and Products",
      description:
        locale === "zh"
          ? "连接工程实践、研究证据与产品构建。"
          : "Connecting engineering practice, research evidence, and product building.",
    },
    getSiteUrl(),
  );
}

export default async function LocaleHomePage({ params }: HomePageProps) {
  const locale = parseSiteLocale((await params).locale);
  if (!locale) notFound();

  const repository = await getProjectContentRepository();
  const selected = getSelectedHomeContent(repository, locale);

  return <LocaleHome locale={locale} selected={selected} />;
}
