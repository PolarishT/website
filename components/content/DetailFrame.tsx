import type { ComponentType, ReactNode } from "react";
import { RelatedContent } from "@/components/content/RelatedContent";
import { Container } from "@/components/ui/Container";
import { StatusPill } from "@/components/ui/StatusPill";
import { Surface } from "@/components/ui/Surface";
import { Tag } from "@/components/ui/Tag";
import type { BaseContentMeta, LocalizedContentEntry } from "@/lib/content";

export type DetailFact = {
  label: string;
  value: ReactNode;
  dateTime?: string;
};

export function DetailFrame({
  entry,
  eyebrow,
  facts,
  tagLabels,
  related,
  Body,
  domainSections,
}: {
  entry: LocalizedContentEntry<BaseContentMeta>;
  eyebrow: string;
  facts: readonly DetailFact[];
  tagLabels: readonly string[];
  related: readonly LocalizedContentEntry<BaseContentMeta>[];
  Body: ComponentType;
  domainSections: ReactNode;
}) {
  const archived = entry.locale === "zh" ? "已归档" : "Archived";

  return (
    <Container className="py-[var(--space-section)]">
      <article
        lang={entry.locale === "zh" ? "zh-CN" : "en"}
        className="mx-auto max-w-[72ch]"
      >
        <Surface as="section" shadow className="p-6 sm:p-8">
          <header>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent-text">
              {eyebrow}
            </p>
            <h1 className="mt-4 font-display text-4xl leading-tight sm:text-6xl">
              {entry.frontmatter.title}
            </h1>
            <p className="mt-5 text-lg leading-8 text-muted">
              {entry.frontmatter.description}
            </p>
            {entry.meta.status === "archived" ? (
              <div className="mt-4">
                <StatusPill tone="accent">{archived}</StatusPill>
              </div>
            ) : null}
            <dl className="mt-6 grid gap-3 border-t border-border pt-5 text-sm sm:grid-cols-2">
              {facts.map(({ label, value, dateTime }) => (
                <div key={label}>
                  <dt className="text-muted">{label}</dt>
                  <dd>
                    {dateTime ? (
                      <time dateTime={dateTime}>{value}</time>
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            {tagLabels.length > 0 ? (
              <ul
                aria-label={entry.locale === "zh" ? "标签" : "Tags"}
                className="mt-5 flex flex-wrap gap-2"
              >
                {tagLabels.map((tag) => (
                  <li key={tag}>
                    <Tag>{tag}</Tag>
                  </li>
                ))}
              </ul>
            ) : null}
          </header>
        </Surface>
        <div className="content-prose py-10">
          <Body />
        </div>
        <div className="grid gap-10">{domainSections}</div>
        <div className="mt-10">
          <RelatedContent locale={entry.locale} related={related} />
        </div>
      </article>
    </Container>
  );
}
