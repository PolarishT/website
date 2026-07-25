import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ErrorPage from "@/app/(landing)/error";
import Loading from "@/app/(landing)/loading";
import { GlobalNotFoundContent } from "@/components/states/GlobalNotFoundContent";

describe("route states", () => {
  it("announces loading without an invented percentage", () => {
    render(<Loading />);

    expect(
      screen.getByRole("status", { name: "正在整理页面" }),
    ).toHaveTextContent("请稍候");
    expect(screen.getByRole("status")).not.toHaveTextContent("%");
  });

  it("shows safe error actions without exposing the exception", () => {
    const reset = vi.fn();
    render(
      <ErrorPage error={new Error("secret stack detail")} reset={reset} />,
    );

    expect(
      screen.getByRole("alert", { name: "页面暂时无法完成" }),
    ).not.toHaveTextContent("secret stack detail");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(reset).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "返回首页" })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("offers a clear return path for unknown routes", () => {
    render(<GlobalNotFoundContent />);

    expect(
      screen.getByRole("region", { name: "没有找到这个页面" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "返回首页" })).toHaveAttribute(
      "href",
      "/",
    );
  });
});
