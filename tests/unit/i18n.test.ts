import { describe, expect, it } from "vitest";
import {
  localeHome,
  parseSiteLocale,
  switchLocaleHref,
  toHtmlLang,
} from "@/lib/i18n";

describe("locale routing", () => {
  it("accepts only supported locales and maps document languages", () => {
    expect(parseSiteLocale("zh-CN")).toBe("zh");
    expect(parseSiteLocale("en")).toBe("en");
    expect(parseSiteLocale("fr")).toBeNull();
    expect(toHtmlLang("zh")).toBe("zh-CN");
    expect(toHtmlLang("en")).toBe("en");
  });

  it("preserves supported Home, listing, detail, and listing filters", () => {
    expect(localeHome("zh")).toBe("/zh-CN");
    expect(localeHome("en")).toBe("/en");
    expect(
      switchLocaleHref(
        "/zh-CN/research",
        new URLSearchParams("tag=retrieval&stage=active&unsafe=value"),
        "en",
      ),
    ).toBe("/en/research?tag=retrieval&stage=active");
    expect(
      switchLocaleHref(
        "/en/products/bilingual-content-platform",
        new URLSearchParams("tag=bilingual"),
        "zh",
      ),
    ).toBe("/zh-CN/products/bilingual-content-platform");
    expect(
      switchLocaleHref(
        "/zh-CN/engineering",
        new URLSearchParams("tag=architecture&stage=active"),
        "en",
      ),
    ).toBe("/en/engineering?tag=architecture");
  });

  it("falls back to target Home for unsupported paths", () => {
    expect(
      switchLocaleHref("/design-system", new URLSearchParams(), "en"),
    ).toBe("/en");
  });
});
