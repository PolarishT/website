import type { ReactNode } from "react";

export function StatusPill({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "accent";
}) {
  return (
    <span
      data-tone={tone}
      className="status-pill inline-flex min-h-7 items-center rounded-full border border-border px-3 font-mono text-xs"
    >
      {children}
    </span>
  );
}
