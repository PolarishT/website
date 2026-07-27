import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LocaleHome } from "@/components/home/LocaleHome";
import { getSelectedHomeContent } from "@/features/home";
import { createContentRepositoryFixture } from "@/tests/fixtures/content-fixture";

describe("LocaleHome", () => {
  it("renders complete Chinese Home navigation and real selected content", () => {
    const selected = getSelectedHomeContent(
      createContentRepositoryFixture(),
      "zh",
    );

    const { container } = render(
      <LocaleHome locale="zh" selected={selected} />,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "让判断形成系统。" }),
    ).toBeInTheDocument();
    const engineeringLink = screen.getByRole("link", { name: "探索工程" });
    expect(engineeringLink).toHaveAttribute("href", "/zh/engineering");
    expect(engineeringLink).toHaveClass("card-link");
    expect(screen.getByRole("link", { name: "探索工作索引" })).toHaveAttribute(
      "href",
      "#home-tracks-title",
    );
    expect(screen.getByTestId("signal-flow")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(screen.getByText("信号摄取")).toBeInTheDocument();
    expect(screen.getByText("工程 / 研究 / 产品")).toBeInTheDocument();
    expect(screen.queryByText("03 nodes")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "当前工作" }),
    ).not.toBeInTheDocument();
    expect(container.querySelectorAll(".home-snap-section")).toHaveLength(2);
    expect(screen.getByRole("region", { name: "三条主线" })).toHaveAttribute(
      "data-work-index",
      "true",
    );
    expect(
      screen.getAllByRole("article", { name: /工程|研究|产品/ }),
    ).toHaveLength(3);
    expect(
      screen.getByRole("heading", { name: "构建可校验的内容关系图" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "构建可校验的内容关系图" }),
    ).toHaveClass("card-link");
    expect(
      container.querySelectorAll('a[href="/zh/engineering"]'),
    ).toHaveLength(1);
  });

  it("renders complete English Home copy and routes", () => {
    const selected = getSelectedHomeContent(
      createContentRepositoryFixture(),
      "en",
    );

    render(<LocaleHome locale="en" selected={selected} />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Turn judgment into systems.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Explore Research" }),
    ).toHaveAttribute("href", "/en/research");
    expect(
      screen.getByRole("link", { name: "Explore work index" }),
    ).toHaveAttribute("href", "#home-tracks-title");
    expect(
      screen.queryByRole("heading", { name: "Current work" }),
    ).not.toBeInTheDocument();
  });

  it("features one real selection without repeating it into empty tracks", () => {
    const selected = getSelectedHomeContent(
      createContentRepositoryFixture(),
      "zh",
    );

    render(
      <LocaleHome
        locale="zh"
        selected={{ ...selected, research: null, products: null }}
      />,
    );

    const region = screen.getByRole("region", { name: "精选内容" });
    expect(within(region).getByRole("article")).toHaveAttribute(
      "data-home-featured",
      "true",
    );
    expect(
      within(region).getAllByRole("heading", { name: "这里正在形成" }),
    ).toHaveLength(2);
    expect(
      within(region).getAllByRole("heading", {
        name: "构建可校验的内容关系图",
      }),
    ).toHaveLength(1);
  });

  it.each(["research", "products"] as const)(
    "positions a sole %s selection in the featured grid slot",
    (track) => {
      const selected = getSelectedHomeContent(
        createContentRepositoryFixture(),
        "en",
      );

      render(
        <LocaleHome
          locale="en"
          selected={{
            engineering: null,
            research: track === "research" ? selected.research : null,
            products: track === "products" ? selected.products : null,
          }}
        />,
      );

      expect(
        screen
          .getByRole("region", { name: "Selected content" })
          .querySelector("[data-home-featured='true']"),
      ).toHaveClass("lg:col-start-1", "lg:row-start-1", "lg:row-span-2");
    },
  );
});
