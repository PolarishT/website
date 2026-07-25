export const siteLocales = ["zh", "en"] as const;

export type SiteLocale = (typeof siteLocales)[number];
export type HtmlLanguage = "zh-CN" | "en";
export type TrackSegment = "engineering" | "research" | "products";
