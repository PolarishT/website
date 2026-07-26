import { ButtonLink } from "@/components/ui/ButtonLink";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { Container } from "@/components/ui/Container";
import { StatusPanel } from "@/components/ui/StatusPanel";
import { Surface } from "@/components/ui/Surface";
import type { SelectedHomeContent } from "@/features/home";
import { localeRoute, siteCopy, type SiteLocale } from "@/lib/i18n";

const homeCopy = {
  zh: {
    eyebrow: "Polaris / 个人技术平台",
    title: "让判断形成系统。",
    description:
      "从工程实践、研究证据到产品构建，持续记录复杂问题如何成为可使用的软件。",
    current: "当前工作",
    currentDescription:
      "围绕可靠的软件基础、可检验的智能系统与真实产品边界，持续推进公开工作。",
    tracks: "三条主线",
    selected: "精选内容",
    explore: "继续探索",
    exploreDescription:
      "从完整列表继续阅读，按自己的路径理解判断、证据与实现。",
    trackActions: {
      engineering: "探索工程",
      research: "探索研究",
      products: "探索产品",
    },
  },
  en: {
    eyebrow: "Polaris / Personal Technology Platform",
    title: "Turn judgment into systems.",
    description:
      "From engineering practice and research evidence to products, follow how complex questions become usable software.",
    current: "Current work",
    currentDescription:
      "Advancing dependable foundations, testable intelligent systems, and honest product boundaries through public work.",
    tracks: "Three tracks",
    selected: "Selected content",
    explore: "Keep exploring",
    exploreDescription:
      "Continue through the complete collections and follow judgment, evidence, and implementation in your own order.",
    trackActions: {
      engineering: "Explore Engineering",
      research: "Explore Research",
      products: "Explore Products",
    },
  },
} as const;

const tracks = [
  {
    id: "engineering",
    index: "01",
    title: { zh: "工程", en: "Engineering" },
    description: {
      zh: "把架构、可靠性与开发实践整理成可复用的软件能力。",
      en: "Turn architecture, reliability, and development practice into reusable software capability.",
    },
  },
  {
    id: "research",
    index: "02",
    title: { zh: "研究", en: "Research" },
    description: {
      zh: "保留问题、实验、证据与尚未确定的阶段性结论。",
      en: "Preserve questions, experiments, evidence, and conclusions that remain provisional.",
    },
  },
  {
    id: "products",
    index: "03",
    title: { zh: "产品", en: "Products" },
    description: {
      zh: "让研究与工程判断进入可使用、可演进的产品边界。",
      en: "Move research and engineering judgment into usable, evolving product boundaries.",
    },
  },
] as const;

