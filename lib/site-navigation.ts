import { localeRoute, siteCopy, type SiteLocale } from "@/lib/i18n";

export function getSiteNavigation(locale: SiteLocale) {
  const copy = siteCopy[locale].nav;
  return [
    { id: "home", label: copy.home, href: localeRoute(locale) },
    {
      id: "engineering",
      label: copy.engineering,
      href: localeRoute(locale, "/engineering"),
    },
    {
      id: "research",
      label: copy.research,
      href: localeRoute(locale, "/research"),
    },
    {
      id: "products",
      label: copy.products,
      href: localeRoute(locale, "/products"),
    },
  ] as const;
}

export type SiteNavigationItem = ReturnType<typeof getSiteNavigation>[number];
