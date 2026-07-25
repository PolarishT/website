import { ContentCard } from "@/components/content/ContentCard";
import type { LocalizedContentEntry } from "@/lib/content";
import type { ArticleMeta } from "../content-schema";

const categoryCopy = {
  zh: {
    architecture: "架构",
    reliability: "可靠性",
    "developer-tooling": "开发工具",
    "ai-systems": "智能系统",
    frontend: "前端",
    platform: "平台",
  },
  en: {
    architecture: "Architecture",
    reliability: "Reliability",
    "developer-tooling": "Developer tooling",
    "ai-systems": "AI systems",
    frontend: "Frontend",
    platform: "Platform",
  },
} as const;

export function EngineeringCard({
  entry,
  tags,
}: {
  entry: LocalizedContentEntry<ArticleMeta>;
  tags: readonly string[];
}) {
  const reading =
    entry.locale === "zh"
      ? `${entry.meta.readingMinutes} 分钟阅读`
      : `${entry.meta.readingMinutes} min read`;

  return (
    <ContentCard
      entry={entry}
      eyebrow={entry.locale === "zh" ? "工程文章" : "Engineering article"}
      facts={[
        categoryCopy[entry.locale][entry.meta.category],
        reading,
        entry.meta.technologies.join(", "),
      ]}
      tagLabels={tags}
    />
  );
}

export { categoryCopy as engineeringCategoryCopy };
