import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ResearchDetail, ResearchTimeline } from "@/features/research";
import { localizedResearchFixture } from "@/tests/fixtures/content-fixture";

describe("Research experience", () => {
  it("renders a semantic timeline only from real nodes", () => {
    const entry = localizedResearchFixture("en");
    const { rerender } = render(
      <ResearchTimeline locale="en" items={entry.meta.timeline} />,
    );

    expect(
      screen.getByRole("list", { name: "Research timeline" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Define the evaluation baseline"),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(1);

    rerender(<ResearchTimeline locale="en" items={[]} />);
    expect(
      screen.queryByRole("list", { name: "Research timeline" }),
    ).not.toBeInTheDocument();
  });

  it("keeps inconclusive evidence visible in the detail", () => {
    const { container } = render(
      <ResearchDetail
        entry={localizedResearchFixture("en")}
        related={[]}
        tags={["Retrieval"]}
        Body={() => <p>Compiled research body</p>}
      />,
    );

    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText("Inconclusive")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Experiments" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Conclusions" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Small query set")).toBeInTheDocument();
    expect(screen.getByText("Compare candidates.")).toBeInTheDocument();
    expect(screen.getByText("The sample is insufficient.")).toBeInTheDocument();
    expect(screen.getByText("Continue measuring.")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Schema.org ScholarlyArticle" }),
    ).toHaveAttribute("target", "_blank");
    expect(
      screen.getByRole("link", { name: "Schema.org ScholarlyArticle" }),
    ).toHaveAttribute("rel", "noreferrer noopener");
    expect(
      [...container.querySelectorAll("time")].map((time) => time.dateTime),
    ).toEqual([
      "2026-07-25",
      "2026-07-25",
      "2026-07-24",
      "2026-07-24",
      "2026-07-25",
    ]);
  });
});
