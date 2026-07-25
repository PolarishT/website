import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";

describe("Home", () => {
  it("presents the approved Chinese title and English supporting line", () => {
    render(<Home />);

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
    expect(screen.getByRole("link", { name: "浏览方向" })).toHaveAttribute(
      "href",
      "#directions",
    );
    expect(screen.getByRole("link", { name: "查看 GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/PolarishT",
    );
  });

  it("renders three truthful domain cards with foundation status", () => {
    render(<Home />);
    const directions = screen.getByRole("region", { name: "三个方向" });

    for (const name of ["工程", "研究", "产品"]) {
      expect(
        within(directions).getByRole("heading", { name }),
      ).toBeInTheDocument();
    }
    expect(
      within(directions).getAllByText("基础建设中 / Foundation"),
    ).toHaveLength(3);
  });

  it("names current products without creating detail links", () => {
    render(<Home />);
    const building = screen.getByRole("region", { name: "正在构建" });

    expect(within(building).getByText("RAG 企业知识助手")).toBeInTheDocument();
    expect(within(building).getByText("Sales Agent")).toBeInTheDocument();
    expect(within(building).queryAllByRole("link")).toHaveLength(0);
  });
});
