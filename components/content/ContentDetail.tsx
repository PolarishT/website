import Link from "next/link";
import type { ComponentType } from "react";
import { Container } from "@/components/ui/Container";
import { Surface } from "@/components/ui/Surface";
import type {
  BaseContentMeta,
  ContentLocale,
  LocalizedContentEntry,
} from "@/lib/content/types";

const labels = {
  zh: {
    kinds: { article: "工程文章", research: "研究记录", product: "产品记录" },
    archived: "已归档",
    created: "创建",
    updated: "更新",
    related: "相关内容",
  },
  en: {
    kinds: {
      article: "Engineering article",
      research: "Research record",
      product: "Product record",
    },
    archived: "Archived",
    created: "Created",
    updated: "Updated",
    related: "Related content",
  },
} as const satisfies Record<ContentLocale, object>;

export function ContentDetail({
  entry,
  related,
  Body,
}: {
  entry: LocalizedContentEntry<BaseContentMeta>;
  related: readonly LocalizedContentEntry<BaseContentMeta>[];
  Body: ComponentType;
}) {
  const copy = labels[entry.locale];
  return (
    <Container className="py-[var(--space-section)]">
      <article
        lang={entry.locale === "zh" ? "zh-CN" : "en"}
        className="mx-auto max-w-[72ch]"
      >
        <Surface as="section" shadow className="p-6 sm:p-8">
          <header>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent-text">
              {copy.kinds[entry.kind]}
            </p>
            <h1 className="mt-4 font-display text-4xl leading-tight sm:text-6xl">
              {entry.frontmatter.title}
            </h1>
            <p className="mt-5 text-lg leading-8 text-muted">
              {entry.frontmatter.description}
            </p>
            {entry.meta.status === "archived" ? (
              <p className="mt-4 font-mono text-xs text-accent-text">
                {copy.archived}
              </p>
            ) : null}
            <dl className="mt-6 grid gap-3 border-t border-border pt-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted">{copy.created}</dt>
                <dd>
                  <time dateTime={entry.meta.createdAt}>
                    {entry.meta.createdAt}
                  </time>
                </dd>
              </div>
              <div>
                <dt className="text-muted">{copy.updated}</dt>
                <dd>
                  <time dateTime={entry.meta.updatedAt}>
                    {entry.meta.updatedAt}
                  </time>
                </dd>
              </div>
            </dl>
          </header>
        </Surface>
        <div className="content-prose py-10">
          <Body />
        </div>
        {related.length > 0 ? (
          <aside
            aria-labelledby="related-content-title"
            className="border-t border-border pt-8"
          >
            <h2 id="related-content-title" className="font-display text-3xl">
              {copy.related}
            </h2>
            <ul className="mt-4 space-y-3">
              {related.map((item) => (
                <li key={item.meta.id}>
                  <Link
                    href={item.href}
                    className="text-accent-text underline underline-offset-4"
                  >
                    {item.frontmatter.title}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        ) : null}
      </article>
    </Container>
  );
}
