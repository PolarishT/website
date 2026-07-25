"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { siteCopy, switchLocaleHref, type SiteLocale } from "@/lib/i18n";

export function LanguageSwitcher({ locale }: { locale: SiteLocale }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const target = locale === "zh" ? "en" : "zh";
  const href = switchLocaleHref(pathname, searchParams, target);

  return (
    <Link
      href={href}
      hrefLang={target === "zh" ? "zh-CN" : "en"}
      aria-label={siteCopy[locale].language.targetLabel}
      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border px-3 font-mono text-xs"
    >
      {target === "zh" ? "中文" : "EN"}
    </Link>
  );
}
