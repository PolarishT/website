import { ContentCard } from "@/components/content/ContentCard";
import type { LocalizedContentEntry } from "@/lib/content";
import type { ResearchMeta } from "../content-schema";

export const researchStageCopy = {
  zh: {
    planned: "计划中",
    active: "进行中",
    paused: "已暂停",
    completed: "已完成",
  },
  en: {
    planned: "Planned",
    active: "Active",
    paused: "Paused",
    completed: "Completed",
  },
} as const;

export function ResearchCard({
  entry,
  tags,
}: {
  entry: LocalizedContentEntry<ResearchMeta>;
  tags: readonly string[];
}) {
  const latestDate = entry.meta.timeline
    .map((item) => item.date)
    .sort((left, right) => right.localeCompare(left))[0];

  return (
    <ContentCard
      entry={entry}
      eyebrow={entry.locale === "zh" ? "研究记录" : "Research record"}
      facts={[
        researchStageCopy[entry.locale][entry.meta.stage],
        ...(latestDate
          ? [
              entry.locale === "zh"
                ? `最近节点 ${latestDate}`
                : `Latest node ${latestDate}`,
            ]
          : []),
      ]}
      tagLabels={tags}
    />
  );
}
