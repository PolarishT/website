import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/(landing)/page";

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

  it("marks English-only and mixed-language home copy", () => {
    render(<Home />);

    for (const label of [
      "Polaris / Personal Technology Platform",
      "SYSTEMS / EVIDENCE / WORKING FORM",
      "Platform Directions",
      "In the Workshop",
      "About",
      "Enterprise Knowledge Assistant",
      "Sales Agent",
    ]) {
      expect(screen.getByText(label)).toHaveAttribute("lang", "en");
    }

    expect(screen.getAllByText("Foundation")).toHaveLength(3);
    for (const foundation of screen.getAllByText("Foundation")) {
      expect(foundation).toHaveAttribute("lang", "en");
    }
    expect(screen.getAllByText("GitHub")).toHaveLength(2);
    for (const github of screen.getAllByText("GitHub")) {
      expect(github).toHaveAttribute("lang", "en");
    }
    expect(screen.getByText("RAG")).toHaveAttribute("lang", "en");
    expect(screen.getAllByText("Independent product boundary")).toHaveLength(2);
    for (const boundary of screen.getAllByText(
      "Independent product boundary",
    )) {
      expect(boundary).toHaveAttribute("lang", "en");
    }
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
      within(directions).getAllByText((_, element) => {
        return element?.textContent === "基础建设中 / Foundation";
      }),
    ).toHaveLength(3);
  });

  it("names current products without creating detail links", () => {
    render(<Home />);
    const building = screen.getByRole("region", { name: "正在构建" });

    expect(
      within(building).getByRole("heading", { name: "RAG 企业知识助手" }),
    ).toBeInTheDocument();
    expect(
      within(building).getByRole("heading", { name: "Sales Agent" }),
    ).toBeInTheDocument();
    expect(within(building).queryAllByRole("link")).toHaveLength(0);
  });
});
