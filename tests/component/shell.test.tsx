import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LanguageSwitcher } from "@/components/shell/LanguageSwitcher";
import { MobileMenu } from "@/components/shell/MobileMenu";
import { SiteFooter } from "@/components/shell/SiteFooter";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { getSiteNavigation } from "@/lib/site-navigation";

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

  it("keeps English header and footer navigation aligned with localized routes", () => {
    render(
      <>
        <SiteHeader locale="en" />
        <SiteFooter locale="en" />
      </>,
    );

    const primary = screen.getByRole("navigation", {
      name: "Primary navigation",
    });
    const footer = screen.getByRole("navigation", {
      name: "Footer navigation",
    });

    for (const item of getSiteNavigation("en")) {
      expect(
        within(primary).getByRole("link", { name: item.label }),
      ).toHaveAttribute("href", item.href);
      expect(
        within(footer).getByRole("link", { name: item.label }),
      ).toHaveAttribute("href", item.href);
    }
  });

  it("switches locale while preserving the current listing and filter", () => {
    render(<LanguageSwitcher locale="zh" />);

    expect(
      screen.getByRole("link", { name: "Switch to English" }),
    ).toHaveAttribute("href", "/en/engineering?tag=architecture");
  });

  it("closes the English mobile menu on Escape and restores trigger focus", () => {
    render(<MobileMenu locale="en" items={getSiteNavigation("en")} />);

    const trigger = screen.getByRole("button", { name: "Open navigation" });
    fireEvent.click(trigger);

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("navigation", { name: "Mobile navigation" }),
    ).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });

    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("navigation", { name: "Mobile navigation" }),
    ).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("closes the Chinese mobile menu on a second click or navigation selection", () => {
    render(<MobileMenu locale="zh" items={getSiteNavigation("zh")} />);

    const trigger = screen.getByRole("button", { name: "打开导航" });
    fireEvent.click(trigger);
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);
    const engineering = screen.getByRole("link", { name: "工程" });
    engineering.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(engineering);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
