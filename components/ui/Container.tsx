import type { ComponentPropsWithoutRef } from "react";

export function Container({
  className = "",
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      className={`mx-auto w-full max-w-[var(--layout-container)] px-[var(--space-page-inline)] ${className}`.trim()}
      {...props}
    />
  );
}
