import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import DesignSystemPage, { metadata } from "@/app/(landing)/design-system/page";

describe("DesignSystemPage", () => {
  it("is excluded from indexing", () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });

  it("shows tokens, components, themes, and all state examples", () => {
    render(<DesignSystemPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "设计系统检查页" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Light / Signal Frost")).toBeInTheDocument();
    expect(screen.getByText("Dark / Deep Navy")).toBeInTheDocument();
    expect(screen.getByText("Display / Geist Sans")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "信号流与动效" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/prefers-reduced-motion/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "主要操作" })).toHaveAttribute(
      "data-variant",
      "primary",
    );
    expect(screen.getByRole("link", { name: "次要操作" })).toHaveAttribute(
      "data-variant",
      "secondary",
    );
    expect(screen.getByRole("link", { name: "安静操作" })).toHaveAttribute(
      "data-variant",
      "quiet",
    );
    expect(screen.getByText("不可用")).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByText("不可用")).not.toHaveAttribute("href");
    expect(screen.getByText("不可用")).toHaveAttribute("tabindex", "-1");
    expect(
      screen.getByRole("status", { name: "正在整理页面" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "这里还没有内容" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("alert", { name: "页面暂时无法完成" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "没有找到这个页面" }),
    ).toBeInTheDocument();
    [
      "正在整理页面",
      "这里还没有内容",
      "页面暂时无法完成",
      "没有找到这个页面",
    ].forEach((title) => {
      expect(
        screen.getByRole("heading", { level: 3, name: title }),
      ).toBeInTheDocument();
    });
  });
});
