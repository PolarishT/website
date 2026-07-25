import { siteCopy, type SiteLocale } from "@/lib/i18n";

export function SkipLink({ locale }: { locale: SiteLocale }) {
  return (
    <a
      href="#main-content"
      className="fixed left-4 top-3 z-[100] -translate-y-24 rounded-full bg-foreground px-4 py-3 font-semibold text-canvas transition-transform focus:translate-y-0"
    >
      {siteCopy[locale].skip}
    </a>
  );
}
