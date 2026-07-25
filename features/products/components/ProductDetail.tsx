import type { ComponentType } from "react";
import { DetailFrame } from "@/components/content/DetailFrame";
import type { BaseContentMeta, LocalizedContentEntry } from "@/lib/content";
import type { ProductMeta } from "../content-schema";
import { productStageCopy } from "./ProductCard";
import { ProductDemoState } from "./ProductDemoState";

export function ProductDetail({
  entry,
  related,
  tags,
  Body,
}: {
  entry: LocalizedContentEntry<ProductMeta>;
  related: readonly LocalizedContentEntry<BaseContentMeta>[];
  tags: readonly string[];
  Body: ComponentType;
}) {
  const locale = entry.locale;
  const localizedItems = (
    title: string,
    id: string,
    items: ProductMeta["capabilities"] | ProductMeta["limitations"],
  ) => (
    <section aria-labelledby={id}>
      <h2 id={id} className="font-display text-3xl">
        {title}
      </h2>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <li
            key={item.id}
            className="rounded-[var(--radius-surface)] border border-border p-5"
          >
            <h3 className="font-display text-2xl">{item.title[locale]}</h3>
            <p className="mt-2 leading-7 text-muted">
              {item.description[locale]}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
  const domainSections = (
    <>
      <section aria-labelledby="architecture-title">
        <h2 id="architecture-title" className="font-display text-3xl">
          {locale === "zh" ? "架构" : "Architecture"}
        </h2>
        <p className="mt-4 leading-8 text-muted">
          {entry.meta.architecture[locale]}
        </p>
      </section>
      <section aria-labelledby="versions-title">
        <h2 id="versions-title" className="font-display text-3xl">
          {locale === "zh" ? "版本" : "Versions"}
        </h2>
        <ol className="mt-5 grid gap-4">
          {entry.meta.versions.map((version) => (
            <li
              key={version.version}
              className="grid gap-2 border-s border-border ps-5"
            >
              <strong>{version.version}</strong>
              <time
                dateTime={version.releasedAt}
                className="font-mono text-xs text-muted"
              >
                {version.releasedAt}
              </time>
              <p>{version.notes[locale]}</p>
            </li>
          ))}
        </ol>
      </section>
      {localizedItems(
        locale === "zh" ? "能力" : "Capabilities",
        "capabilities-title",
        entry.meta.capabilities,
      )}
      {localizedItems(
        locale === "zh" ? "限制" : "Limitations",
        "limitations-title",
        entry.meta.limitations,
      )}
      <ProductDemoState
        locale={locale}
        demoUrl={entry.meta.demoUrl}
        contentId={entry.meta.id}
      />
    </>
  );

  return (
    <DetailFrame
      entry={entry}
      eyebrow={locale === "zh" ? "产品记录" : "Product record"}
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
          label: locale === "zh" ? "阶段" : "Stage",
          value: productStageCopy[locale][entry.meta.stage],
        },
      ]}
      tagLabels={tags}
      related={related}
      Body={Body}
      domainSections={domainSections}
    />
  );
}
