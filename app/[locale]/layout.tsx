import { notFound } from "next/navigation";
import { RootDocument } from "@/components/shell/RootDocument";
import { parseSiteLocale, siteLocales, toHtmlLang } from "@/lib/i18n";
import "../globals.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return siteLocales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const locale = parseSiteLocale((await params).locale);
  if (!locale) notFound();

  return (
    <RootDocument lang={toHtmlLang(locale)} locale={locale}>
      {children}
    </RootDocument>
  );
}
