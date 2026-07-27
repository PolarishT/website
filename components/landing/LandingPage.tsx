import { TrackedLink } from "@/components/analytics/TrackedLink";
import { Container } from "@/components/ui/Container";
import { Surface } from "@/components/ui/Surface";
import { localeHome } from "@/lib/i18n";

export function LandingPage() {
  return (
    <section className="landing-foyer relative isolate grid min-h-dvh items-center overflow-hidden py-[var(--space-section)]">
      <Container className="relative grid gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
        <div className="space-y-8">
          <p
            lang="en"
            className="font-mono text-xs uppercase tracking-[0.18em] text-accent-text"
          >
            Polaris / Personal Technology Platform
          </p>
          <div className="space-y-4">
            <h1 className="max-w-[10ch] font-display text-[clamp(3.25rem,9vw,7.5rem)] font-semibold leading-[0.9] tracking-[-0.065em]">
              把复杂想法，
              <span className="text-accent-text">做成可用系统。</span>
            </h1>
            <p
              lang="en"
              className="font-mono text-sm uppercase tracking-[0.12em] text-muted sm:text-base"
            >
              Ideas into working form.
            </p>
          </div>
          <p className="max-w-[60ch] text-lg leading-8 text-muted">
            Polaris
            连接工程实践、研究证据与产品构建，记录判断如何成为可使用、可演进的软件。
          </p>
          <div
            role="group"
            className="flex flex-wrap gap-3"
            aria-label="选择站点语言"
          >
            <TrackedLink
              href={localeHome("zh")}
              eventName="landing_locale_entry"
              eventProperties={{ locale: "zh" }}
              className="button-link button-link--primary"
            >
              进入中文站
            </TrackedLink>
            <TrackedLink
              href={localeHome("en")}
              eventName="landing_locale_entry"
              eventProperties={{ locale: "en" }}
              className="button-link button-link--secondary"
              lang="en"
            >
              Enter English Site
            </TrackedLink>
          </div>
        </div>
        <Surface className="landing-map grid min-h-96 content-between gap-8 p-6 sm:p-8">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent-text">
            01 — 03
          </p>
          <ol className="grid gap-4">
            <li>
              <strong>工程</strong>
              <span lang="en"> / Engineering</span>
            </li>
            <li>
              <strong>研究</strong>
              <span lang="en"> / Research</span>
            </li>
            <li>
              <strong>产品</strong>
              <span lang="en"> / Products</span>
            </li>
          </ol>
          <p lang="en" className="font-mono text-xs text-muted">
            SYSTEMS / EVIDENCE / WORKING FORM
          </p>
        </Surface>
      </Container>
    </section>
  );
}
