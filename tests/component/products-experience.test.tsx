import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  ProductCard,
  ProductDemoState,
  ProductDetail,
} from "@/features/products";
import { localizedProductFixture } from "@/tests/fixtures/content-fixture";

describe("Products experience", () => {
  it("summarizes stage, latest version, capability count, and Demo state", () => {
    const entry = localizedProductFixture("en");
    const olderVersion = {
      ...entry.meta.versions[0],
      version: "foundation-1",
      releasedAt: "2026-07-25",
    };
    const newerVersion = {
      ...entry.meta.versions[0],
      version: "foundation-2",
      releasedAt: "2026-08-01",
    };
    const { rerender } = render(
      <ProductCard
        entry={{
          ...entry,
          meta: {
            ...entry.meta,
            versions: [olderVersion, newerVersion],
          },
        }}
        tags={["Content platform"]}
      />,
    );

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.getByText("Latest foundation-2")).toBeInTheDocument();
    expect(screen.getByText("1 capability")).toBeInTheDocument();
    expect(screen.getByText("Demo unavailable")).toBeInTheDocument();

    rerender(
      <ProductCard
        entry={{
          ...entry,
          meta: {
            ...entry.meta,
            demoUrl: "https://example.com/product-demo",
            capabilities: [
              ...entry.meta.capabilities,
              {
                id: "search",
                title: { zh: "搜索", en: "Search" },
                description: {
                  zh: "搜索内容。",
                  en: "Searches content.",
                },
              },
            ],
          },
        }}
        tags={["Content platform"]}
      />,
    );
    expect(screen.getByText("2 capabilities")).toBeInTheDocument();
    expect(screen.getByText("Demo available")).toBeInTheDocument();
  });

  it("renders explicit Unavailable state without a fake or disabled link", () => {
    render(<ProductDemoState locale="en" />);

    expect(
      screen.getByRole("heading", { name: "Demo unavailable" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("renders a safe actionable link only for a validated Demo URL", () => {
    render(
      <ProductDemoState
        locale="en"
        demoUrl="https://example.com/product-demo"
        contentId="product:example"
      />,
    );

    expect(
      screen.getByRole("link", { name: "Open product demo" }),
    ).toHaveAttribute("href", "https://example.com/product-demo");
    expect(
      screen.getByRole("link", { name: "Open product demo" }),
    ).toHaveAttribute("rel", "noreferrer noopener");
  });

  it("requires a stable content id for an actionable Demo", () => {
    expect(() =>
      render(
        <ProductDemoState
          locale="en"
          demoUrl="https://example.com/product-demo"
        />,
      ),
    ).toThrowError(
      "ProductDemoState requires contentId for an actionable demo",
    );
  });

  it("keeps architecture, versions, capabilities, and limitations complete", () => {
    const { container } = render(
      <ProductDetail
        entry={localizedProductFixture("en")}
        related={[]}
        tags={["Content platform"]}
        Body={() => <p>Compiled product body</p>}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Architecture" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Versions" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Capabilities" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Limitations" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Example architecture.")).toBeInTheDocument();
    expect(screen.getByText("foundation-1")).toBeInTheDocument();
    expect(screen.getByText("Validation")).toBeInTheDocument();
    expect(screen.getByText("Reference only")).toBeInTheDocument();
    expect(screen.getByText("Compiled product body")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Demo unavailable" }),
    ).toBeInTheDocument();
    expect(
      [...container.querySelectorAll("time")].map((time) => time.dateTime),
    ).toEqual(["2026-07-25", "2026-07-25", "2026-07-25"]);
  });
});
