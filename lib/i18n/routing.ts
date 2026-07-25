import type { HtmlLanguage, SiteLocale } from "./types";

const localizedPath =
  /^\/(?:zh|en)(\/(?:engineering|research|products)(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?)?\/?$/;

export function parseSiteLocale(value: string): SiteLocale | null {
  return value === "zh" || value === "en" ? value : null;
}

export function toHtmlLang(locale: SiteLocale): HtmlLanguage {
  return locale === "zh" ? "zh-CN" : "en";
}

export function localeHome(locale: SiteLocale): `/${SiteLocale}` {
  return `/${locale}`;
}

export function switchLocaleHref(
  pathname: string,
  searchParams: URLSearchParams,
  targetLocale: SiteLocale,
): string {
  const match = pathname.match(localizedPath);
  if (!match) return localeHome(targetLocale);

  const suffix = match[1] ?? "";
  const target = `${localeHome(targetLocale)}${suffix}`;
  const listing = suffix.match(/^\/(engineering|research|products)$/)?.[1];
  if (!listing) return target;

  const next = new URLSearchParams();
  const allowedKeys =
    listing === "engineering"
      ? (["tag"] as const)
      : (["tag", "stage"] as const);
  for (const key of allowedKeys) {
    const value = searchParams.get(key);
    if (value) next.set(key, value);
  }
  const query = next.toString();
  return query ? `${target}?${query}` : target;
}
