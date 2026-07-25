import { notFound } from "next/navigation";
import { LocaleHome } from "@/components/home/LocaleHome";
import { getSelectedHomeContent } from "@/features/home";
import { parseSiteLocale } from "@/lib/i18n";
import { getProjectContentRepository } from "@/lib/content";

export default async function LocaleHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = parseSiteLocale((await params).locale);
  if (!locale) notFound();

  const repository = await getProjectContentRepository();
  const selected = getSelectedHomeContent(repository, locale);

  return <LocaleHome locale={locale} selected={selected} />;
}
