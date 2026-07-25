import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LocaleNotFound } from "@/components/states/LocaleRouteState";

const useParams = vi.fn();

vi.mock("next/navigation", () => ({
  useParams: () => useParams(),
}));

describe("localized route states", () => {
  beforeEach(() => {
    useParams.mockReturnValue({ locale: "en" });
  });

  it("keeps Not Found recovery in the current locale", () => {
    render(<LocaleNotFound />);

    expect(
      screen.getByRole("heading", { name: "This page was not found" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Return to English Home" }),
    ).toHaveAttribute("href", "/en");
  });
});
