import type { ContentLocale } from "@/lib/content";
import type { ResearchMeta } from "../content-schema";

export function ResearchTimeline({
  locale,
  items,
}: {
  locale: ContentLocale;
  items: ResearchMeta["timeline"];
}) {
  if (items.length === 0) return null;

  return (
    <ol
      aria-label={locale === "zh" ? "研究时间线" : "Research timeline"}
      className="research-timeline grid gap-6"
    >
      {items.map((item) => (
        <li key={item.id} className="grid gap-2 border-s border-border ps-5">
          <time dateTime={item.date} className="font-mono text-xs text-muted">
            {item.date}
          </time>
          <h3 className="font-display text-2xl">{item.title[locale]}</h3>
          <p className="leading-7 text-muted">{item.summary[locale]}</p>
        </li>
      ))}
    </ol>
  );
}
