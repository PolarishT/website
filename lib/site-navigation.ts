export const siteNavigation = [
  { label: "工程", englishLabel: "Engineering", href: "/#engineering" },
  { label: "研究", englishLabel: "Research", href: "/#research" },
  { label: "产品", englishLabel: "Products", href: "/#products" },
  { label: "关于", englishLabel: "About", href: "/#about" },
] as const;

export type SiteNavigationItem = (typeof siteNavigation)[number];
