import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ContentDetail } from "@/components/content/ContentDetail";
import { JsonLd } from "@/components/content/JsonLd";

const entry = {
  kind: "article" as const,
  locale: "en" as const,
  href: "/en/engineering/example",
  frontmatter: {
    title: "Example article",
    description: "Example summary",
    seo: { title: "Example SEO", description: "Example SEO summary" },
  },
  body: "# Body",
  meta: {
    schemaVersion: 1 as const,
    id: "article:example",
    slug: "example",
    status: "archived" as const,
    createdAt: "2026-07-24",
    updatedAt: "2026-07-25",
    tags: ["architecture"],
    relatedIds: ["research:example"],
  },
};

const zhEntry = {
  ...entry,
  locale: "zh" as const,
  href: "/zh/engineering/example",
  frontmatter: {
    title: "示例文章",
    description: "示例摘要",
    seo: { title: "示例 SEO", description: "示例搜索摘要" },
  },
};

describe("ContentDetail", () => {
  it("renders locale, archive state, dates, body, and related links", () => {
    render(
      <ContentDetail
        entry={entry}
        related={[
          {
            ...entry,
            kind: "research",
            href: "/en/research/example",
            frontmatter: { ...entry.frontmatter, title: "Related research" },
          },
        ]}
        Body={() => <p>Compiled MDX body</p>}
      />,
    );
    expect(screen.getByRole("article")).toHaveAttribute("lang", "en");
    expect(
      screen.getByRole("heading", { level: 1, name: "Example article" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Archived")).toBeInTheDocument();
    expect(screen.getByText("Compiled MDX body")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Related research" }),
    ).toHaveAttribute("href", "/en/research/example");
  });

  it("renders Chinese labels, language, and exact semantic dates", () => {
    const { container } = render(
      <ContentDetail entry={zhEntry} related={[]} Body={() => <p>正文</p>} />,
    );

    expect(screen.getByRole("article")).toHaveAttribute("lang", "zh-CN");
    expect(screen.getByText("工程文章")).toBeInTheDocument();
    expect(screen.getByText("已归档")).toBeInTheDocument();
    expect(screen.getByText("创建")).toBeInTheDocument();
    expect(screen.getByText("更新")).toBeInTheDocument();

    const times = [...container.querySelectorAll("time")];
    expect(times).toHaveLength(2);
    expect(times.map((time) => time.getAttribute("dateTime"))).toEqual([
      "2026-07-24",
      "2026-07-25",
    ]);
    expect(times.map((time) => time.textContent)).toEqual([
      "2026-07-24",
      "2026-07-25",
    ]);
  });

  it("neutralizes script-breaking characters in JSON-LD", () => {
    const { container } = render(
      <JsonLd data={{ name: "</script><script>alert(1)</script>" }} />,
    );
    const script = container.querySelector("script");
    expect(script).toHaveAttribute("type", "application/ld+json");
    expect(script?.innerHTML).toBe(
      '{"name":"\\u003c/script>\\u003cscript>alert(1)\\u003c/script>"}',
    );
  });
});
