import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ArticleDetail } from "@/features/engineering";
import { getRelatedContent } from "@/lib/content";
import {
  createContentRepositoryFixture,
  localizedArticleFixture,
} from "@/tests/fixtures/content-fixture";

describe("Engineering experience", () => {
  it("presents technical context, category, technologies, and reading time", () => {
    const repository = createContentRepositoryFixture();
    const entry = localizedArticleFixture("en");
    const { container } = render(
      <ArticleDetail
        entry={entry}
        related={getRelatedContent(repository, entry.meta.id, "en")}
        tags={["Content platform"]}
        Body={() => <p>Compiled engineering body</p>}
      />,
    );

    expect(screen.getByRole("article")).toHaveAttribute("lang", "en");
    expect(
      screen.getByRole("link", { name: "Back to content index" }),
    ).toHaveAttribute("href", "/en/engineering");
    expect(screen.getByText("8 min read")).toBeInTheDocument();
    expect(screen.getAllByText("Architecture").length).toBeGreaterThan(0);
    expect(screen.getByText("TypeScript")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Technical context" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Compiled engineering body")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Tags" })).toHaveTextContent(
      "Content platform",
    );
    expect(
      screen.getByRole("link", {
        name: "Bilingual Content Platform Reference",
      }),
    ).toHaveAttribute("href", "/en/products/example");
    expect(
      [...container.querySelectorAll("time")].map((time) => [
        time.dateTime,
        time.textContent,
      ]),
    ).toEqual([
      ["2026-07-25", "2026-07-25"],
      ["2026-07-25", "2026-07-25"],
    ]);
  });
});