export function LocaleHome({
  locale,
  selected,
}: {
  locale: SiteLocale;
  selected: SelectedHomeContent;
}) {
  const copy = homeCopy[locale];
  const empty = siteCopy[locale].states.empty;
  const selectedCount = Object.values(selected).filter(Boolean).length;
  const selectedGrid =
    selectedCount === 1
      ? "lg:grid-cols-[minmax(0,1.6fr)_minmax(18rem,0.7fr)]"
      : selectedCount === 2
        ? "lg:grid-cols-2"
        : "lg:grid-cols-3";

  return (
    <>
      <section className="relative overflow-hidden py-[var(--space-section)]">
        <Container className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div className="space-y-6">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent-text">
              {copy.eyebrow}
            </p>
            <h1 className="max-w-[12ch] font-display text-[clamp(3.5rem,8vw,7rem)] leading-[0.94] tracking-[-0.035em]">
              {copy.title}
            </h1>
          </div>
          <p className="max-w-[48ch] text-lg leading-8 text-muted lg:pb-2">
            {copy.description}
          </p>
        </Container>
      </section>

      <section
        aria-labelledby="current-work-title"
        className="border-y border-border py-10"
      >
        <Container>
          <Surface className="grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:items-center sm:p-8">
            <span
              aria-hidden="true"
              className="size-3 rounded-full bg-accent shadow-[0_0_0_0.4rem_color-mix(in_srgb,var(--accent)_18%,transparent)]"
            />
            <div>
              <h2
                id="current-work-title"
                className="font-display text-3xl sm:text-4xl"
              >
                {copy.current}
              </h2>
              <p className="mt-3 max-w-[70ch] leading-7 text-muted">
                {copy.currentDescription}
              </p>
            </div>
          </Surface>
        </Container>
      </section>

      <section
        aria-labelledby="home-tracks-title"
        className="py-[var(--space-section)]"
      >
        <Container>
          <h2
            id="home-tracks-title"
            className="font-display text-4xl sm:text-5xl"
          >
            {copy.tracks}
          </h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {tracks.map((track) => (
              <Surface
                as="article"
                shadow
                key={track.id}
                className="flex min-h-72 flex-col justify-between p-6"
              >
                <p className="font-mono text-xs text-accent-text">
                  {track.index}
                </p>
                <div>
                  <h3 className="font-display text-4xl">
                    {track.title[locale]}
                  </h3>
                  <p className="mt-4 leading-7 text-muted">
                    {track.description[locale]}
                  </p>
                  <TrackedLink
                    href={localeRoute(locale, `/${track.id}`)}
                    eventName="home_track_entry"
                    eventProperties={{ locale, domain: track.id }}
                    className="button-link button-link--quiet mt-6"
                  >
                    {copy.trackActions[track.id]}
                  </TrackedLink>
                </div>
              </Surface>
            ))}
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="selected-content-title"
        className="border-y border-border py-[var(--space-section)]"
      >
        <Container>
          <h2
            id="selected-content-title"
            className="font-display text-4xl sm:text-5xl"
          >
            {copy.selected}
          </h2>
          <div className={`mt-10 grid gap-5 ${selectedGrid}`}>
            {tracks.map((track) => {
              const entry = selected[track.id];
              return entry ? (
                <Surface
                  as="article"
                  key={track.id}
                  data-home-featured={selectedCount === 1 || undefined}
                  className={`flex min-h-72 flex-col justify-between p-6 ${
                    selectedCount === 1
                      ? "lg:col-start-1 lg:row-start-1 lg:row-span-2 lg:min-h-full"
                      : ""
                  }`}
                >
                  <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent-text">
                    {track.title[locale]}
                  </p>
                  <div>
                    <h3 className="font-display text-3xl leading-tight">
                      {entry.frontmatter.title}
                    </h3>
                    <p className="mt-4 line-clamp-3 leading-7 text-muted">
                      {entry.frontmatter.description}
                    </p>
                    <ButtonLink
                      href={entry.href}
                      variant="secondary"
                      className="mt-6"
                    >
                      {entry.frontmatter.title}
                    </ButtonLink>
                  </div>
                </Surface>
              ) : (
                <StatusPanel
                  key={track.id}
                  kind="empty"
                  eyebrow={track.title[locale]}
                  title={empty.title}
                  description={empty.description}
                  headingLevel={3}
                  actions={
                    <ButtonLink
                      href={localeRoute(locale, `/${track.id}`)}
                      variant="secondary"
                    >
                      {copy.trackActions[track.id]}
                    </ButtonLink>
                  }
                />
              );
            })}
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="explore-title"
        className="py-[var(--space-section)]"
      >
        <Container className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <h2 id="explore-title" className="font-display text-4xl sm:text-5xl">
            {copy.explore}
          </h2>
          <div>
            <p className="max-w-[60ch] text-lg leading-8 text-muted">
              {copy.exploreDescription}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {tracks.map((track) => (
                <ButtonLink
                  key={track.id}
                  href={localeRoute(locale, `/${track.id}`)}
                  variant="secondary"
                >
                  {track.title[locale]}
                </ButtonLink>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
