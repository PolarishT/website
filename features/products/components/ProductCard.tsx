import { ContentCard } from "@/components/content/ContentCard";
import type { LocalizedContentEntry } from "@/lib/content";
import type { ProductMeta } from "../content-schema";

export const productStageCopy = {
  zh: {
    concept: "概念",
    alpha: "Alpha",
    beta: "Beta",
    stable: "稳定",
    maintenance: "维护中",
    retired: "已退役",
  },
  en: {
    concept: "Concept",
    alpha: "Alpha",
    beta: "Beta",
    stable: "Stable",
    maintenance: "Maintenance",
    retired: "Retired",
  },
} as const;

export function ProductCard({
  entry,
  tags,
}: {
  entry: LocalizedContentEntry<ProductMeta>;
  tags: readonly string[];
}) {
  const latestVersion = entry.meta.versions
    .slice()
    .sort((left, right) => right.releasedAt.localeCompare(left.releasedAt))[0];
  const locale = entry.locale;
  const capabilityCount = entry.meta.capabilities.length;
  const capabilityLabel =
    locale === "zh"
      ? `${capabilityCount} 项能力`
      : `${capabilityCount} ${
          capabilityCount === 1 ? "capability" : "capabilities"
        }`;

  return (
    <ContentCard
      entry={entry}
      eyebrow={locale === "zh" ? "产品记录" : "Product record"}
      facts={[
        productStageCopy[locale][entry.meta.stage],
        ...(latestVersion
          ? [
              locale === "zh"
                ? `最新版本 ${latestVersion.version}`
                : `Latest ${latestVersion.version}`,
            ]
          : []),
        capabilityLabel,
        entry.meta.demoUrl
          ? locale === "zh"
            ? "可在线演示"
            : "Demo available"
          : locale === "zh"
            ? "暂无在线演示"
            : "Demo unavailable",
      ]}
      tagLabels={tags}
    />
  );
}
