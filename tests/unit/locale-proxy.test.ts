import { describe, expect, it } from "vitest";
import { classifyLocalePath } from "@/lib/i18n/proxy-routing";

const publicDetails = new Set([
  "/zh-CN/engineering/validated-content-graph",
  "/en/engineering/validated-content-graph",
]);

describe("locale proxy routing", () => {
  it.each([
    "/",
    "/design-system",
    "/zh-CN",
    "/en/research",
    "/zh-CN/engineering/validated-content-graph",
  ])("passes governed public routes through: %s", (pathname) => {
    expect(classifyLocalePath(pathname, publicDetails)).toEqual({
      kind: "next",
    });
  });

  it.each(["/en/unknown", "/zh-CN/engineering/draft-entry"])(
    "selects a localized fallback for supported-locale misses: %s",
    (pathname) => {
      expect(classifyLocalePath(pathname, publicDetails)).toEqual({
        kind: "localized-not-found",
        locale: pathname.startsWith("/en") ? "en" : "zh",
      });
    },
  );

  it.each([
    "/fr",
    "/fr/unknown",
    "/fr/engineering/validated-content-graph",
    "/locale-fallback/en",
    "/global-fallback",
  ])("selects the global fallback outside governed locales: %s", (pathname) => {
    expect(classifyLocalePath(pathname, publicDetails)).toEqual({
      kind: "global-not-found",
    });
  });
});
