import { siteCopy, type SiteLocale } from "@/lib/i18n";

export function getSiteNavigation(locale: SiteLocale) {
  const copy = siteCopy[locale].nav;
  return [
    { id: "home", label: copy.home, href: `/${locale}` },
    {
      id: "engineering",
      label: copy.engineering,
      href: `/${locale}/engineering`,
    },
    {
      id: "research",
      label: copy.research,
      href: `/${locale}/research`,
    },
    {
      id: "products",
      label: copy.products,
      href: `/${locale}/products`,
    },
  ] as const;
}

export type SiteNavigationItem = ReturnType<typeof getSiteNavigation>[number];
