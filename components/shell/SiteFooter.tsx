import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { siteCopy, type SiteLocale } from "@/lib/i18n";
import { getSiteNavigation } from "@/lib/site-navigation";

export function SiteFooter({ locale }: { locale: SiteLocale }) {
  const copy = siteCopy[locale];
  const navigation = getSiteNavigation(locale);

  return (
    <footer className="border-t border-border py-10">
      <Container className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="font-mono text-sm font-semibold tracking-[0.14em]">
            POLARIS
          </p>
          <p className="max-w-md text-sm leading-6 text-muted">
            {copy.footerDescription}
          </p>
        </div>
        <nav aria-label={copy.navigation.footerLabel}>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  className="inline-flex min-h-11 min-w-11 items-center text-sm text-muted hover:text-foreground"
                  href={item.href}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </footer>
  );
}
