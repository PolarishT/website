import { siteCopy, type SiteLocale } from "@/lib/i18n";

export function SkipLink({ locale }: { locale: SiteLocale }) {
  return (
    <a
      href="#main-content"
      className="fixed left-4 top-3 z-[100] inline-flex min-h-11 -translate-y-24 items-center border border-foreground bg-foreground px-4 py-3 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-canvas transition-transform focus:translate-y-0"
    >
      {siteCopy[locale].skip}
    </a>
  );
}
