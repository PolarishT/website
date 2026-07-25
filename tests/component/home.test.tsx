import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";

describe("Home", () => {
  it("exposes the starter heading and primary resources", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "To get started, edit the page.tsx file.",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Templates" })).toHaveAttribute(
      "href",
      expect.stringContaining("vercel.com/templates"),
    );
    expect(screen.getByRole("link", { name: "Documentation" })).toHaveAttribute(
      "href",
      expect.stringContaining("nextjs.org/docs"),
    );
  });

  it("preserves the Vercel logomark aspect ratio", () => {
    render(<Home />);

    expect(screen.getByAltText("Vercel logomark")).toHaveAttribute(
      "width",
      "16",
    );
    expect(screen.getByAltText("Vercel logomark")).toHaveAttribute(
      "height",
      "14",
    );
  });
});
