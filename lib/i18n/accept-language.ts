import type { SiteLocale } from "./types";

type LanguagePreference = {
  index: number;
  quality: number;
  range: string;
};

const languageRangePattern = /^[a-z]{1,8}(?:-[a-z0-9]{1,8})*$/i;

export function selectLocaleFromAcceptLanguage(
  header: string | null | undefined,
): SiteLocale {
  if (!header) {
    return "en";
  }

  const preferences = header
    .split(",")
    .map<LanguagePreference | null>((entry, index) => {
      const [rawRange = "", ...parameters] = entry.trim().split(";");
      const range = rawRange.trim().toLowerCase();
      let quality = 1;

      for (const parameter of parameters) {
        const match = parameter.trim().match(/^q\s*=\s*(.+)$/i);

        if (!match) {
          continue;
        }

        const parsedQuality = Number(match[1]);
        quality =
          Number.isFinite(parsedQuality) &&
          parsedQuality >= 0 &&
          parsedQuality <= 1
            ? parsedQuality
            : 0;
      }

      if (range === "*" || !languageRangePattern.test(range) || quality <= 0) {
        return null;
      }

      return { index, quality, range };
    })
    .filter((preference): preference is LanguagePreference =>
      Boolean(preference),
    )
    .sort(
      (left, right) => right.quality - left.quality || left.index - right.index,
    );

  for (const { range } of preferences) {
    if (range === "zh" || range.startsWith("zh-")) {
      return "zh";
    }

    if (range === "en" || range.startsWith("en-")) {
      return "en";
    }
  }

  return "en";
}
