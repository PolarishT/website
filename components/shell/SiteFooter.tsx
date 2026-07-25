import { Container } from "@/components/ui/Container";
import { siteNavigation } from "@/lib/site-navigation";

export function SiteFooter() {
  return (
    <footer className="border-t border-border py-10">
      <Container className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="font-mono text-sm font-semibold tracking-[0.14em]">
            POLARIS
          </p>
          <p className="max-w-md text-sm leading-6 text-muted">
            工程、研究与产品的持续构建记录。
            <span lang="en" className="ml-1">
              Engineering, research, and products in progress.
            </span>
          </p>
        </div>
        <nav aria-label="页脚导航">
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {siteNavigation.map((item) => (
              <li key={item.href}>
                <a
                  aria-label={item.label}
                  className="inline-flex min-h-11 min-w-11 items-center text-sm text-muted hover:text-foreground"
                  href={item.href}
                >
                  {item.label}
                  <span aria-hidden="true"> / {item.englishLabel}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </footer>
  );
}
