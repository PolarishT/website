import { describe, expect, test } from "vitest";

import { selectLocaleFromAcceptLanguage } from "@/lib/i18n/accept-language";

describe("selectLocaleFromAcceptLanguage", () => {
  test.each([
    { header: null, locale: "en" },
    { header: undefined, locale: "en" },
    { header: "", locale: "en" },
    { header: "zh-CN,zh;q=0.9,en;q=0.8", locale: "zh" },
    { header: "zh-Hant-TW,en;q=0.8", locale: "zh" },
    { header: "en-AU,en;q=0.9,zh;q=0.8", locale: "en" },
    { header: "en;q=0.4,zh-Hant;q=0.9", locale: "zh" },
    { header: "zh;q=0.7,en;q=0.7", locale: "zh" },
    { header: "en;q=0.7,zh;q=0.7", locale: "en" },
    { header: "zh;q=0,en;q=0.5", locale: "en" },
    { header: "zh;q=broken,en;q=0.5", locale: "en" },
    { header: "zh;q=1.5,en;q=0.5", locale: "en" },
    { header: "*,fr-FR;q=0.9", locale: "en" },
    { header: "de-DE,fr;q=0.8", locale: "en" },
  ])("selects $locale for $header", ({ header, locale }) => {
    expect(selectLocaleFromAcceptLanguage(header)).toBe(locale);
  });
});
