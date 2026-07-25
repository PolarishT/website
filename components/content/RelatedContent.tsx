import Link from "next/link";
import type {
  BaseContentMeta,
  ContentLocale,
  LocalizedContentEntry,
} from "@/lib/content";

export function RelatedContent({
  locale,
  related,
}: {
  locale: ContentLocale;
  related: readonly LocalizedContentEntry<BaseContentMeta>[];
}) {
  if (related.length === 0) return null;

  return (
    <aside
      aria-labelledby="related-content-title"
      className="border-t border-border pt-8"
    >
      <h2 id="related-content-title" className="font-display text-3xl">
        {locale === "zh" ? "相关内容" : "Related content"}
      </h2>
      <ul className="mt-5 grid gap-3">
        {related.map((entry) => (
          <li key={entry.meta.id}>
            <Link
              href={entry.href}
              className="text-accent-text underline underline-offset-4"
            >
              {entry.frontmatter.title}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
