import { ButtonLink } from "@/components/ui/ButtonLink";
import { StatusPanel } from "@/components/ui/StatusPanel";
import { siteCopy, type SiteLocale } from "@/lib/i18n";

export function ProductDemoState({
  locale,
  demoUrl,
  contentId,
}: {
  locale: SiteLocale;
  demoUrl?: string;
  contentId?: string;
}) {
  if (demoUrl && !contentId) {
    throw new Error(
      "ProductDemoState requires contentId for an actionable demo",
    );
  }

  if (demoUrl) {
    return (
      <section aria-labelledby="product-demo-title">
        <h2 id="product-demo-title" className="font-display text-3xl">
          {locale === "zh" ? "在线演示" : "Product demo"}
        </h2>
        <ButtonLink
          href={demoUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-5"
        >
          {locale === "zh" ? "打开产品演示" : "Open product demo"}
        </ButtonLink>
      </section>
    );
  }

  const copy = siteCopy[locale].states.unavailable;
  return (
    <StatusPanel
      kind="unavailable"
      eyebrow={locale === "zh" ? "Demo 状态" : "Demo status"}
      title={copy.title}
      description={copy.description}
      headingLevel={2}
    />
  );
}
