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

  it("uses Chinese and renders the stable shell in document order", () => {
    const markup = renderToStaticMarkup(<RootLayout>page-content</RootLayout>);

    expect(markup).toContain('<html lang="zh-CN"');
    expect(markup).toContain("--font-newsreader");
    const skip = markup.indexOf('href="#main-content"');
    const header = markup.indexOf("<header");
    const main = markup.indexOf('<main id="main-content"');
    const content = markup.indexOf("page-content");
    const footer = markup.indexOf("<footer");
    const analytics = markup.indexOf('data-testid="analytics"');

    expect(skip).toBeGreaterThan(-1);
    expect(skip).toBeLessThan(header);
    expect(header).toBeLessThan(main);
    expect(main).toBeLessThan(content);
    expect(content).toBeLessThan(footer);
    expect(footer).toBeLessThan(analytics);
  });
});
