import { useId, type ReactNode } from "react";
import { Surface } from "@/components/ui/Surface";

export type StatusKind =
  "loading" | "empty" | "no-results" | "unavailable" | "error" | "not-found";

type StatusPanelProps = {
  kind: StatusKind;
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
  headingLevel?: 1 | 2 | 3;
};

const roleByKind = {
  loading: "status",
  empty: "region",
  "no-results": "region",
  unavailable: "status",
  error: "alert",
  "not-found": "region",
} as const;

export function StatusPanel({
  kind,
  eyebrow,
  title,
  description,
  actions,
  headingLevel = 1,
}: StatusPanelProps) {
  const headingId = useId();
  const Heading = (
    {
      1: "h1",
      2: "h2",
      3: "h3",
    } as const
  )[headingLevel];

  return (
    <Surface
      as="section"
      shadow
      role={roleByKind[kind]}
      aria-labelledby={headingId}
      aria-live={kind === "loading" ? "polite" : undefined}
      className="status-panel"
    >
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent-text">
        {eyebrow}
      </p>
      <Heading id={headingId} className="font-display text-4xl leading-tight">
        {title}
      </Heading>
      <p className="max-w-[60ch] text-base leading-7 text-muted">
        {description}
      </p>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </Surface>
  );
}
