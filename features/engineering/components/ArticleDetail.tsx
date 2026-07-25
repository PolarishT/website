import type { ComponentType } from "react";
import { DetailFrame } from "@/components/content/DetailFrame";
import type { BaseContentMeta, LocalizedContentEntry } from "@/lib/content";
import type { ArticleMeta } from "../content-schema";
import { engineeringCategoryCopy } from "./EngineeringCard";

export function ArticleDetail({
  entry,
  related,
  tags,
  Body,
}: {
  entry: LocalizedContentEntry<ArticleMeta>;
  related: readonly LocalizedContentEntry<BaseContentMeta>[];
  tags: readonly string[];
  Body: ComponentType;
}) {
  const locale = entry.locale;
  const categoryLabel = engineeringCategoryCopy[locale][entry.meta.category];
  const reading =
    locale === "zh"
      ? `${entry.meta.readingMinutes} 分钟阅读`
      : `${entry.meta.readingMinutes} min read`;
  const domainSections = (
    <section
      aria-labelledby="technical-context-title"
      className="border-t border-border pt-8"
    >
      <h2 id="technical-context-title" className="font-display text-3xl">
        {locale === "zh" ? "技术背景" : "Technical context"}
      </h2>
      <p className="mt-4 leading-8 text-muted">
        {entry.meta.technicalContext[locale]}
      </p>
      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-muted">
            {locale === "zh" ? "分类" : "Category"}
          </dt>
          <dd>{categoryLabel}</dd>
        </div>
        <div>
          <dt className="text-muted">
            {locale === "zh" ? "技术" : "Technologies"}
          </dt>
          <dd>{entry.meta.technologies.join(", ")}</dd>
        </div>
      </dl>
    </section>
  );

  return (
    <DetailFrame
      entry={entry}
      eyebrow={locale === "zh" ? "工程文章" : "Engineering article"}
      facts={[
        {
          label: locale === "zh" ? "创建" : "Created",
          value: entry.meta.createdAt,
          dateTime: entry.meta.createdAt,
        },
        {
          label: locale === "zh" ? "更新" : "Updated",
          value: entry.meta.updatedAt,
          dateTime: entry.meta.updatedAt,
        },
        {
          label: locale === "zh" ? "阅读时间" : "Reading time",
          value: reading,
        },
        {
          label: locale === "zh" ? "分类" : "Category",
          value: categoryLabel,
        },
      ]}
      tagLabels={tags}
      related={related}
      Body={Body}
      domainSections={domainSections}
    />
  );
}
