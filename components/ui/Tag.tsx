import type { ReactNode } from "react";

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex min-h-7 items-center rounded-full border border-border px-2.5 font-mono text-[0.68rem] text-muted">
      {children}
    </span>
  );
}
