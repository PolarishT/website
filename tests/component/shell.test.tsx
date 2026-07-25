import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MobileMenu } from "@/components/shell/MobileMenu";
import { SiteFooter } from "@/components/shell/SiteFooter";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { siteNavigation } from "@/lib/site-navigation";

describe("application shell", () => {
  it("keeps header and footer navigation aligned with the shared source", () => {
    render(
      <>
        <SiteHeader />
        <SiteFooter />
      </>,
    );

    const primary = screen.getByRole("navigation", { name: "主导航" });
    const footer = screen.getByRole("navigation", { name: "页脚导航" });

    for (const item of siteNavigation) {
      expect(
        within(primary).getByRole("link", { name: item.label }),
      ).toHaveAttribute("href", item.href);
      expect(
        within(footer).getByRole("link", { name: item.label }),
      ).toHaveAttribute("href", item.href);
    }
  });

  it("closes the mobile menu on Escape and restores trigger focus", () => {
    render(<MobileMenu items={siteNavigation} />);

    const trigger = screen.getByRole("button", { name: "打开导航" });
    fireEvent.click(trigger);

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("navigation", { name: "移动导航" }),
    ).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });

    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("navigation", { name: "移动导航" }),
    ).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("closes the mobile menu on a second click or navigation selection", () => {
    render(<MobileMenu items={siteNavigation} />);

    const trigger = screen.getByRole("button", { name: "打开导航" });
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "关闭导航" }));
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("link", { name: "工程" }));
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
