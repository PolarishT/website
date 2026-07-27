import Link from "next/link";
import { Suspense } from "react";
import { LanguageSwitcher } from "@/components/shell/LanguageSwitcher";
import { Container } from "@/components/ui/Container";
import { localeHome, siteCopy, type SiteLocale } from "@/lib/i18n";

export function SiteHeader({ locale }: { locale: SiteLocale }) {
  const copy = siteCopy[locale];

  return (
    <header data-shell="signal" className="sticky top-0 z-50 py-3">
      <Container>
        <div className="signal-header flex min-h-14 items-center justify-between border border-border bg-surface px-3 sm:px-5">
          <Link
            href={localeHome(locale)}
            aria-label={locale === "zh" ? "Polaris 首页" : "Polaris Home"}
            className="flex min-h-11 items-center gap-3 px-2"
          >
            <span aria-hidden="true" className="signal-dot size-2 bg-accent" />
            <span className="font-mono text-sm font-semibold tracking-[0.14em]">
              POLARIS / TECHNOLOGY LAB
            </span>
          </Link>
          <Suspense
            fallback={
              <span
                aria-hidden="true"
                className="inline-flex min-h-11 min-w-11 border border-border"
              />
            }
          >
            <LanguageSwitcher
              locale={locale}
              targetLabel={copy.language.targetLabel}
            />
          </Suspense>
        </div>
      </Container>
    </header>
  );
}
