import Link from "next/link";
import { MobileMenu } from "@/components/shell/MobileMenu";
import { Container } from "@/components/ui/Container";
import { siteNavigation } from "@/lib/site-navigation";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 py-3">
      <Container>
        <div className="relative flex min-h-14 items-center justify-between rounded-full border border-border bg-surface px-3 shadow-[var(--shadow-offset)] sm:px-5">
          <Link
            href="/"
            aria-label="Polaris 首页"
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
          <nav aria-label="主导航" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {siteNavigation.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-label={item.label}
                    className="flex min-h-11 items-center rounded-full px-4 text-sm font-medium hover:bg-canvas"
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className="ml-1 hidden font-mono text-[0.68rem] text-muted lg:inline"
                    >
                      / {item.englishLabel}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <MobileMenu items={siteNavigation} />
        </div>
      </Container>
    </header>
  );
}
