import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LocaleError from "@/components/states/LocaleError";
import { LocaleNotFound } from "@/components/states/LocaleRouteState";

const useParams = vi.fn();
vi.mock("next/navigation", () => ({ useParams: () => useParams() }));

describe("locale route states", () => {
  beforeEach(() => useParams.mockReturnValue({ locale: "en" }));

  it("keeps Not Found recovery in the current locale", () => {
    render(<LocaleNotFound />);

    expect(
      screen.getByRole("heading", { name: "This page was not found" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Return to English Home" }),
    ).toHaveAttribute("href", "/en");
  });

  it("retries a localized error without exposing the exception", () => {
    const reset = vi.fn();
    render(<LocaleError error={new Error("secret stack")} reset={reset} />);

    expect(screen.queryByText("secret stack")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(reset).toHaveBeenCalledOnce();
  });

  it("keeps the earlier explicit-locale recovery contract", () => {
    render(<LocaleNotFound locale="zh" />);

    expect(screen.getByRole("link", { name: "返回中文首页" })).toHaveAttribute(
      "href",
      "/zh",
    );
  });
});
