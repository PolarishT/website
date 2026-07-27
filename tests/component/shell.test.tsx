import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LanguageSwitcher } from "@/components/shell/LanguageSwitcher";
import { SiteFooter } from "@/components/shell/SiteFooter";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { siteCopy } from "@/lib/i18n";

const navigationMocks = vi.hoisted(() => ({
  pathname: vi.fn(),
  searchParams: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: navigationMocks.pathname,
  useSearchParams: navigationMocks.searchParams,
}));

describe("application shell", () => {
  beforeEach(() => {
    navigationMocks.pathname.mockReturnValue("/zh/engineering");
    navigationMocks.searchParams.mockReturnValue(
      new URLSearchParams("tag=architecture"),
    );
  });

  it("keeps the header focused on brand and locale while the footer retains the index", () => {
    render(
      <>
        <SiteHeader locale="en" />
        <SiteFooter locale="en" />
      </>,
    );

    const header = screen.getByRole("banner");
    expect(header).toHaveAttribute("data-shell", "signal");
    expect(
      screen.queryByRole("navigation", { name: "Primary navigation" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Open navigation" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Polaris Home" })).toHaveAttribute(
      "href",
      "/en",
    );
    expect(
      screen.getByRole("navigation", { name: "Footer navigation" }),
    ).toBeInTheDocument();
  });

  it("switches locale while preserving the current listing and filter", () => {
    render(
      <LanguageSwitcher
        locale="zh"
        targetLabel={siteCopy.zh.language.targetLabel}
      />,
    );

    const switcher = screen.getByRole("link", {
      name: "Switch to English",
    });
    expect(switcher).toHaveAttribute(
      "href",
      "/en/engineering?tag=architecture",
    );
    expect(switcher).toHaveAttribute("lang", "en");
  });
});
