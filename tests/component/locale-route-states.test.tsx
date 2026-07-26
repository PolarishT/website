import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LocaleError from "@/components/states/LocaleError";
import {
  LocaleLoading,
  LocaleNotFound,
} from "@/components/states/LocaleRouteState";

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
      "/zh-CN",
    );
  });

  it("uses the Chinese route parameter for localized loading", () => {
    useParams.mockReturnValue({ locale: "zh-CN" });
    render(<LocaleLoading />);

    expect(
      screen.getByRole("heading", { name: "正在整理页面" }),
    ).toBeInTheDocument();
  });

  it("uses English loading copy for the English route parameter", () => {
    render(<LocaleLoading />);

    expect(
      screen.getByRole("heading", { name: "Preparing the page" }),
    ).toBeInTheDocument();
  });

  it("falls back to Chinese loading copy for an invalid route parameter", () => {
    useParams.mockReturnValue({ locale: "fr" });
    render(<LocaleLoading />);

    expect(
      screen.getByRole("heading", { name: "正在整理页面" }),
    ).toBeInTheDocument();
  });
});
