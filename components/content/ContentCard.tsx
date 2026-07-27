import Link from "next/link";
import { StatusPill } from "@/components/ui/StatusPill";
import { Surface } from "@/components/ui/Surface";
import { Tag } from "@/components/ui/Tag";
import type { BaseContentMeta, LocalizedContentEntry } from "@/lib/content";

export function ContentCard({
  entry,
  eyebrow,
  facts,
  tagLabels,
}: {
  entry: LocalizedContentEntry<BaseContentMeta>;
  eyebrow: string;
  facts: readonly string[];
  tagLabels: readonly string[];
}) {
  return (
    <Surface as="article" className="content-card flex h-full flex-col p-6">
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent-text">
        {eyebrow}
      </p>
      <h2 className="mt-4 font-display text-3xl leading-tight">
        <Link className="card-link" href={entry.href}>
          {entry.frontmatter.title}
        </Link>
      </h2>
      <p className="mt-4 flex-1 leading-7 text-muted">
        {entry.frontmatter.description}
      </p>
      {facts.length > 0 ? (
        <ul
          aria-label={entry.locale === "zh" ? "内容信息" : "Content facts"}
          className="mt-5 flex flex-wrap gap-2"
        >
          {facts.map((fact) => (
            <li key={fact}>
              <StatusPill>{fact}</StatusPill>
            </li>
          ))}
        </ul>
      ) : null}
      {tagLabels.length > 0 ? (
        <ul
          aria-label={entry.locale === "zh" ? "标签" : "Tags"}
          className="mt-3 flex flex-wrap gap-2"
        >
          {tagLabels.map((tag) => (
            <li key={tag}>
              <Tag>{tag}</Tag>
            </li>
          ))}
        </ul>
      ) : null}
    </Surface>
  );
}
