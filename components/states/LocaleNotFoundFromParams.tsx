"use client";

import { useParams } from "next/navigation";
import { LocaleNotFound } from "@/components/states/LocaleRouteState";
import { parseSiteLocale } from "@/lib/i18n";

export function LocaleNotFoundFromParams() {
  const value = useParams<{ locale?: string }>().locale;
  const locale =
    parseSiteLocale(typeof value === "string" ? value : "") ?? "zh";
  return <LocaleNotFound locale={locale} />;
}
