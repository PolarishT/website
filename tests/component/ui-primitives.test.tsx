import type * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, expectTypeOf, it } from "vitest";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { StatusPanel } from "@/components/ui/StatusPanel";
import { Surface } from "@/components/ui/Surface";

describe("UI primitives", () => {
  it("excludes anchor event handler props", () => {
    expectTypeOf<React.ComponentProps<typeof ButtonLink>>().not.toHaveProperty(
      "onClick",
    );
    expectTypeOf<React.ComponentProps<typeof ButtonLink>>().not.toHaveProperty(
      "onKeyDown",
    );
    expectTypeOf<React.ComponentProps<typeof ButtonLink>>().not.toHaveProperty(
      "onFocus",
    );
  });

  it("preserves link semantics and exposes variants", () => {
    const { rerender } = render(
      <ButtonLink href="/#engineering" variant="primary">
        浏览方向
      </ButtonLink>,
    );

    expect(screen.getByRole("link", { name: "浏览方向" })).toHaveAttribute(
      "href",
      "/#engineering",
    );
    expect(screen.getByRole("link", { name: "浏览方向" })).toHaveAttribute(
      "data-variant",
      "primary",
    );

    rerender(
      <ButtonLink href="/unavailable" disabled>
        暂不可用
      </ButtonLink>,
    );

    expect(screen.getByText("暂不可用")).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(screen.getByText("暂不可用")).not.toHaveAttribute("href");
  });

  it("renders containers and semantic surfaces without changing content", () => {
    render(
      <Container data-testid="container">
        <Surface as="article" shadow>
          可复用内容
        </Surface>
      </Container>,
    );

    expect(screen.getByTestId("container")).toHaveTextContent("可复用内容");
    expect(screen.getByRole("article")).toBeInTheDocument();
  });

  it.each([
    ["loading", "status"],
    ["empty", "region"],
    ["error", "alert"],
    ["not-found", "region"],
  ] as const)("gives %s status the expected semantic role", (kind, role) => {
    render(
      <StatusPanel
        kind={kind}
        eyebrow="状态"
        title={`${kind} title`}
        description={`${kind} description`}
      />,
    );

    expect(
      screen.getByRole(role, { name: `${kind} title` }),
    ).toBeInTheDocument();
  });
});
