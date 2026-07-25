import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/font/google", () => ({
  Geist: () => ({ variable: "--font-geist-sans" }),
  Geist_Mono: () => ({ variable: "--font-geist-mono" }),
  Newsreader: () => ({ variable: "--font-newsreader" }),
}));

vi.mock("@vercel/analytics/next", () => ({
  Analytics: () => <div data-testid="analytics" />,
}));

import RootLayout, { metadata } from "@/app/layout";

describe("RootLayout", () => {
  it("publishes the approved default metadata", () => {
    expect(metadata.title).toBe("Polaris｜工程、研究与产品");
    expect(metadata.description).toBe(
      "Polaris 的个人技术平台，记录工程实践、研究探索与产品构建。",
    );
  });

  it("uses Chinese as the document language and mounts analytics after content", () => {
    const markup = renderToStaticMarkup(
      <RootLayout>
        <main>page-content</main>
      </RootLayout>,
    );

    expect(markup).toContain('<html lang="zh-CN"');
    expect(markup.indexOf("page-content")).toBeLessThan(
      markup.indexOf('data-testid="analytics"'),
    );
  });

  it("adds the Newsreader font variable to the document root", () => {
    const markup = renderToStaticMarkup(
      <RootLayout>
        <main>page-content</main>
      </RootLayout>,
    );

    expect(markup).toContain("--font-newsreader");
  });
});
