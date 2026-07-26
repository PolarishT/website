import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Landing from "@/app/(landing)/page";

describe("Landing", () => {
  it("presents Chinese-primary identity and two explicit locale entries", () => {
    render(<Landing />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "把复杂想法，做成可用系统。",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Ideas into working form.")).toHaveAttribute(
      "lang",
      "en",
    );
    expect(screen.getByRole("link", { name: "进入中文站" })).toHaveAttribute(
      "href",
      "/zh-CN",
    );
    expect(
      screen.getByRole("link", { name: "Enter English Site" }),
    ).toHaveAttribute("href", "/en");
    expect(
      within(screen.getByRole("group", { name: "选择站点语言" })).getAllByRole(
        "link",
      ),
    ).toHaveLength(2);
  });

  it("does not render the complete platform navigation", () => {
    render(<Landing />);

    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "工程" }),
    ).not.toBeInTheDocument();
  });
});
