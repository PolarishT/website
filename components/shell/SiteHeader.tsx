import Link from "next/link";
import { Suspense } from "react";
import { LanguageSwitcher } from "@/components/shell/LanguageSwitcher";
import { MobileMenu } from "@/components/shell/MobileMenu";
import { Container } from "@/components/ui/Container";
import { localeHome, siteCopy, type SiteLocale } from "@/lib/i18n";
import { getSiteNavigation } from "@/lib/site-navigation";

export function SiteHeader({ locale }: { locale: SiteLocale }) {
  const copy = siteCopy[locale];
  const navigation = getSiteNavigation(locale);

  return (
    <header className="sticky top-0 z-50 py-3">
      <Container>
        <div className="relative flex min-h-14 items-center justify-between rounded-full border border-border bg-surface px-3 shadow-[var(--shadow-offset)] sm:px-5">
          <Link
            href={localeHome(locale)}
            aria-label={locale === "zh" ? "Polaris 首页" : "Polaris Home"}
            className="flex min-h-11 items-center gap-2 rounded-full px-2"
          >
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full bg-accent"
            />
            <span className="font-mono text-sm font-semibold tracking-[0.14em]">
              POLARIS
            </span>
          </Link>
          <nav aria-label={copy.navigation.label} className="hidden md:block">
            <ul className="flex items-center gap-1">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex min-h-11 items-center rounded-full px-4 text-sm font-medium hover:bg-canvas"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <Suspense
              fallback={
                <span
                  aria-hidden="true"
                  className="inline-flex min-h-11 min-w-11 items-center rounded-full border border-border"
                />
              }
            >
              <LanguageSwitcher
                locale={locale}
                targetLabel={copy.language.targetLabel}
              />
            </Suspense>
            <MobileMenu
              items={navigation}
              labels={{
                ...copy.navigation,
                openText: locale === "zh" ? "菜单" : "Menu",
                closeText: locale === "zh" ? "关闭" : "Close",
              }}
            />
          </div>
        </div>
      </Container>
    </header>
  );
}
