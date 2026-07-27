import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { StatusPanel } from "@/components/ui/StatusPanel";
import { siteCopy, type SiteLocale } from "@/lib/i18n";

export function CollectionPage({
  locale,
  title,
  description,
  total,
  filtered,
  clearHref,
  filters,
  children,
}: {
  locale: SiteLocale;
  title: string;
  description: string;
  total: number;
  filtered: number;
  clearHref: string;
  filters: ReactNode;
  children: ReactNode;
}) {
  const state =
    total === 0
      ? { kind: "empty" as const, copy: siteCopy[locale].states.empty }
      : filtered === 0
        ? {
            kind: "no-results" as const,
            copy: siteCopy[locale].states.noResults,
          }
        : null;
  const resultLabel =
    locale === "zh"
      ? `${filtered} / ${total} 条公开内容`
      : `${filtered} of ${total} public items`;

  return (
    <Container className="py-[var(--space-section)]">
      <header className="max-w-[var(--measure-body)]">
        <ButtonLink
          href={`/${locale}#home-tracks-title`}
          variant="quiet"
          aria-label={locale === "zh" ? "返回工作索引" : "Back to work index"}
        >
          <span aria-hidden="true">←</span>{" "}
          {locale === "zh" ? "返回工作索引" : "Back to work index"}
        </ButtonLink>
        <h1 className="mt-8 font-display text-5xl sm:text-6xl">{title}</h1>
        <p className="mt-5 text-lg leading-8 text-muted">{description}</p>
      </header>
      {filters ? <div className="mt-8">{filters}</div> : null}
      <p aria-live="polite" className="mt-8 font-mono text-xs text-muted">
        {resultLabel}
      </p>
      {state ? (
        <div className="mt-10">
          <StatusPanel
            kind={state.kind}
            eyebrow={state.kind === "empty" ? "Empty" : "No results"}
            title={state.copy.title}
            description={state.copy.description}
            headingLevel={2}
            actions={
              state.kind === "no-results" ? (
                <ButtonLink href={clearHref}>
                  {siteCopy[locale].states.noResults.clear}
                </ButtonLink>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div
          role="region"
          aria-label={locale === "zh" ? "内容索引" : "Content index"}
          className={`content-index mt-10 grid gap-0 border border-border ${
            filtered === 1 ? "md:grid-cols-1" : "md:grid-cols-2"
          }`}
        >
          {children}
        </div>
      )}
    </Container>
  );
}
