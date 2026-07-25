import type { HTMLAttributes } from "react";

type SurfaceElement = "article" | "div" | "section";

type SurfaceProps = HTMLAttributes<HTMLElement> & {
  as?: SurfaceElement;
  shadow?: boolean;
};

export function Surface({
  as: Element = "div",
  shadow = false,
  className = "",
  ...props
}: SurfaceProps) {
  return (
    <Element
      className={`rounded-[var(--radius-surface)] border border-border bg-surface ${
        shadow ? "surface--shadow" : ""
      } ${className}`.trim()}
      {...props}
    />
  );
}
