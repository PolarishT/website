import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/font/google", () => ({
  Geist: () => ({ variable: "--font-geist-sans" }),
  Geist_Mono: () => ({ variable: "--font-geist-mono" }),
}));

vi.mock("@vercel/analytics/next", () => ({
  Analytics: () => null,
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/zh",
  useSearchParams: () => new URLSearchParams(),
}));

import { RootDocument } from "@/components/shell/RootDocument";

describe("RootDocument", () => {
  it("renders the Chinese-primary Landing document without the full shell", () => {
    const markup = renderToStaticMarkup(
      <RootDocument lang="zh-CN">landing-content</RootDocument>,
    );

    expect(markup).toContain('<html lang="zh-CN"');
    expect(markup).toContain('data-scroll-behavior="smooth"');
    expect(markup).not.toContain("--font-newsreader");
    expect(markup).toContain("landing-content");
    expect(markup).not.toContain("<header");
    expect(markup).not.toContain("<footer");
  });

  it("renders an English locale document in stable shell order", () => {
    const markup = renderToStaticMarkup(
      <RootDocument lang="en" locale="en">
        page-content
      </RootDocument>,
    );

    expect(markup).toContain('<html lang="en"');
    const skip = markup.indexOf('href="#main-content"');
    const header = markup.indexOf("<header");
    const main = markup.indexOf('<main id="main-content"');
    const content = markup.indexOf("page-content");
    const footer = markup.indexOf("<footer");

    expect(skip).toBeGreaterThan(-1);
    expect(skip).toBeLessThan(header);
    expect(header).toBeLessThan(main);
    expect(main).toBeLessThan(content);
    expect(content).toBeLessThan(footer);
  });

  it("renders the Chinese locale shell with its public prefix", () => {
    const markup = renderToStaticMarkup(
      <RootDocument lang="zh-CN" locale="zh">
        page-content
      </RootDocument>,
    );

    expect(markup).toContain('<html lang="zh-CN"');
    expect(markup).toContain('href="/zh"');
  });
});
