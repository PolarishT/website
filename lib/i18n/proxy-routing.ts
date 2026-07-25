import { parseSiteLocale } from "./routing";
import type { SiteLocale } from "./types";

export type LocalePathAction =
  | { kind: "next" }
  | { kind: "localized-not-found"; locale: SiteLocale }
  | { kind: "global-not-found" };

const rootRoutes = new Set(["design-system", "favicon.ico", "sitemap.xml"]);
const localeEntries = new Set([
  "/zh",
  "/zh/engineering",
  "/zh/research",
  "/zh/products",
  "/en",
  "/en/engineering",
  "/en/research",
  "/en/products",
]);

export function classifyLocalePath(
  pathname: string,
  publicDetailPaths: ReadonlySet<string>,
): LocalePathAction {
  const normalized =
    pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const firstSegment = normalized.split("/")[1] ?? "";
  if (!firstSegment || rootRoutes.has(firstSegment)) {
    return { kind: "next" };
  }

  const locale = parseSiteLocale(firstSegment);
  if (!locale) return { kind: "global-not-found" };
  if (localeEntries.has(normalized) || publicDetailPaths.has(normalized)) {
    return { kind: "next" };
  }
  return { kind: "localized-not-found", locale };
}
