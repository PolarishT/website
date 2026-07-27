"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { switchLocaleHref, toHtmlLang, type SiteLocale } from "@/lib/i18n";

export function LanguageSwitcher({
  locale,
  targetLabel,
}: {
  locale: SiteLocale;
  targetLabel: string;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const target = locale === "zh" ? "en" : "zh";
  const href = switchLocaleHref(pathname, searchParams, target);

  return (
    <Link
      href={href}
      hrefLang={toHtmlLang(target)}
      lang={toHtmlLang(target)}
      aria-label={targetLabel}
      className="inline-flex min-h-11 min-w-11 items-center justify-center border border-border px-3 font-mono text-xs transition-colors hover:border-accent hover:text-accent-text"
    >
      {target === "zh" ? "中文" : "EN"}
    </Link>
  );
}
