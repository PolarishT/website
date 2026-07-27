import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CollectionPage } from "@/components/content/CollectionPage";
import { FilterBar } from "@/components/content/FilterBar";

describe("content collection primitives", () => {
  it("renders link-based selected filters", () => {
    render(
      <FilterBar
        locale="en"
        basePath="/en/research"
        filters={{ tag: "retrieval", stage: "active" }}
        tagOptions={[{ id: "retrieval", label: "Retrieval" }]}
        stageOptions={[{ id: "active", label: "Active" }]}
      />,
    );
    expect(screen.getByRole("link", { name: "Retrieval" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(screen.getByRole("link", { name: "Retrieval" })).toHaveAttribute(
      "href",
      "/en/research?stage=active",
    );
    expect(screen.getByRole("link", { name: "Active" })).toHaveAttribute(
      "href",
      "/en/research?tag=retrieval",
    );
  });

  it("distinguishes Empty from No results", () => {
    const { rerender } = render(
      <CollectionPage
        locale="en"
        title="Engineering"
        description="Engineering practice."
        total={0}
        filtered={0}
        clearHref="/en/engineering"
        filters={null}
      >
        {null}
      </CollectionPage>,
    );
    expect(
      screen.getByRole("heading", { name: "This track is taking shape" }),
    ).toBeInTheDocument();

    rerender(
      <CollectionPage
        locale="en"
        title="Engineering"
        description="Engineering practice."
        total={1}
        filtered={0}
        clearHref="/en/engineering"
        filters={<p>Active filters</p>}
      >
        {null}
      </CollectionPage>,
    );
    expect(
      screen.getByRole("heading", { name: "No matching content" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Clear filters" })).toHaveAttribute(
      "href",
      "/en/engineering",
    );
  });

  it("exposes populated results as a technical content index", () => {
    render(
      <CollectionPage
        locale="en"
        title="Engineering"
        description="Engineering practice."
        total={1}
        filtered={1}
        clearHref="/en/engineering"
        filters={null}
      >
        <article>Indexed entry</article>
      </CollectionPage>,
    );

    expect(
      screen.getByRole("region", { name: "Content index" }),
    ).toHaveTextContent("Indexed entry");
    expect(
      screen.getByRole("link", { name: "Back to work index" }),
    ).toHaveAttribute("href", "/en#home-tracks-title");
  });
});
