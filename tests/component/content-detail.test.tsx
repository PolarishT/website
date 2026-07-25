import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ContentDetail } from "@/components/content/ContentDetail";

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
});
