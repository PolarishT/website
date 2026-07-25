import type { ComponentType } from "react";
import { DetailFrame } from "@/components/content/DetailFrame";
import { StatusPill } from "@/components/ui/StatusPill";
import type { BaseContentMeta, LocalizedContentEntry } from "@/lib/content";
import type { ResearchMeta } from "../content-schema";
import { researchStageCopy } from "./ResearchCard";
import { ResearchTimeline } from "./ResearchTimeline";

const experimentStatusCopy = {
  zh: {
    planned: "计划中",
    running: "进行中",
    succeeded: "成功",
    failed: "失败",
    inconclusive: "结论不足",
  },
  en: {
    planned: "Planned",
    running: "Running",
    succeeded: "Succeeded",
    failed: "Failed",
    inconclusive: "Inconclusive",
  },
} as const;

export function ResearchDetail({
  entry,
  related,
  tags,
  Body,
}: {
  entry: LocalizedContentEntry<ResearchMeta>;
  related: readonly LocalizedContentEntry<BaseContentMeta>[];
  tags: readonly string[];
  Body: ComponentType;
}) {
  const locale = entry.locale;
  const domainSections = (
    <>
      <section aria-labelledby="timeline-title">
        <h2 id="timeline-title" className="font-display text-3xl">
          {locale === "zh" ? "时间线" : "Timeline"}
        </h2>
        <div className="mt-5">
          <ResearchTimeline locale={locale} items={entry.meta.timeline} />
        </div>
      </section>
      <section aria-labelledby="experiments-title">
        <h2 id="experiments-title" className="font-display text-3xl">
          {locale === "zh" ? "实验" : "Experiments"}
        </h2>
        <ul className="mt-5 grid gap-5">
          {entry.meta.experiments.map((experiment) => (
            <li
              key={experiment.id}
              className="rounded-[var(--radius-surface)] border border-border p-5"
            >
              <StatusPill>
                {experimentStatusCopy[locale][experiment.status]}
              </StatusPill>
              <h3 className="mt-3 font-display text-2xl">
                {experiment.title[locale]}
              </h3>
              <p className="mt-3 leading-7">{experiment.method[locale]}</p>
              <p className="mt-3 leading-7 text-muted">
                {experiment.result[locale]}
              </p>
              <p className="mt-4 flex flex-wrap gap-3 font-mono text-xs text-muted">
                <time dateTime={experiment.startedAt}>
                  {experiment.startedAt}
                </time>
                {experiment.endedAt ? (
                  <time dateTime={experiment.endedAt}>
                    {experiment.endedAt}
                  </time>
                ) : null}
              </p>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="references-title">
        <h2 id="references-title" className="font-display text-3xl">
          {locale === "zh" ? "参考资料" : "References"}
        </h2>
        <ul className="mt-5 grid gap-3">
          {entry.meta.references.map((reference) => (
            <li key={reference.id}>
              <a
                href={reference.url}
                target="_blank"
                rel="noreferrer noopener"
                className="text-accent-text underline underline-offset-4"
              >
                {reference.title[locale]}
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="conclusions-title">
        <h2 id="conclusions-title" className="font-display text-3xl">
          {locale === "zh" ? "结论" : "Conclusions"}
        </h2>
        <ul className="mt-5 list-disc space-y-2 ps-5">
          {entry.meta.conclusions[locale].map((conclusion) => (
            <li key={conclusion}>{conclusion}</li>
          ))}
        </ul>
      </section>
    </>
  );

  return (
    <DetailFrame
      entry={entry}
      eyebrow={locale === "zh" ? "研究记录" : "Research record"}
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
          value: researchStageCopy[locale][entry.meta.stage],
        },
      ]}
      tagLabels={tags}
      related={related}
      Body={Body}
      domainSections={domainSections}
    />
  );
}
