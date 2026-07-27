import type { ReactNode } from "react";

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex min-h-7 items-center border border-border px-2.5 font-mono text-[0.68rem] uppercase tracking-[0.06em] text-muted">
      {children}
    </span>
  );
}
