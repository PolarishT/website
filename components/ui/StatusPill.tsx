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
      className="status-pill inline-flex min-h-7 items-center border border-border px-3 font-mono text-xs uppercase tracking-[0.06em]"
    >
      {children}
    </span>
  );
}
