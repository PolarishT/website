import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LocaleNotFound } from "@/components/states/LocaleRouteState";

describe("localized route states", () => {
  it.each([
    ["zh", "/zh", "返回中文首页"],
    ["en", "/en", "Return to English Home"],
  ] as const)("server-renders the %s recovery", (locale, href, action) => {
    const markup = renderToStaticMarkup(<LocaleNotFound locale={locale} />);

    expect(markup).toContain(`href="${href}"`);
    expect(markup).toContain(action);
  });
});
