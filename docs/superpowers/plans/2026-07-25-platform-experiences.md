# Phase 4 Platform Experiences Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved bilingual Landing, locale Home pages, Engineering, Research, and Products experiences with server-rendered discovery, complete details, controlled Demo entry, SEO, Analytics, accessibility, visual evidence, and performance acceptance.

**Architecture:** Use multiple Next.js root layouts so `/` remains a Chinese-primary bilingual foyer while `/zh` and `/en` render correct document languages and a locale-aware shell. Keep content parsing server-only, add deterministic discovery functions beneath route composition, and share stable experience primitives while each feature owns its domain presenter.

**Tech Stack:** Next.js 16.2.11 App Router, React 19.2.4 Server Components, TypeScript strict, Tailwind CSS 4.3.3, MDX 3, Zod 4.4.3, Vercel Analytics 2, Vitest 4.1.10, React Testing Library 16.3.2, Playwright 1.61.1, and axe-core 4.12.1.

## Global Constraints

- The normative specification is [the Chinese Phase 4 design](../specs/2026-07-25-platform-experiences-design.md); the [English companion](../specs/2026-07-25-platform-experiences-design.en.md) MUST stay semantically equivalent.
- Run with Node.js `>=24.18.0 <25` and pnpm `>=11.17.0 <12`; do not change these ranges.
- `/` is an independent Landing; `/zh` and `/en` are complete Home pages; all track and detail routes use explicit locale prefixes.
- Chinese is the normative product language and primary Landing narrative; English MUST remain a complete interface.
- Use Warm Light First: warm light surfaces, restrained accents, clear structure, and capsule actions; maintain approximately 70% professional and 30% lively expression.
- Render only current validated public content. Do not add placeholders, inferred facts, fabricated counts, customers, metrics, versions, capabilities, or Demo URLs.
- A Product Demo CTA is actionable only for a schema-validated HTTPS `demoUrl`; static Product content remains complete without one.
- Filters use shareable query parameters and server rendering; do not add a client filter store or a client i18n library.
- Server Components are the default. Content parsing, validation, filtering, related-content ranking, metadata, and structured data remain server-only.
- Do not add a CMS, database, remote content source, account system, full-text search, product backend, external-product adapter, or large animation/UI dependency.
- Preserve draft isolation across pages, static params, metadata, JSON-LD, Analytics properties, and sitemap output.
- Every important detail MUST be reachable from Landing within three interactions.
- From 320px upward, pages MUST avoid unexpected horizontal overflow and preserve keyboard operation, visible focus, semantic landmarks, reduced motion, and no serious or critical axe violations.
- Use TDD for every behavior change. Each task ends with focused verification and a commit before the next task begins.
- Work on the maintainer-designated `main` branch. Do not push or require remote CI.

---

## File and Interface Map

### Locale and document shell

- `lib/i18n/types.ts`: canonical `SiteLocale`, route-segment, and localized-copy types.
- `lib/i18n/routing.ts`: locale parsing, HTML language mapping, Home/list/detail path generation, and safe language-switch target resolution.
- `lib/i18n/copy.ts`: type-safe Chinese and English shared UI dictionary.
- `lib/i18n/index.ts`: public i18n exports.
- `lib/site-navigation.ts`: derives localized navigation from the canonical route map.
- `components/shell/RootDocument.tsx`: shared `<html>`, fonts, `<body>`, main landmark, optional locale shell, and Analytics composition.
- `components/shell/LanguageSwitcher.tsx`: the small client boundary that reads the current path/query and links to the target locale.
- `app/(landing)/layout.tsx`: Landing/design-system root document with `lang="zh-CN"` and no full site navigation.
- `app/[locale]/layout.tsx`: statically generated locale root document with correct `lang` and locale shell.
- `app/global-not-found.tsx`: accessible unmatched-route document required by multiple root layouts.

### Landing and Home

- `app/(landing)/page.tsx`: independent Landing route and metadata.
- `components/landing/LandingPage.tsx`: Warm Light First bilingual foyer.
- `app/[locale]/page.tsx`: locale Home route and metadata.
- `features/home/queries.ts`: deterministic selected-content query for the three tracks.
- `features/home/index.ts`: Home feature public API.
- `components/home/LocaleHome.tsx`: localized identity, current work, tracks, selected content, and Explore sections.

### Discovery and shared content experience

- `lib/content/discovery.ts`: validated filter resolution, filter URL creation, tag labels, filtering, and deterministic related-content ranking.
- `lib/content/index.ts`: exports discovery contracts.
- `components/content/ContentCard.tsx`: accessible localized content summary.
- `components/content/FilterBar.tsx`: link-based server-filter controls.
- `components/content/CollectionPage.tsx`: localized listing header, results, Empty, and No results composition.
- `components/content/DetailFrame.tsx`: shared detail heading, dates, body, facts, and related-content slots.
- `components/content/RelatedContent.tsx`: deterministic localized related links.
- `components/ui/Tag.tsx` and `components/ui/StatusPill.tsx`: compact semantic labels.
- `components/ui/StatusPanel.tsx`: extends the existing status primitive with No results and Unavailable semantics.

### Domain experiences

- `app/[locale]/engineering/page.tsx`: Engineering server-filtered listing.
- `features/engineering/components/EngineeringCard.tsx`: Article summary presenter.
- `features/engineering/components/ArticleDetail.tsx`: technical context, category, technologies, reading time, and MDX detail presenter.
- `app/[locale]/research/page.tsx`: Research server-filtered listing.
- `features/research/components/ResearchCard.tsx`: Research summary presenter.
- `features/research/components/ResearchTimeline.tsx`: sparse-friendly semantic timeline.
- `features/research/components/ResearchDetail.tsx`: stage, experiments, references, conclusions, timeline, and MDX detail presenter.
- `app/[locale]/products/page.tsx`: Products server-filtered listing.
- `features/products/components/ProductCard.tsx`: Product summary and Demo-state presenter.
- `features/products/components/ProductDemoState.tsx`: actionable validated Demo or explicit Unavailable state.
- `features/products/components/ProductDetail.tsx`: architecture, versions, capabilities, limitations, Demo, related content, and MDX detail presenter.

### SEO, Analytics, and acceptance

- `lib/site-seo.ts`: Landing, Home, listing metadata, canonical URLs, `hreflang` alternates, and static platform sitemap entries.
- `components/analytics/TrackedLink.tsx`: narrow client boundary for the four approved Analytics events.
- `app/sitemap.ts`: combines platform routes with public content routes.
- `tests/e2e/platform-journeys.spec.ts`: bilingual three-interaction journeys, filters, language switching, and Demo behavior.
- `scripts/capture-phase-4-evidence.mjs`: production screenshots and local Core Web Vitals estimates.
- `docs/visual-evidence/phase-4/*`: reviewed phone and desktop evidence.
- `docs/performance/phase-4-baseline.json`: local production LCP, CLS, and TBT estimates.
- `docs/README.md`, `docs/README.en.md`, and both Roadmaps: Phase 4 completion state after every gate passes.

---

### Task 1: Locale Contracts, Multiple Root Layouts, and Locale-Aware Shell

**Files:**

- Create: `lib/i18n/types.ts`
- Create: `lib/i18n/routing.ts`
- Create: `lib/i18n/copy.ts`
- Create: `lib/i18n/index.ts`
- Create: `components/shell/RootDocument.tsx`
- Create: `components/shell/LanguageSwitcher.tsx`
- Create: `app/(landing)/layout.tsx`
- Create: `app/[locale]/layout.tsx`
- Create: `app/global-not-found.tsx`
- Move: `app/page.tsx` → `app/(landing)/page.tsx`
- Move: `app/design-system/page.tsx` → `app/(landing)/design-system/page.tsx`
- Move: `app/error.tsx` → `app/(landing)/error.tsx`
- Move: `app/loading.tsx` → `app/(landing)/loading.tsx`
- Delete: `app/layout.tsx`
- Delete: `app/not-found.tsx`
- Modify: `components/shell/SiteHeader.tsx`
- Modify: `components/shell/MobileMenu.tsx`
- Modify: `components/shell/SiteFooter.tsx`
- Modify: `components/shell/SkipLink.tsx`
- Modify: `lib/site-navigation.ts`
- Modify: `next.config.ts`
- Modify: `tests/component/shell.test.tsx`
- Modify: `tests/component/home.test.tsx`
- Modify: `tests/component/design-system.test.tsx`
- Modify: `tests/unit/layout.test.tsx`
- Create: `tests/unit/i18n.test.ts`

**Interfaces:**

- Produces: `siteLocales`, `SiteLocale`, `parseSiteLocale(value)`, `toHtmlLang(locale)`, `localeHome(locale)`, `switchLocaleHref(pathname, searchParams, targetLocale)`, `siteCopy`, and `getSiteNavigation(locale)`.
- Produces: `<SiteHeader locale />`, `<SiteFooter locale />`, `<MobileMenu locale items />`, `<LanguageSwitcher locale />`, and `<RootDocument lang locale? />`.
- Consumes: `getSiteUrl()` and existing Phase 2 UI primitives.

- [ ] **Step 1: Write failing locale-routing tests**

```ts
// tests/unit/i18n.test.ts
import { describe, expect, it } from "vitest";
import {
  localeHome,
  parseSiteLocale,
  switchLocaleHref,
  toHtmlLang,
} from "@/lib/i18n";

describe("locale routing", () => {
  it("accepts only supported locales and maps document languages", () => {
    expect(parseSiteLocale("zh")).toBe("zh");
    expect(parseSiteLocale("en")).toBe("en");
    expect(parseSiteLocale("fr")).toBeNull();
    expect(toHtmlLang("zh")).toBe("zh-CN");
    expect(toHtmlLang("en")).toBe("en");
  });

  it("preserves supported Home, listing, detail, and listing filters", () => {
    expect(localeHome("en")).toBe("/en");
    expect(
      switchLocaleHref(
        "/zh/research",
        new URLSearchParams("tag=retrieval&stage=active&unsafe=value"),
        "en",
      ),
    ).toBe("/en/research?tag=retrieval&stage=active");
    expect(
      switchLocaleHref(
        "/en/products/bilingual-content-platform",
        new URLSearchParams("tag=bilingual"),
        "zh",
      ),
    ).toBe("/zh/products/bilingual-content-platform");
  });

  it("falls back to target Home for unsupported paths", () => {
    expect(
      switchLocaleHref("/design-system", new URLSearchParams(), "en"),
    ).toBe("/en");
  });
});
```

- [ ] **Step 2: Run the focused test and verify the missing-module failure**

Run: `pnpm test -- tests/unit/i18n.test.ts`

Expected: FAIL because `@/lib/i18n` does not exist.

- [ ] **Step 3: Implement the locale types, routing rules, and shared dictionary**

```ts
// lib/i18n/types.ts
export const siteLocales = ["zh", "en"] as const;
export type SiteLocale = (typeof siteLocales)[number];
export type HtmlLanguage = "zh-CN" | "en";
export type TrackSegment = "engineering" | "research" | "products";

// lib/i18n/routing.ts
import type { HtmlLanguage, SiteLocale } from "./types";

const localizedPath =
  /^\/(?:zh|en)(\/(?:engineering|research|products)(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?)?\/?$/;

export function parseSiteLocale(value: string): SiteLocale | null {
  return value === "zh" || value === "en" ? value : null;
}

export function toHtmlLang(locale: SiteLocale): HtmlLanguage {
  return locale === "zh" ? "zh-CN" : "en";
}

export function localeHome(locale: SiteLocale): `/${SiteLocale}` {
  return `/${locale}`;
}

export function switchLocaleHref(
  pathname: string,
  searchParams: URLSearchParams,
  targetLocale: SiteLocale,
): string {
  const match = pathname.match(localizedPath);
  if (!match) return localeHome(targetLocale);
  const suffix = match[1] ?? "";
  const target = `${localeHome(targetLocale)}${suffix}`;
  const isListing = /^\/(engineering|research|products)$/.test(suffix);
  if (!isListing) return target;
  const next = new URLSearchParams();
  for (const key of ["tag", "stage"] as const) {
    const value = searchParams.get(key);
    if (value) next.set(key, value);
  }
  const query = next.toString();
  return query ? `${target}?${query}` : target;
}
```

```ts
// lib/i18n/copy.ts
import type { SiteLocale } from "./types";

export type SiteCopy = {
  skip: string;
  navigation: { label: string; mobileLabel: string; open: string; close: string };
  nav: Record<"home" | "engineering" | "research" | "products", string>;
  language: { label: string; targetLabel: string };
  states: {
    loading: { title: string; description: string };
    notFound: { title: string; description: string; action: string };
    error: { title: string; description: string; retry: string; action: string };
    empty: { title: string; description: string };
    noResults: { title: string; description: string; clear: string };
    unavailable: { title: string; description: string };
  };
};

export const siteCopy: Record<SiteLocale, SiteCopy> = {
  zh: {
    skip: "跳到主要内容",
    navigation: {
      label: "主导航",
      mobileLabel: "移动导航",
      open: "打开导航",
      close: "关闭导航",
    },
    nav: { home: "首页", engineering: "工程", research: "研究", products: "产品" },
    language: { label: "语言", targetLabel: "Switch to English" },
    states: {
      loading: { title: "正在整理页面", description: "内容正在准备，请稍候。" },
      notFound: {
        title: "没有找到这个页面",
        description: "这个地址可能已经变化，或它还没有成为公开页面。",
        action: "返回中文首页",
      },
      error: {
        title: "页面暂时无法完成",
        description: "这次加载没有成功。你可以重试，或先返回首页。",
        retry: "重试",
        action: "返回中文首页",
      },
      empty: { title: "这里正在形成", description: "当前还没有公开内容。" },
      noResults: {
        title: "没有匹配内容",
        description: "当前筛选条件没有找到公开内容。",
        clear: "清除筛选",
      },
      unavailable: {
        title: "暂不提供在线演示",
        description: "静态产品信息仍然完整，在线能力不在当前边界内。",
      },
    },
  },
  en: {
    skip: "Skip to main content",
    navigation: {
      label: "Primary navigation",
      mobileLabel: "Mobile navigation",
      open: "Open navigation",
      close: "Close navigation",
    },
    nav: {
      home: "Home",
      engineering: "Engineering",
      research: "Research",
      products: "Products",
    },
    language: { label: "Language", targetLabel: "切换至中文" },
    states: {
      loading: { title: "Preparing the page", description: "Content is being prepared." },
      notFound: {
        title: "This page was not found",
        description: "The address may have changed or is not public.",
        action: "Return to English Home",
      },
      error: {
        title: "The page could not finish",
        description: "This load did not succeed. Retry or return Home.",
        retry: "Retry",
        action: "Return to English Home",
      },
      empty: { title: "This track is taking shape", description: "No public content is available yet." },
      noResults: {
        title: "No matching content",
        description: "No public content matches the active filters.",
        clear: "Clear filters",
      },
      unavailable: {
        title: "Demo unavailable",
        description: "Static product information remains complete; online capability is outside the current boundary.",
      },
    },
  },
};
```

Export these modules through `lib/i18n/index.ts`. Keep Prettier responsible for wrapping the dictionary; do not abbreviate the English copy.

- [ ] **Step 4: Update navigation and write failing localized-shell assertions**

```tsx
// essential additions to tests/component/shell.test.tsx
const shell = render(
  <>
    <SiteHeader locale="en" />
    <SiteFooter locale="en" />
  </>,
);
expect(
  screen.getByRole("navigation", { name: "Primary navigation" }),
).toBeInTheDocument();
expect(screen.getAllByRole("link", { name: "Engineering" })[0]).toHaveAttribute(
  "href",
  "/en/engineering",
);
shell.unmount();

render(<LanguageSwitcher locale="zh" />);
expect(screen.getByRole("link", { name: "Switch to English" })).toHaveAttribute(
  "href",
  "/en/engineering?tag=architecture",
);
```

Mock `next/navigation` so `usePathname()` returns `/zh/engineering` and `useSearchParams()` returns `new URLSearchParams("tag=architecture")`.

Run: `pnpm test -- tests/component/shell.test.tsx`

Expected: FAIL because the shell does not accept `locale` and still uses hash navigation.

- [ ] **Step 5: Implement the localized shell and language switcher**

```ts
// lib/site-navigation.ts
import type { SiteLocale } from "@/lib/i18n";
import { siteCopy } from "@/lib/i18n";

export function getSiteNavigation(locale: SiteLocale) {
  const copy = siteCopy[locale].nav;
  return [
    { id: "home", label: copy.home, href: `/${locale}` },
    { id: "engineering", label: copy.engineering, href: `/${locale}/engineering` },
    { id: "research", label: copy.research, href: `/${locale}/research` },
    { id: "products", label: copy.products, href: `/${locale}/products` },
  ] as const;
}

export type SiteNavigationItem = ReturnType<typeof getSiteNavigation>[number];
```

```tsx
// components/shell/LanguageSwitcher.tsx
"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { siteCopy, switchLocaleHref, type SiteLocale } from "@/lib/i18n";

export function LanguageSwitcher({ locale }: { locale: SiteLocale }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const target = locale === "zh" ? "en" : "zh";
  const href = switchLocaleHref(pathname, searchParams, target);
  return (
    <Link
      href={href}
      hrefLang={target === "zh" ? "zh-CN" : "en"}
      aria-label={siteCopy[locale].language.targetLabel}
      className="inline-flex min-h-11 items-center rounded-full border border-border px-3 font-mono text-xs"
    >
      {target === "zh" ? "中文" : "EN"}
    </Link>
  );
}
```

Pass `locale`, `getSiteNavigation(locale)`, and localized accessible names through `SiteHeader`, `MobileMenu`, `SiteFooter`, and `SkipLink`. Render `LanguageSwitcher` in the Header. Use `next/link` for internal shell links.

- [ ] **Step 6: Convert to multiple root layouts and add global 404 support**

```tsx
// components/shell/RootDocument.tsx
import { Analytics } from "@vercel/analytics/next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { SkipLink } from "./SkipLink";
import type { HtmlLanguage, SiteLocale } from "@/lib/i18n";

const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const display = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
});

export function RootDocument({
  children,
  lang,
  locale,
}: {
  children: React.ReactNode;
  lang: HtmlLanguage;
  locale?: SiteLocale;
}) {
  return (
    <html
      lang={lang}
      className={`${sans.variable} ${mono.variable} ${display.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SkipLink locale={locale ?? "zh"} />
        {locale ? <SiteHeader locale={locale} /> : null}
        <main id="main-content" tabIndex={-1} className="flex-1">
          {children}
        </main>
        {locale ? <SiteFooter locale={locale} /> : null}
        <Analytics />
      </body>
    </html>
  );
}
```

```tsx
// app/[locale]/layout.tsx
import { notFound } from "next/navigation";
import { RootDocument } from "@/components/shell/RootDocument";
import { parseSiteLocale, siteLocales, toHtmlLang } from "@/lib/i18n";
import "../globals.css";

export function generateStaticParams() {
  return siteLocales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const locale = parseSiteLocale((await params).locale);
  if (!locale) notFound();
  return (
    <RootDocument lang={toHtmlLang(locale)} locale={locale}>
      {children}
    </RootDocument>
  );
}
```

`app/(landing)/layout.tsx` imports `../globals.css` and returns `<RootDocument lang="zh-CN">{children}</RootDocument>`. Move the existing Landing, design-system, error, and loading files into that group without changing their public URLs. Enable `experimental: { globalNotFound: true }` in `next.config.ts`. `app/global-not-found.tsx` imports `./globals.css`, returns a complete `RootDocument`, renders the existing Not Found copy, and links to `/`.

Do not disable dynamic-parameter fallback on the locale layout or its detail
routes. ADR-011 governs the production HTTP contract: validated public detail
URLs are derived during configuration, Proxy rewrites supported-locale misses
with status 404 to a static localized fallback, and unsupported locales use the
static global fallback. Rewrites carry a build-private token that is stable
across instances, accepted only on the three exact internal paths, and target a
server-configured, validated loopback origin. Their second Proxy pass preserves
status 404 without trusting the client `Host`, while direct fallback URLs
remain private. `app/[locale]/not-found.tsx` and
`app/global-not-found.tsx` remain defense in depth.

- [ ] **Step 7: Update the root-document unit test**

Replace the deleted `@/app/layout` import in `tests/unit/layout.test.tsx` with `RootDocument`. Assert both document variants directly:

```tsx
const landing = renderToStaticMarkup(
  <RootDocument lang="zh-CN">landing-content</RootDocument>,
);
expect(landing).toContain('<html lang="zh-CN"');
expect(landing).not.toContain("<header");

const english = renderToStaticMarkup(
  <RootDocument lang="en" locale="en">
    page-content
  </RootDocument>,
);
expect(english).toContain('<html lang="en"');
expect(english.indexOf("<header")).toBeLessThan(
  english.indexOf('<main id="main-content"'),
);
expect(english.indexOf("<main")).toBeLessThan(english.indexOf("<footer"));
```

- [ ] **Step 8: Run focused and structural verification**

Run:

```bash
pnpm test -- tests/unit/i18n.test.ts tests/unit/layout.test.tsx tests/component/shell.test.tsx tests/component/home.test.tsx tests/component/design-system.test.tsx
pnpm typecheck
pnpm build
```

Expected: all focused tests PASS; typecheck exits 0; build includes `/`, `/design-system`, and the existing localized details beneath both locale root layouts without root-layout or global-404 errors.

- [ ] **Step 9: Commit the locale foundation**

```bash
git add app components/shell lib/i18n lib/site-navigation.ts next.config.ts tests/unit/i18n.test.ts tests/unit/layout.test.tsx tests/component/shell.test.tsx tests/component/home.test.tsx tests/component/design-system.test.tsx
git commit -m "feat: add locale-aware platform shell"
```

---

### Task 2: Warm Light First Landing

**Files:**

- Create: `components/landing/LandingPage.tsx`
- Modify: `app/(landing)/page.tsx`
- Modify: `app/globals.css`
- Modify: `tests/component/home.test.tsx`
- Modify: `tests/e2e/home.spec.ts`

**Interfaces:**

- Consumes: `ButtonLink`, `Container`, `Surface`, and the `/zh` and `/en` locale Home contracts from Task 1.
- Produces: `<LandingPage />` with exactly two locale-entry actions and no full site navigation.

- [ ] **Step 1: Replace the old Home assertions with failing Landing behavior**

```tsx
// tests/component/home.test.tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Landing from "@/app/(landing)/page";

describe("Landing", () => {
  it("presents Chinese-primary identity and two explicit locale entries", () => {
    render(<Landing />);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "把复杂想法，做成可用系统。",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Ideas into working form.")).toHaveAttribute(
      "lang",
      "en",
    );
    expect(screen.getByRole("link", { name: "进入中文站" })).toHaveAttribute(
      "href",
      "/zh",
    );
    expect(
      screen.getByRole("link", { name: "Enter English Site" }),
    ).toHaveAttribute("href", "/en");
  });

  it("does not render the complete platform navigation", () => {
    render(<Landing />);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "工程" })).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the component test and verify it fails against the old Home**

Run: `pnpm test -- tests/component/home.test.tsx`

Expected: FAIL because the old page links to `#directions` and does not expose locale entries.

- [ ] **Step 3: Implement the bilingual foyer**

```tsx
// components/landing/LandingPage.tsx
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { Surface } from "@/components/ui/Surface";

export function LandingPage() {
  return (
    <section className="landing-foyer relative isolate grid min-h-dvh items-center overflow-hidden py-[var(--space-section)]">
      <Container className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
        <div className="space-y-8">
          <p lang="en" className="font-mono text-xs uppercase tracking-[0.18em] text-accent-text">
            Polaris / Personal Technology Platform
          </p>
          <div className="space-y-4">
            <h1 className="max-w-[11ch] font-display text-[clamp(3.25rem,9vw,7.5rem)] leading-[0.92] tracking-[-0.035em]">
              把复杂想法，<span className="text-accent-text">做成可用系统。</span>
            </h1>
            <p lang="en" className="font-display text-2xl italic text-muted sm:text-3xl">
              Ideas into working form.
            </p>
          </div>
          <p className="max-w-[60ch] text-lg leading-8 text-muted">
            Polaris 连接工程实践、研究证据与产品构建，记录判断如何成为可使用、可演进的软件。
          </p>
          <div className="flex flex-wrap gap-3" aria-label="选择站点语言">
            <ButtonLink href="/zh">进入中文站</ButtonLink>
            <ButtonLink href="/en" variant="secondary" lang="en">
              Enter English Site
            </ButtonLink>
          </div>
        </div>
        <Surface shadow className="landing-map grid min-h-80 content-between gap-8 p-6 sm:p-8">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent-text">
            01 — 03
          </p>
          <ol className="grid gap-4">
            <li><strong>工程</strong><span lang="en"> / Engineering</span></li>
            <li><strong>研究</strong><span lang="en"> / Research</span></li>
            <li><strong>产品</strong><span lang="en"> / Products</span></li>
          </ol>
          <p lang="en" className="font-mono text-xs text-muted">
            SYSTEMS / EVIDENCE / WORKING FORM
          </p>
        </Surface>
      </Container>
    </section>
  );
}
```

`app/(landing)/page.tsx` exports localized Landing metadata and returns `<LandingPage />`. Add only token-backed `.landing-foyer` and `.landing-map` decoration to `app/globals.css`; any translation animation MUST be removed by the existing reduced-motion rule.

- [ ] **Step 4: Update the Landing browser test**

```ts
// tests/e2e/home.spec.ts
test("Landing exposes explicit locale entries without redirecting", async ({
  page,
}) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "把复杂想法，做成可用系统。",
    }),
  ).toBeVisible();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("link", { name: "进入中文站" })).toHaveAttribute(
    "href",
    "/zh",
  );
  await expect(
    page.getByRole("link", { name: "Enter English Site" }),
  ).toHaveAttribute("href", "/en");
});
```

- [ ] **Step 5: Verify Landing behavior and commit**

Run:

```bash
pnpm test -- tests/component/home.test.tsx
pnpm test:e2e -- tests/e2e/home.spec.ts
pnpm typecheck
```

Expected: all commands exit 0; the browser remains on `/` until a locale entry is activated.

```bash
git add app/'(landing)'/page.tsx app/globals.css components/landing/LandingPage.tsx tests/component/home.test.tsx tests/e2e/home.spec.ts
git commit -m "feat: build bilingual platform landing"
```

---

### Task 3: Complete Locale Home Pages

**Files:**

- Create: `features/home/queries.ts`
- Create: `features/home/index.ts`
- Create: `components/home/LocaleHome.tsx`
- Create: `app/[locale]/page.tsx`
- Create: `tests/unit/home-queries.test.ts`
- Create: `tests/component/locale-home.test.tsx`
- Modify: `tests/e2e/home.spec.ts`

**Interfaces:**

- Consumes: `getProjectContentRepository()`, `getAllArticles()`, `getAllResearch()`, `getAllProducts()`, `SiteLocale`, and localized shell routes.
- Produces: `getSelectedHomeContent(repository, locale): SelectedHomeContent`.
- Produces: `<LocaleHome locale selected />` and the `/zh` and `/en` static Home routes.

- [ ] **Step 1: Write failing deterministic-selection tests**

```ts
// tests/unit/home-queries.test.ts
import { describe, expect, it } from "vitest";
import { getSelectedHomeContent } from "@/features/home";
import { createContentRepositoryFixture } from "@/tests/fixtures/content-fixture";

describe("Home selection", () => {
  it("selects at most one newest public entry from every track", () => {
    const repository = createContentRepositoryFixture();
    const selected = getSelectedHomeContent(repository, "en");
    expect(selected.engineering?.kind).toBe("article");
    expect(selected.research?.kind).toBe("research");
    expect(selected.products?.kind).toBe("product");
    expect(
      Object.values(selected).filter((entry) => entry !== null),
    ).toHaveLength(3);
  });
});
```

Add `createContentRepositoryFixture()` to `tests/fixtures/content-fixture.ts` by exporting the existing in-memory repository fixture rather than duplicating metadata.

- [ ] **Step 2: Run the query test and verify the missing-feature failure**

Run: `pnpm test -- tests/unit/home-queries.test.ts`

Expected: FAIL because `@/features/home` does not exist.

- [ ] **Step 3: Implement the Home selection contract**

```ts
// features/home/queries.ts
import { getAllArticles } from "@/features/engineering";
import { getAllProducts } from "@/features/products";
import { getAllResearch } from "@/features/research";
import type {
  ContentLocale,
  ContentRepository,
  LocalizedContentEntry,
} from "@/lib/content";

export type SelectedHomeContent = {
  engineering: LocalizedContentEntry | null;
  research: LocalizedContentEntry | null;
  products: LocalizedContentEntry | null;
};

export function getSelectedHomeContent(
  repository: ContentRepository,
  locale: ContentLocale,
): SelectedHomeContent {
  return {
    engineering: getAllArticles(repository, locale)[0] ?? null,
    research: getAllResearch(repository, locale)[0] ?? null,
    products: getAllProducts(repository, locale)[0] ?? null,
  };
}
```

Export the function and type from `features/home/index.ts`.

- [ ] **Step 4: Write failing localized Home component tests**

```tsx
// tests/component/locale-home.test.tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LocaleHome } from "@/components/home/LocaleHome";
import { createContentRepositoryFixture } from "@/tests/fixtures/content-fixture";
import { getSelectedHomeContent } from "@/features/home";

describe("LocaleHome", () => {
  it("renders complete Chinese Home navigation and real selected content", () => {
    const selected = getSelectedHomeContent(
      createContentRepositoryFixture(),
      "zh",
    );
    render(<LocaleHome locale="zh" selected={selected} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "让判断形成系统。" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "探索工程" })).toHaveAttribute(
      "href",
      "/zh/engineering",
    );
    expect(
      screen.getByRole("heading", { name: "构建可校验的内容关系图" }),
    ).toBeInTheDocument();
  });

  it("renders complete English Home copy and routes", () => {
    const selected = getSelectedHomeContent(
      createContentRepositoryFixture(),
      "en",
    );
    render(<LocaleHome locale="en" selected={selected} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Turn judgment into systems." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explore Research" })).toHaveAttribute(
      "href",
      "/en/research",
    );
  });
});
```

- [ ] **Step 5: Implement the complete sparse-friendly Home**

`components/home/LocaleHome.tsx` MUST render these five sections from one locale-keyed, type-checked copy object:

```ts
const homeCopy = {
  zh: {
    eyebrow: "Polaris / 个人技术平台",
    title: "让判断形成系统。",
    description: "从工程实践、研究证据到产品构建，持续记录复杂问题如何成为可使用的软件。",
    current: "当前工作",
    tracks: "三条主线",
    selected: "精选内容",
    explore: "继续探索",
    trackActions: {
      engineering: "探索工程",
      research: "探索研究",
      products: "探索产品",
    },
  },
  en: {
    eyebrow: "Polaris / Personal Technology Platform",
    title: "Turn judgment into systems.",
    description: "From engineering practice and research evidence to products, follow how complex questions become usable software.",
    current: "Current work",
    tracks: "Three tracks",
    selected: "Selected content",
    explore: "Keep exploring",
    trackActions: {
      engineering: "Explore Engineering",
      research: "Explore Research",
      products: "Explore Products",
    },
  },
} as const;
```

Render the three tracks from a typed array, use the selected entry only when non-null, and render the localized Empty message when a track has no public content. Do not repeat an entry to fill the grid. `app/[locale]/page.tsx` parses locale, loads the repository once, calls `getSelectedHomeContent`, and renders `<LocaleHome />`.

- [ ] **Step 6: Add bilingual Home journey coverage**

```ts
// additions to tests/e2e/home.spec.ts
for (const [path, title, track] of [
  ["/zh", "让判断形成系统。", "探索工程"],
  ["/en", "Turn judgment into systems.", "Explore Engineering"],
] as const) {
  test(`${path} renders a complete locale Home`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(page.getByRole("link", { name: track })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute(
      "lang",
      path === "/zh" ? "zh-CN" : "en",
    );
  });
}
```

- [ ] **Step 7: Verify Home and commit**

Run:

```bash
pnpm test -- tests/unit/home-queries.test.ts tests/component/locale-home.test.tsx
pnpm test:e2e -- tests/e2e/home.spec.ts
pnpm typecheck
pnpm build
```

Expected: all commands exit 0; build contains static `/zh` and `/en` Home routes.

```bash
git add app/'[locale]'/page.tsx components/home features/home tests/fixtures/content-fixture.ts tests/unit/home-queries.test.ts tests/component/locale-home.test.tsx tests/e2e/home.spec.ts
git commit -m "feat: add localized platform home"
```

---

### Task 4: Server Discovery, Filters, Tags, and Related Ranking

**Files:**

- Create: `lib/content/discovery.ts`
- Create: `tests/unit/content-discovery.test.ts`
- Modify: `lib/content/queries.ts`
- Modify: `lib/content/index.ts`
- Modify: `features/engineering/queries.ts`
- Modify: `features/research/queries.ts`
- Modify: `features/products/queries.ts`
- Modify: `tests/integration/content-repository.test.ts`

**Interfaces:**

- Produces: `RawSearchParams`, `ListingFilters<S>`, `FilterOption`, `resolveListingFilters(repository, raw, allowedStages)`, `buildListingHref(basePath, filters)`, `getTagOptions(repository, locale)`, and `filterLocalizedEntries(entries, filters)`.
- Changes: `getRelatedContent(repository, id, locale, limit = 3)` from author-order traversal to deterministic public ranking.
- Produces: `getFilteredArticles`, `getFilteredResearch`, and `getFilteredProducts`.

- [ ] **Step 1: Write failing discovery contract tests**

```ts
// tests/unit/content-discovery.test.ts
import { describe, expect, it } from "vitest";
import {
  buildListingHref,
  filterLocalizedEntries,
  getRelatedContent,
  resolveListingFilters,
} from "@/lib/content";
import { createContentRepositoryFixture } from "@/tests/fixtures/content-fixture";

describe("content discovery", () => {
  const repository = createContentRepositoryFixture();

  it("accepts registered tags and allowed stages while ignoring unknown input", () => {
    expect(
      resolveListingFilters(
        repository,
        { tag: "content-platform", stage: "active", unsafe: "value" },
        ["planned", "active", "paused", "completed"] as const,
      ),
    ).toEqual({ tag: "content-platform", stage: "active" });
    expect(
      resolveListingFilters(
        repository,
        { tag: "missing", stage: "unknown" },
        ["active"] as const,
      ),
    ).toEqual({});
  });

  it("uses intersection filtering and stable filter URLs", () => {
    const filters = { tag: "content-platform", stage: "active" as const };
    const items = filterLocalizedEntries(
      repository.publicEntries.map((entry) => ({
        kind: entry.kind,
        meta: entry.meta,
        locale: "en" as const,
        frontmatter: entry.sources.en.frontmatter,
        body: entry.sources.en.body,
        href: `/en/research/${entry.meta.slug}`,
      })),
      filters,
    );
    expect(items.map((item) => item.meta.id)).toEqual(["research:example"]);
    expect(buildListingHref("/en/research", filters)).toBe(
      "/en/research?tag=content-platform&stage=active",
    );
  });

  it("ranks public related content by shared tags, domain, date, and stable id", () => {
    const related = getRelatedContent(repository, "article:example", "en", 3);
    expect(related.every((entry) => entry.meta.status !== "draft")).toBe(true);
    expect(related.some((entry) => entry.meta.id === "article:example")).toBe(false);
    expect(related.map((entry) => entry.meta.id)).toEqual([
      "product:example",
      "research:example",
    ]);
  });
});
```

- [ ] **Step 2: Run the focused test and verify missing exports**

Run: `pnpm test -- tests/unit/content-discovery.test.ts`

Expected: FAIL because discovery contracts do not exist and related content still follows `relatedIds`.

- [ ] **Step 3: Implement validated filter resolution and URL building**

```ts
// lib/content/discovery.ts
import type {
  BaseContentMeta,
  ContentLocale,
  ContentRepository,
  LocalizedContentEntry,
} from "./types";

export type RawSearchParams = Record<
  string,
  string | string[] | undefined
>;
export type ListingFilters<S extends string = string> = {
  tag?: string;
  stage?: S;
};
export type FilterOption = { id: string; label: string };

function scalar(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

export function resolveListingFilters<S extends string>(
  repository: ContentRepository,
  raw: RawSearchParams,
  allowedStages: readonly S[],
): ListingFilters<S> {
  const tag = scalar(raw.tag);
  const stage = scalar(raw.stage);
  return {
    ...(tag && repository.tags.has(tag) ? { tag } : {}),
    ...(stage && allowedStages.includes(stage as S)
      ? { stage: stage as S }
      : {}),
  };
}

export function buildListingHref(
  basePath: string,
  filters: ListingFilters,
): string {
  const query = new URLSearchParams();
  if (filters.tag) query.set("tag", filters.tag);
  if (filters.stage) query.set("stage", filters.stage);
  const serialized = query.toString();
  return serialized ? `${basePath}?${serialized}` : basePath;
}

export function getTagOptions(
  repository: ContentRepository,
  locale: ContentLocale,
): FilterOption[] {
  return [...repository.tags]
    .map(([id, label]) => ({ id, label: label[locale] }))
    .sort((left, right) => left.id.localeCompare(right.id));
}

export function filterLocalizedEntries<
  M extends BaseContentMeta & { stage?: string },
>(
  entries: readonly LocalizedContentEntry<M>[],
  filters: ListingFilters,
): LocalizedContentEntry<M>[] {
  return entries.filter((entry) => {
    if (filters.tag && !entry.meta.tags.includes(filters.tag)) return false;
    if (filters.stage && entry.meta.stage !== filters.stage) return false;
    return true;
  });
}
```

- [ ] **Step 4: Replace related-content ordering with deterministic ranking**

```ts
// replacement body for getRelatedContent in lib/content/queries.ts
export function getRelatedContent(
  repository: ContentRepository,
  id: string,
  locale: ContentLocale,
  limit = 3,
) {
  const source = repository.byId.get(id);
  if (!source) return [];
  const sourceTags = new Set(source.meta.tags);
  return repository.publicEntries
    .filter((candidate) => candidate.meta.id !== id)
    .map((candidate) => ({
      candidate,
      sharedTags: candidate.meta.tags.filter((tag) => sourceTags.has(tag)).length,
      sameKind: candidate.kind === source.kind ? 1 : 0,
      explicitRelation: source.meta.relatedIds.includes(candidate.meta.id)
        ? 1
        : 0,
    }))
    .filter(
      ({ sharedTags, sameKind, explicitRelation }) =>
        sharedTags > 0 || sameKind > 0 || explicitRelation > 0,
    )
    .sort(
      (left, right) =>
        right.sharedTags - left.sharedTags ||
        right.sameKind - left.sameKind ||
        right.explicitRelation - left.explicitRelation ||
        right.candidate.meta.updatedAt.localeCompare(
          left.candidate.meta.updatedAt,
        ) ||
        left.candidate.meta.id.localeCompare(right.candidate.meta.id),
    )
    .slice(0, limit)
    .map(({ candidate }) => localizeEntry(candidate, locale));
}
```

Export discovery contracts from `lib/content/index.ts`. Add these domain functions with their existing typed return values:

```ts
// features/engineering/queries.ts
export function getFilteredArticles(
  repository: ContentRepository,
  locale: ContentLocale,
  filters: ListingFilters,
) {
  return filterLocalizedEntries(getAllArticles(repository, locale), filters);
}

// features/research/queries.ts
export function getFilteredResearch(
  repository: ContentRepository,
  locale: ContentLocale,
  filters: ListingFilters<ResearchMeta["stage"]>,
) {
  return filterLocalizedEntries(getAllResearch(repository, locale), filters);
}

// features/products/queries.ts
export function getFilteredProducts(
  repository: ContentRepository,
  locale: ContentLocale,
  filters: ListingFilters<ProductMeta["stage"]>,
) {
  return filterLocalizedEntries(getAllProducts(repository, locale), filters);
}
```

- [ ] **Step 5: Verify discovery and repository integration**

Run:

```bash
pnpm test -- tests/unit/content-discovery.test.ts tests/integration/content-repository.test.ts
pnpm typecheck
pnpm content:check
```

Expected: all tests PASS; typecheck and content validation exit 0.

- [ ] **Step 6: Commit the discovery layer**

```bash
git add lib/content features/engineering/queries.ts features/research/queries.ts features/products/queries.ts tests/unit/content-discovery.test.ts tests/integration/content-repository.test.ts
git commit -m "feat: add server content discovery"
```

---

### Task 5: Shared Content Primitives and Complete Engineering Experience

**Files:**

- Create: `components/ui/Tag.tsx`
- Create: `components/ui/StatusPill.tsx`
- Create: `components/content/ContentCard.tsx`
- Create: `components/content/FilterBar.tsx`
- Create: `components/content/CollectionPage.tsx`
- Create: `components/content/DetailFrame.tsx`
- Create: `components/content/RelatedContent.tsx`
- Create: `features/engineering/components/EngineeringCard.tsx`
- Create: `features/engineering/components/ArticleDetail.tsx`
- Create: `app/[locale]/engineering/page.tsx`
- Create: `tests/component/content-collection.test.tsx`
- Create: `tests/component/engineering-experience.test.tsx`
- Modify: `components/ui/StatusPanel.tsx`
- Modify: `features/engineering/index.ts`
- Modify: `app/[locale]/engineering/[slug]/page.tsx`
- Modify: `app/globals.css`
- Modify: `tests/component/route-states.test.tsx`
- Modify: `tests/e2e/content.spec.ts`
- Modify: `tests/fixtures/content-fixture.ts`

**Interfaces:**

- Consumes: `ListingFilters`, `FilterOption`, `getTagOptions`, `getFilteredArticles`, `buildListingHref`, `getRelatedContent`, and existing UI primitives.
- Produces: `<ContentCard entry eyebrow facts tagLabels />`, `<FilterBar basePath filters tagOptions stageOptions />`, `<CollectionPage locale title description total filtered clearHref filters />`, and `<DetailFrame entry facts related Body domainSections />`.
- Produces: `<EngineeringCard entry tags />`, `<ArticleDetail entry related Body tags />`, and `/[locale]/engineering`.

- [ ] **Step 1: Write failing shared collection and state tests**

```tsx
// tests/component/content-collection.test.tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CollectionPage } from "@/components/content/CollectionPage";
import { FilterBar } from "@/components/content/FilterBar";

describe("content collection primitives", () => {
  it("renders link-based selected filters", () => {
    render(
      <FilterBar
        locale="en"
        basePath="/en/research"
        filters={{ tag: "retrieval", stage: "active" }}
        tagOptions={[{ id: "retrieval", label: "Retrieval" }]}
        stageOptions={[{ id: "active", label: "Active" }]}
      />,
    );
    expect(screen.getByRole("link", { name: "Retrieval" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(screen.getByRole("link", { name: "Active" })).toHaveAttribute(
      "href",
      "/en/research?tag=retrieval",
    );
  });

  it("distinguishes Empty from No results", () => {
    const { rerender } = render(
      <CollectionPage
        locale="en"
        title="Engineering"
        description="Engineering practice."
        total={0}
        filtered={0}
        clearHref="/en/engineering"
        filters={null}
      >
        {null}
      </CollectionPage>,
    );
    expect(screen.getByRole("heading", { name: "This track is taking shape" }))
      .toBeInTheDocument();

    rerender(
      <CollectionPage
        locale="en"
        title="Engineering"
        description="Engineering practice."
        total={1}
        filtered={0}
        clearHref="/en/engineering"
        filters={<p>Active filters</p>}
      >
        {null}
      </CollectionPage>,
    );
    expect(screen.getByRole("heading", { name: "No matching content" }))
      .toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Clear filters" })).toHaveAttribute(
      "href",
      "/en/engineering",
    );
  });
});
```

Update `tests/component/route-states.test.tsx` to assert `StatusPanel` accepts `kind="no-results"` with role `region` and `kind="unavailable"` with role `status`.

- [ ] **Step 2: Run the shared component tests and verify missing-component failures**

Run:

```bash
pnpm test -- tests/component/content-collection.test.tsx tests/component/route-states.test.tsx
```

Expected: FAIL because the new components and status kinds do not exist.

- [ ] **Step 3: Implement semantic tags, statuses, filters, and collection composition**

```tsx
// components/ui/Tag.tsx
export function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex min-h-7 items-center rounded-full border border-border px-2.5 font-mono text-[0.68rem] text-muted">
      {children}
    </span>
  );
}

// components/ui/StatusPill.tsx
export function StatusPill({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "accent";
}) {
  return (
    <span
      data-tone={tone}
      className="status-pill inline-flex min-h-7 items-center rounded-full border border-border px-3 font-mono text-xs"
    >
      {children}
    </span>
  );
}
```

Extend `StatusKind` to `"loading" | "empty" | "no-results" | "unavailable" | "error" | "not-found"`. Map `no-results` to `region` and `unavailable` to `status`.

```tsx
// essential FilterBar behavior
export type StageOption = { id: string; label: string };

export function FilterBar({
  locale,
  basePath,
  filters,
  tagOptions,
  stageOptions = [],
}: {
  locale: SiteLocale;
  basePath: string;
  filters: ListingFilters;
  tagOptions: readonly FilterOption[];
  stageOptions?: readonly StageOption[];
}) {
  const label = locale === "zh" ? "筛选内容" : "Filter content";
  return (
    <nav aria-label={label} className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        {tagOptions.map((option) => {
          const selected = filters.tag === option.id;
          return (
            <Link
              key={option.id}
              href={buildListingHref(basePath, {
                ...filters,
                tag: selected ? undefined : option.id,
              })}
              aria-current={selected ? "true" : undefined}
              className="filter-chip"
            >
              {option.label}
            </Link>
          );
        })}
      </div>
      {stageOptions.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {stageOptions.map((option) => {
            const selected = filters.stage === option.id;
            return (
              <Link
                key={option.id}
                href={buildListingHref(basePath, {
                  ...filters,
                  stage: selected ? undefined : option.id,
                })}
                aria-current={selected ? "true" : undefined}
                className="filter-chip"
              >
                {option.label}
              </Link>
            );
          })}
        </div>
      ) : null}
    </nav>
  );
}
```

`CollectionPage` renders its `h1`, description, optional filters, result count, children, and the exact localized Empty or No results `StatusPanel` from `siteCopy`. Use `total === 0` for Empty and `total > 0 && filtered === 0` for No results.

```tsx
// status branch inside components/content/CollectionPage.tsx
const state =
  total === 0
    ? { kind: "empty" as const, copy: siteCopy[locale].states.empty }
    : filtered === 0
      ? {
          kind: "no-results" as const,
          copy: siteCopy[locale].states.noResults,
        }
      : null;

return (
  <Container className="py-[var(--space-section)]">
    <header className="max-w-[var(--measure-body)]">
      <h1 className="font-display text-5xl sm:text-6xl">{title}</h1>
      <p className="mt-5 text-lg leading-8 text-muted">{description}</p>
    </header>
    {filters ? <div className="mt-8">{filters}</div> : null}
    {state ? (
      <div className="mt-10">
        <StatusPanel
          kind={state.kind}
          eyebrow={state.kind === "empty" ? "Empty" : "No results"}
          title={state.copy.title}
          description={state.copy.description}
          headingLevel={2}
          actions={
            state.kind === "no-results" ? (
              <ButtonLink href={clearHref}>{siteCopy[locale].states.noResults.clear}</ButtonLink>
            ) : undefined
          }
        />
      </div>
    ) : (
      <div className="mt-10 grid gap-5 md:grid-cols-2">{children}</div>
    )}
  </Container>
);
```

- [ ] **Step 4: Implement shared cards, detail frame, and related content**

```tsx
// public ContentCard contract
export function ContentCard({
  entry,
  eyebrow,
  facts,
  tagLabels,
}: {
  entry: LocalizedContentEntry;
  eyebrow: string;
  facts: readonly string[];
  tagLabels: readonly string[];
}) {
  return (
    <Surface as="article" shadow className="content-card flex h-full flex-col p-6">
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent-text">
        {eyebrow}
      </p>
      <h2 className="mt-4 font-display text-3xl leading-tight">
        <Link href={entry.href}>{entry.frontmatter.title}</Link>
      </h2>
      <p className="mt-4 flex-1 leading-7 text-muted">
        {entry.frontmatter.description}
      </p>
      <ul aria-label={entry.locale === "zh" ? "内容信息" : "Content facts"} className="mt-5 flex flex-wrap gap-2">
        {facts.map((fact) => <li key={fact}><StatusPill>{fact}</StatusPill></li>)}
      </ul>
      <ul aria-label={entry.locale === "zh" ? "标签" : "Tags"} className="mt-3 flex flex-wrap gap-2">
        {tagLabels.map((tag) => <li key={tag}><Tag>{tag}</Tag></li>)}
      </ul>
    </Surface>
  );
}
```

`RelatedContent` renders a localized `aside` only when `related.length > 0`. `DetailFrame` receives the already localized entry, facts, tag labels, `Body`, `domainSections`, and related entries; it renders one `article`, an accessible header, the MDX body, domain sections, and `RelatedContent`. Preserve exact `<time dateTime>` values and `lang`.

```tsx
// public structure in components/content/DetailFrame.tsx
<Container className="py-[var(--space-section)]">
  <article
    lang={entry.locale === "zh" ? "zh-CN" : "en"}
    className="mx-auto max-w-[72ch]"
  >
    <Surface as="section" shadow className="p-6 sm:p-8">
      <header>
        <p className="font-mono text-xs uppercase text-accent-text">{eyebrow}</p>
        <h1 className="mt-4 font-display text-4xl leading-tight sm:text-6xl">
          {entry.frontmatter.title}
        </h1>
        <p className="mt-5 text-lg leading-8 text-muted">
          {entry.frontmatter.description}
        </p>
        <dl className="mt-6 grid gap-3 border-t border-border pt-5 sm:grid-cols-2">
          {facts.map(({ label, value, dateTime }) => (
            <div key={label}>
              <dt className="text-muted">{label}</dt>
              <dd>{dateTime ? <time dateTime={dateTime}>{value}</time> : value}</dd>
            </div>
          ))}
        </dl>
      </header>
    </Surface>
    <div className="content-prose py-10"><Body /></div>
    <div className="grid gap-10">{domainSections}</div>
    <RelatedContent locale={entry.locale} related={related} />
  </article>
</Container>
```

- [ ] **Step 5: Write failing Engineering presenter tests**

```tsx
// tests/component/engineering-experience.test.tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ArticleDetail } from "@/features/engineering";
import { localizedArticleFixture } from "@/tests/fixtures/content-fixture";

describe("Engineering experience", () => {
  it("presents technical context, category, technologies, and reading time", () => {
    render(
      <ArticleDetail
        entry={localizedArticleFixture("en")}
        related={[]}
        tags={["Content platform"]}
        Body={() => <p>Compiled engineering body</p>}
      />,
    );
    expect(screen.getByText("8 min read")).toBeInTheDocument();
    expect(screen.getByText("Architecture")).toBeInTheDocument();
    expect(screen.getByText("TypeScript")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Technical context" }))
      .toBeInTheDocument();
    expect(screen.getByText("Compiled engineering body")).toBeInTheDocument();
  });
});
```

Export `localizedArticleFixture(locale)` from the existing fixture metadata. It MUST return the typed Article entry already used by Phase 3 tests.

- [ ] **Step 6: Implement Engineering listing and detail presenter**

`EngineeringCard` calls `ContentCard` with localized category, reading minutes, technologies, and tag labels. `ArticleDetail` calls `DetailFrame` and supplies this domain section:

```ts
const categoryCopy = {
  zh: {
    architecture: "架构",
    reliability: "可靠性",
    "developer-tooling": "开发工具",
    "ai-systems": "智能系统",
    frontend: "前端",
    platform: "平台",
  },
  en: {
    architecture: "Architecture",
    reliability: "Reliability",
    "developer-tooling": "Developer tooling",
    "ai-systems": "AI systems",
    frontend: "Frontend",
    platform: "Platform",
  },
} as const;
```

```tsx
<section aria-labelledby="technical-context-title" className="border-t border-border pt-8">
  <h2 id="technical-context-title" className="font-display text-3xl">
    {entry.locale === "zh" ? "技术背景" : "Technical context"}
  </h2>
  <p className="mt-4 leading-8 text-muted">
    {entry.meta.technicalContext[entry.locale]}
  </p>
  <dl className="mt-6 grid gap-4 sm:grid-cols-2">
    <div>
      <dt>{entry.locale === "zh" ? "分类" : "Category"}</dt>
      <dd>{categoryLabel}</dd>
    </div>
    <div>
      <dt>{entry.locale === "zh" ? "技术" : "Technologies"}</dt>
      <dd>{entry.meta.technologies.join(", ")}</dd>
    </div>
  </dl>
</section>
```

`app/[locale]/engineering/page.tsx` uses the exact server route shape below. The detail route replaces `ContentDetail` with `ArticleDetail` while preserving static params, 404, body loading, metadata, JSON-LD, and related lookup.

```tsx
type ListingRouteProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<RawSearchParams>;
};

export default async function EngineeringListing({
  params,
  searchParams,
}: ListingRouteProps) {
  const locale = parseSiteLocale((await params).locale);
  if (!locale) notFound();
  const repository = await getProjectContentRepository();
  const raw = await searchParams;
  const filters = resolveListingFilters(repository, raw, []);
  const all = getAllArticles(repository, locale);
  const filtered = getFilteredArticles(repository, locale, filters);
  const tagMap = new Map(
    getTagOptions(repository, locale).map((option) => [option.id, option.label]),
  );
  const basePath = `/${locale}/engineering`;
  return (
    <CollectionPage
      locale={locale}
      title={locale === "zh" ? "工程" : "Engineering"}
      description={
        locale === "zh"
          ? "架构、可靠性、开发工具与可复用实践。"
          : "Architecture, reliability, developer tooling, and reusable practice."
      }
      total={all.length}
      filtered={filtered.length}
      clearHref={basePath}
      filters={
        <FilterBar
          locale={locale}
          basePath={basePath}
          filters={filters}
          tagOptions={getTagOptions(repository, locale)}
        />
      }
    >
      {filtered.map((entry) => (
        <EngineeringCard
          key={entry.meta.id}
          entry={entry}
          tags={entry.meta.tags.map((id) => tagMap.get(id) ?? id)}
        />
      ))}
    </CollectionPage>
  );
}
```

- [ ] **Step 7: Add Engineering route coverage**

```ts
// additions to tests/e2e/content.spec.ts
test("Engineering listing filters by a shareable tag", async ({ page }) => {
  await page.goto("/en/engineering?tag=content-platform");
  await expect(page).toHaveURL("/en/engineering?tag=content-platform");
  await expect(
    page.getByRole("heading", { level: 1, name: "Engineering" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Building a Validated Content Graph" }),
  ).toBeVisible();
  await page.goto("/en/engineering?tag=retrieval");
  await expect(page.getByRole("heading", { name: "No matching content" }))
    .toBeVisible();
});
```

- [ ] **Step 8: Verify Engineering and commit**

Run:

```bash
pnpm test -- tests/component/content-collection.test.tsx tests/component/engineering-experience.test.tsx tests/component/route-states.test.tsx tests/component/content-detail.test.tsx
pnpm test:e2e -- tests/e2e/content.spec.ts
pnpm typecheck
pnpm build
```

Expected: all commands exit 0; `/zh/engineering` and `/en/engineering` build, filter, and link to their static details.

```bash
git add app/'[locale]'/engineering app/globals.css components/content components/ui features/engineering tests/component tests/e2e/content.spec.ts tests/fixtures/content-fixture.ts
git commit -m "feat: complete engineering experience"
```

---

### Task 6: Research Listing, Sparse Timeline, and Complete Detail

**Files:**

- Create: `features/research/components/ResearchCard.tsx`
- Create: `features/research/components/ResearchTimeline.tsx`
- Create: `features/research/components/ResearchDetail.tsx`
- Create: `app/[locale]/research/page.tsx`
- Create: `tests/component/research-experience.test.tsx`
- Modify: `features/research/index.ts`
- Modify: `app/[locale]/research/[slug]/page.tsx`
- Modify: `tests/fixtures/content-fixture.ts`
- Modify: `tests/e2e/content.spec.ts`

**Interfaces:**

- Consumes: shared collection/detail primitives, `resolveListingFilters`, `getFilteredResearch`, `ResearchMeta`, and `getRelatedContent`.
- Produces: `<ResearchCard entry tags />`, `<ResearchTimeline locale items />`, `<ResearchDetail entry related Body tags />`, and `/[locale]/research`.

- [ ] **Step 1: Write failing Research presenter tests**

```tsx
// tests/component/research-experience.test.tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  ResearchDetail,
  ResearchTimeline,
} from "@/features/research";
import { localizedResearchFixture } from "@/tests/fixtures/content-fixture";

describe("Research experience", () => {
  it("renders a semantic timeline only from real nodes", () => {
    const entry = localizedResearchFixture("en");
    render(<ResearchTimeline locale="en" items={entry.meta.timeline} />);
    expect(screen.getByRole("list", { name: "Research timeline" }))
      .toBeInTheDocument();
    expect(screen.getByText("Define the evaluation baseline"))
      .toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  it("keeps inconclusive evidence visible in the detail", () => {
    render(
      <ResearchDetail
        entry={localizedResearchFixture("en")}
        related={[]}
        tags={["Retrieval"]}
        Body={() => <p>Compiled research body</p>}
      />,
    );
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText("Inconclusive")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Experiments" }))
      .toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Conclusions" }))
      .toBeInTheDocument();
  });
});
```

Export `localizedResearchFixture(locale)` from the canonical fixture metadata.

- [ ] **Step 2: Run the test and verify missing-presenter failures**

Run: `pnpm test -- tests/component/research-experience.test.tsx`

Expected: FAIL because the Research presenters are not exported.

- [ ] **Step 3: Implement the semantic timeline**

```tsx
// features/research/components/ResearchTimeline.tsx
import type { ResearchMeta } from "../content-schema";
import type { ContentLocale } from "@/lib/content";

export function ResearchTimeline({
  locale,
  items,
}: {
  locale: ContentLocale;
  items: ResearchMeta["timeline"];
}) {
  if (items.length === 0) return null;
  return (
    <ol
      aria-label={locale === "zh" ? "研究时间线" : "Research timeline"}
      className="research-timeline grid gap-6"
    >
      {items.map((item) => (
        <li key={item.id} className="grid gap-2 border-s border-border ps-5">
          <time dateTime={item.date} className="font-mono text-xs text-muted">
            {item.date}
          </time>
          <h3 className="font-display text-2xl">{item.title[locale]}</h3>
          <p className="leading-7 text-muted">{item.summary[locale]}</p>
        </li>
      ))}
    </ol>
  );
}
```

- [ ] **Step 4: Implement the Research card, list route, and full detail**

`ResearchCard` calls `ContentCard` with localized stage, latest real timeline date, and tag labels. The list route allows `tag` and `stage`, using exactly:

```ts
const researchStages = ["planned", "active", "paused", "completed"] as const;
const stageCopy = {
  zh: { planned: "计划中", active: "进行中", paused: "已暂停", completed: "已完成" },
  en: { planned: "Planned", active: "Active", paused: "Paused", completed: "Completed" },
} as const;
```

The list route resolves and applies both filters on the server:

```ts
const raw = await searchParams;
const filters = resolveListingFilters(repository, raw, researchStages);
const all = getAllResearch(repository, locale);
const filtered = getFilteredResearch(repository, locale, filters);
const stageOptions = researchStages.map((id) => ({
  id,
  label: stageCopy[locale][id],
}));
```

Pass `stageOptions` and registered localized tag options to `FilterBar`; pass `all.length` and `filtered.length` to `CollectionPage`; map each result to `ResearchCard` with localized tags.

`ResearchDetail` calls `DetailFrame`, renders `ResearchTimeline`, and uses semantic lists for experiments, references, and conclusions. Every experiment includes its localized title, method, result, status, `<time>` start, and optional `<time>` end. External references use `target="_blank"` and `rel="noreferrer noopener"`.

```tsx
// domainSections assembled by ResearchDetail
const domainSections = (
  <>
    <section aria-labelledby="timeline-title">
      <h2 id="timeline-title" className="font-display text-3xl">
        {locale === "zh" ? "时间线" : "Timeline"}
      </h2>
      <div className="mt-5">
        <ResearchTimeline locale={locale} items={entry.meta.timeline} />
      </div>
    </section>
    <section aria-labelledby="experiments-title">
      <h2 id="experiments-title" className="font-display text-3xl">
        {locale === "zh" ? "实验" : "Experiments"}
      </h2>
      <ul className="mt-5 grid gap-5">
        {entry.meta.experiments.map((experiment) => (
          <li key={experiment.id}>
            <StatusPill>{experimentStatusCopy[locale][experiment.status]}</StatusPill>
            <h3 className="mt-3 font-display text-2xl">{experiment.title[locale]}</h3>
            <p className="mt-3">{experiment.method[locale]}</p>
            <p className="mt-3 text-muted">{experiment.result[locale]}</p>
            <time dateTime={experiment.startedAt}>{experiment.startedAt}</time>
            {experiment.endedAt ? (
              <time dateTime={experiment.endedAt}>{experiment.endedAt}</time>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
    <section aria-labelledby="references-title">
      <h2 id="references-title" className="font-display text-3xl">
        {locale === "zh" ? "参考资料" : "References"}
      </h2>
      <ul className="mt-5 grid gap-3">
        {entry.meta.references.map((reference) => (
          <li key={reference.id}>
            <a
              href={reference.url}
              target="_blank"
              rel="noreferrer noopener"
              className="text-accent-text underline underline-offset-4"
            >
              {reference.title[locale]}
            </a>
          </li>
        ))}
      </ul>
    </section>
    <section aria-labelledby="conclusions-title">
      <h2 id="conclusions-title" className="font-display text-3xl">
        {locale === "zh" ? "结论" : "Conclusions"}
      </h2>
      <ul className="mt-5 list-disc ps-5">
        {entry.meta.conclusions[locale].map((conclusion) => (
          <li key={conclusion}>{conclusion}</li>
        ))}
      </ul>
    </section>
  </>
);
```

Define the status labels exactly:

```ts
const experimentStatusCopy = {
  zh: {
    planned: "计划中",
    running: "进行中",
    succeeded: "成功",
    failed: "失败",
    inconclusive: "结论不足",
  },
  en: {
    planned: "Planned",
    running: "Running",
    succeeded: "Succeeded",
    failed: "Failed",
    inconclusive: "Inconclusive",
  },
} as const;
```

Update `app/[locale]/research/[slug]/page.tsx` to render `ResearchDetail` while preserving static params, body loading, 404, metadata, JSON-LD, and related lookup.

- [ ] **Step 5: Add Research filter and timeline browser coverage**

```ts
// additions to tests/e2e/content.spec.ts
test("Research supports shareable stage filtering and a real timeline", async ({
  page,
}) => {
  await page.goto("/en/research?stage=active");
  await expect(
    page.getByRole("link", { name: "Evaluating Retrieval Quality" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Evaluating Retrieval Quality" }).click();
  await expect(
    page.getByRole("list", { name: "Research timeline" }),
  ).toBeVisible();
  await expect(page.getByText("Inconclusive")).toBeVisible();
});
```

- [ ] **Step 6: Verify Research and commit**

Run:

```bash
pnpm test -- tests/component/research-experience.test.tsx tests/unit/content-discovery.test.ts
pnpm test:e2e -- tests/e2e/content.spec.ts
pnpm typecheck
pnpm build
```

Expected: all commands exit 0; stage and tag intersections render on the server; the one-node fixture produces exactly one timeline item.

```bash
git add app/'[locale]'/research features/research tests/component/research-experience.test.tsx tests/e2e/content.spec.ts tests/fixtures/content-fixture.ts
git commit -m "feat: complete research experience"
```

---

### Task 7: Products Listing, Complete Detail, and Controlled Demo State

**Files:**

- Create: `features/products/components/ProductCard.tsx`
- Create: `features/products/components/ProductDemoState.tsx`
- Create: `features/products/components/ProductDetail.tsx`
- Create: `app/[locale]/products/page.tsx`
- Create: `tests/component/products-experience.test.tsx`
- Modify: `features/products/index.ts`
- Modify: `app/[locale]/products/[slug]/page.tsx`
- Modify: `tests/fixtures/content-fixture.ts`
- Modify: `tests/e2e/content.spec.ts`
- Delete: `components/content/ContentDetail.tsx`
- Create: `tests/component/json-ld.test.tsx`
- Delete: `tests/component/content-detail.test.tsx`

**Interfaces:**

- Consumes: shared collection/detail primitives, `resolveListingFilters`, `getFilteredProducts`, `ProductMeta`, and `getRelatedContent`.
- Produces: `<ProductCard entry tags />`, `<ProductDemoState locale demoUrl />`, `<ProductDetail entry related Body tags />`, and `/[locale]/products`.
- Removes: the Phase 3 generic `ContentDetail` after all three details have migrated to domain presenters.

- [ ] **Step 1: Write failing Product Demo boundary tests**

```tsx
// tests/component/products-experience.test.tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  ProductDemoState,
  ProductDetail,
} from "@/features/products";
import { localizedProductFixture } from "@/tests/fixtures/content-fixture";

describe("Products experience", () => {
  it("renders explicit Unavailable state without a fake or disabled link", () => {
    render(<ProductDemoState locale="en" />);
    expect(screen.getByRole("heading", { name: "Demo unavailable" }))
      .toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("renders a safe actionable link only for a validated Demo URL", () => {
    render(
      <ProductDemoState
        locale="en"
        demoUrl="https://example.com/product-demo"
        contentId="product:example"
      />,
    );
    expect(screen.getByRole("link", { name: "Open product demo" }))
      .toHaveAttribute("href", "https://example.com/product-demo");
    expect(screen.getByRole("link", { name: "Open product demo" }))
      .toHaveAttribute("rel", "noreferrer noopener");
  });

  it("keeps architecture, versions, capabilities, and limitations complete", () => {
    render(
      <ProductDetail
        entry={localizedProductFixture("en")}
        related={[]}
        tags={["Content platform"]}
        Body={() => <p>Compiled product body</p>}
      />,
    );
    expect(screen.getByRole("heading", { name: "Architecture" }))
      .toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Versions" }))
      .toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Capabilities" }))
      .toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Limitations" }))
      .toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the Product component test and verify missing-presenter failures**

Run: `pnpm test -- tests/component/products-experience.test.tsx`

Expected: FAIL because the Product presenters do not exist.

- [ ] **Step 3: Implement the Demo state with no speculative action**

```tsx
// features/products/components/ProductDemoState.tsx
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
    throw new Error("ProductDemoState requires contentId for an actionable demo");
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
```

The schema already guarantees HTTPS when `demoUrl` exists. The caller MUST pass the stable Product ID as `contentId` whenever it passes `demoUrl`; add a development assertion for a missing ID so Task 8 can emit a stable event. Do not add a second client-side URL validator or catch an invalid URL in the presenter.

- [ ] **Step 4: Implement Product listing and full detail**

Use exactly these stages:

```ts
const productStages = [
  "concept",
  "alpha",
  "beta",
  "stable",
  "maintenance",
  "retired",
] as const;
```

`ProductCard` calls `ContentCard` with localized stage, latest version, capability count, tag labels, and a text-only Demo availability status. The list route allows `tag` and `stage`, resolves them on the server, and never emits a Demo link from guessed data.

```ts
const productStageCopy = {
  zh: {
    concept: "概念",
    alpha: "Alpha",
    beta: "Beta",
    stable: "稳定",
    maintenance: "维护中",
    retired: "已退役",
  },
  en: {
    concept: "Concept",
    alpha: "Alpha",
    beta: "Beta",
    stable: "Stable",
    maintenance: "Maintenance",
    retired: "Retired",
  },
} as const;

const raw = await searchParams;
const filters = resolveListingFilters(repository, raw, productStages);
const all = getAllProducts(repository, locale);
const filtered = getFilteredProducts(repository, locale, filters);
const stageOptions = productStages.map((id) => ({
  id,
  label: productStageCopy[locale][id],
}));
```

Pass these `stageOptions` and registered localized tag options to `FilterBar`; pass the complete and filtered counts to `CollectionPage`; map only `filtered` public entries to `ProductCard`.

`ProductDetail` calls `DetailFrame`, then renders architecture, versions with semantic dates, capabilities, limitations, and `ProductDemoState`. Each capability and limitation uses its stable local ID as the React key and renders localized title plus description.

```tsx
// core domain sections assembled by ProductDetail
const localizedItems = (
  title: string,
  id: string,
  items: ProductMeta["capabilities"] | ProductMeta["limitations"],
) => (
  <section aria-labelledby={id}>
    <h2 id={id} className="font-display text-3xl">{title}</h2>
    <ul className="mt-5 grid gap-4 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item.id}>
          <h3 className="font-display text-2xl">{item.title[locale]}</h3>
          <p className="mt-2 leading-7 text-muted">{item.description[locale]}</p>
        </li>
      ))}
    </ul>
  </section>
);

const domainSections = (
  <>
    <section aria-labelledby="architecture-title">
      <h2 id="architecture-title" className="font-display text-3xl">
        {locale === "zh" ? "架构" : "Architecture"}
      </h2>
      <p className="mt-4 leading-8 text-muted">{entry.meta.architecture[locale]}</p>
    </section>
    <section aria-labelledby="versions-title">
      <h2 id="versions-title" className="font-display text-3xl">
        {locale === "zh" ? "版本" : "Versions"}
      </h2>
      <ol className="mt-5 grid gap-4">
        {entry.meta.versions.map((version) => (
          <li key={version.version}>
            <strong>{version.version}</strong>
            <time dateTime={version.releasedAt}>{version.releasedAt}</time>
            <p>{version.notes[locale]}</p>
          </li>
        ))}
      </ol>
    </section>
    {localizedItems(
      locale === "zh" ? "能力" : "Capabilities",
      "capabilities-title",
      entry.meta.capabilities,
    )}
    {localizedItems(
      locale === "zh" ? "限制" : "Limitations",
      "limitations-title",
      entry.meta.limitations,
    )}
    <ProductDemoState
      locale={locale}
      demoUrl={entry.meta.demoUrl}
      contentId={entry.meta.id}
    />
  </>
);
```

Update the Product detail route to use `ProductDetail`. Once Article, Research, and Product detail routes all use domain presenters, delete `ContentDetail.tsx`. Retain `JsonLd.tsx`; move the JSON-LD security assertion from `tests/component/content-detail.test.tsx` into a renamed `tests/component/json-ld.test.tsx`, then delete the old generic-detail assertions.

- [ ] **Step 5: Add Product boundary browser coverage**

```ts
// additions to tests/e2e/content.spec.ts
test("Product remains complete without an online Demo", async ({ page }) => {
  await page.goto("/en/products/bilingual-content-platform");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Bilingual Content Platform Reference",
    }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Demo unavailable" }))
    .toBeVisible();
  await expect(page.getByRole("heading", { name: "Capabilities" }))
    .toBeVisible();
  await expect(page.getByRole("heading", { name: "Limitations" }))
    .toBeVisible();
  await expect(page.getByRole("link", { name: "Open product demo" }))
    .toHaveCount(0);
});
```

- [ ] **Step 6: Verify Products and commit**

Run:

```bash
pnpm test -- tests/component/products-experience.test.tsx tests/component/json-ld.test.tsx
pnpm test:e2e -- tests/e2e/content.spec.ts
pnpm typecheck
pnpm content:check
pnpm build
```

Expected: all commands exit 0; the checked-in Product renders Unavailable without an anchor and retains every static section.

```bash
git add app/'[locale]'/products components/content features/products tests/component tests/e2e/content.spec.ts tests/fixtures/content-fixture.ts
git commit -m "feat: complete products experience"
```

---

### Task 8: Platform SEO, Sitemap, and Approved Analytics Events

**Files:**

- Create: `lib/site-seo.ts`
- Create: `components/analytics/TrackedLink.tsx`
- Create: `tests/unit/site-seo.test.ts`
- Create: `tests/component/analytics.test.tsx`
- Modify: `lib/content/seo.ts`
- Modify: `app/(landing)/page.tsx`
- Modify: `app/[locale]/page.tsx`
- Modify: `app/[locale]/engineering/page.tsx`
- Modify: `app/[locale]/research/page.tsx`
- Modify: `app/[locale]/products/page.tsx`
- Modify: `components/landing/LandingPage.tsx`
- Modify: `components/home/LocaleHome.tsx`
- Modify: `components/content/FilterBar.tsx`
- Modify: `features/products/components/ProductDemoState.tsx`
- Modify: `app/sitemap.ts`
- Modify: `tests/unit/content-seo.test.ts`
- Modify: `tests/e2e/content.spec.ts`

**Interfaces:**

- Produces: `buildLandingMetadata(siteUrl)`, `buildLocalizedPageMetadata(input, siteUrl)`, and `buildPlatformSitemapEntries(siteUrl)`.
- Produces: `PlatformEventName`, `PlatformEventProperties`, and `<TrackedLink eventName eventProperties />`.
- Consumes: `getSiteUrl()`, existing `buildContentMetadata()`, `buildSitemapEntries()`, and Vercel `track()`.

- [ ] **Step 1: Write failing static-page SEO tests**

```ts
// tests/unit/site-seo.test.ts
import { describe, expect, it } from "vitest";
import {
  buildLandingMetadata,
  buildLocalizedPageMetadata,
  buildPlatformSitemapEntries,
} from "@/lib/site-seo";

const siteUrl = new URL("https://polaris.example/");

describe("platform SEO", () => {
  it("gives Landing a canonical and locale entry alternates", () => {
    const metadata = buildLandingMetadata(siteUrl);
    expect(metadata.alternates).toEqual({
      canonical: "https://polaris.example/",
      languages: {
        "zh-CN": "https://polaris.example/zh",
        en: "https://polaris.example/en",
        "x-default": "https://polaris.example/",
      },
    });
  });

  it("canonicalizes a localized listing without filter parameters", () => {
    const metadata = buildLocalizedPageMetadata(
      {
        locale: "en",
        path: "/en/research",
        alternatePath: "/zh/research",
        title: "Research | Polaris",
        description: "Research questions, experiments, and evidence.",
      },
      siteUrl,
    );
    expect(metadata.alternates?.canonical).toBe(
      "https://polaris.example/en/research",
    );
    expect(metadata.alternates?.languages).toEqual({
      "zh-CN": "https://polaris.example/zh/research",
      en: "https://polaris.example/en/research",
      "x-default": "https://polaris.example/zh/research",
    });
  });

  it("adds Landing, Home, and all six localized listing routes", () => {
    const entries = buildPlatformSitemapEntries(siteUrl);
    expect(entries.map((entry) => entry.url)).toEqual([
      "https://polaris.example/",
      "https://polaris.example/zh",
      "https://polaris.example/en",
      "https://polaris.example/zh/engineering",
      "https://polaris.example/en/engineering",
      "https://polaris.example/zh/research",
      "https://polaris.example/en/research",
      "https://polaris.example/zh/products",
      "https://polaris.example/en/products",
    ]);
  });
});
```

- [ ] **Step 2: Run the SEO test and verify the missing-module failure**

Run: `pnpm test -- tests/unit/site-seo.test.ts`

Expected: FAIL because `lib/site-seo.ts` does not exist.

- [ ] **Step 3: Implement deterministic platform metadata and sitemap entries**

```ts
// lib/site-seo.ts
import type { Metadata, MetadataRoute } from "next";
import type { SiteLocale } from "@/lib/i18n";

const absolute = (siteUrl: URL, path: string) => new URL(path, siteUrl).href;

export function buildLandingMetadata(siteUrl: URL): Metadata {
  const url = absolute(siteUrl, "/");
  return {
    title: "Polaris｜工程、研究与产品",
    description: "Polaris 的个人技术平台，连接工程实践、研究证据与产品构建。",
    alternates: {
      canonical: url,
      languages: {
        "zh-CN": absolute(siteUrl, "/zh"),
        en: absolute(siteUrl, "/en"),
        "x-default": url,
      },
    },
    openGraph: {
      type: "website",
      title: "Polaris｜工程、研究与产品",
      description: "连接工程实践、研究证据与产品构建。",
      url,
      locale: "zh_CN",
    },
    twitter: {
      card: "summary",
      title: "Polaris｜工程、研究与产品",
      description: "连接工程实践、研究证据与产品构建。",
    },
  };
}

export function buildLocalizedPageMetadata(
  input: {
    locale: SiteLocale;
    path: string;
    alternatePath: string;
    title: string;
    description: string;
  },
  siteUrl: URL,
): Metadata {
  const canonical = absolute(siteUrl, input.path);
  const zhPath = input.locale === "zh" ? input.path : input.alternatePath;
  const enPath = input.locale === "en" ? input.path : input.alternatePath;
  return {
    title: input.title,
    description: input.description,
    alternates: {
      canonical,
      languages: {
        "zh-CN": absolute(siteUrl, zhPath),
        en: absolute(siteUrl, enPath),
        "x-default": absolute(siteUrl, zhPath),
      },
    },
    openGraph: {
      type: "website",
      title: input.title,
      description: input.description,
      url: canonical,
      locale: input.locale === "zh" ? "zh_CN" : "en",
    },
    twitter: {
      card: "summary",
      title: input.title,
      description: input.description,
    },
  };
}

export function buildPlatformSitemapEntries(
  siteUrl: URL,
): MetadataRoute.Sitemap {
  const pairs = [
    ["/zh", "/en", 0.9],
    ["/zh/engineering", "/en/engineering", 0.8],
    ["/zh/research", "/en/research", 0.8],
    ["/zh/products", "/en/products", 0.8],
  ] as const;
  return [
    {
      url: absolute(siteUrl, "/"),
      lastModified: "2026-07-25",
      changeFrequency: "monthly",
      priority: 1,
      alternates: {
        languages: {
          "zh-CN": absolute(siteUrl, "/zh"),
          en: absolute(siteUrl, "/en"),
          "x-default": absolute(siteUrl, "/"),
        },
      },
    },
    ...pairs.flatMap(([zhPath, enPath, priority]) => {
      const languages = {
        "zh-CN": absolute(siteUrl, zhPath),
        en: absolute(siteUrl, enPath),
        "x-default": absolute(siteUrl, zhPath),
      };
      return [zhPath, enPath].map((path) => ({
        url: absolute(siteUrl, path),
        lastModified: "2026-07-25",
        changeFrequency: "weekly" as const,
        priority,
        alternates: { languages },
      }));
    }),
  ];
}
```

Every route exports metadata through these builders. The `languages` maps are the canonical source for `hreflang` output. Listing metadata MUST ignore `searchParams`, making its canonical the base list. `app/sitemap.ts` returns `buildPlatformSitemapEntries(siteUrl)` followed by `buildSitemapEntries(repository, siteUrl)`. Extend the sitemap E2E assertion to require exactly one entry for every static platform path and no `/design-system`.

Add `twitter.card = "summary"` plus the localized title and description to `buildContentMetadata()` in `lib/content/seo.ts`. Extend `tests/unit/content-seo.test.ts` to assert that Open Graph and Twitter metadata use the same localized source without author-supplied URLs.

- [ ] **Step 4: Write failing Analytics event tests**

```tsx
// tests/component/analytics.test.tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { track } from "@vercel/analytics";

vi.mock("@vercel/analytics", () => ({ track: vi.fn() }));

describe("TrackedLink", () => {
  it("sends only the approved stable event and properties", () => {
    render(
      <TrackedLink
        href="/en/research"
        eventName="home_track_entry"
        eventProperties={{ locale: "en", domain: "research" }}
      >
        Explore Research
      </TrackedLink>,
    );
    fireEvent.click(screen.getByRole("link", { name: "Explore Research" }));
    expect(track).toHaveBeenCalledWith("home_track_entry", {
      locale: "en",
      domain: "research",
    });
  });

  it("keeps navigation usable when Analytics throws", () => {
    vi.mocked(track).mockImplementationOnce(() => {
      throw new Error("analytics unavailable");
    });
    render(
      <TrackedLink
        href="/zh"
        eventName="landing_locale_entry"
        eventProperties={{ locale: "zh" }}
      >
        进入中文站
      </TrackedLink>,
    );
    expect(() => {
      fireEvent.click(screen.getByRole("link", { name: "进入中文站" }));
    }).not.toThrow();
    expect(screen.getByRole("link", { name: "进入中文站" })).toHaveAttribute(
      "href",
      "/zh",
    );
  });
});
```

- [ ] **Step 5: Implement the narrow tracked-link boundary**

```tsx
// components/analytics/TrackedLink.tsx
"use client";

import type { ComponentPropsWithoutRef } from "react";
import { track } from "@vercel/analytics";

export type PlatformEventName =
  | "landing_locale_entry"
  | "home_track_entry"
  | "listing_filter"
  | "product_demo";

export type PlatformEventProperties = {
  locale: "zh" | "en";
  domain?: "engineering" | "research" | "products";
  filterId?: string;
  contentId?: string;
};

type TrackedLinkProps = Omit<
  ComponentPropsWithoutRef<"a">,
  "onClick"
> & {
  href: string;
  eventName: PlatformEventName;
  eventProperties: PlatformEventProperties;
};

export function TrackedLink({
  eventName,
  eventProperties,
  ...props
}: TrackedLinkProps) {
  return (
    <a
      {...props}
      onClick={() => {
        try {
          track(eventName, eventProperties);
        } catch {
          // Analytics is an optional observation boundary.
        }
      }}
    />
  );
}
```

Use `TrackedLink` only for:

- Landing `/zh` and `/en` entries with `landing_locale_entry`.
- Home track entries with `home_track_entry`.
- Tag/stage filter links with `listing_filter` and the governed tag or stage ID in `filterId`.
- Valid Product `demoUrl` with `product_demo` and stable Product `contentId`.

Do not track language switching, general Header/Footer navigation, error recovery, MDX links, or unavailable Demo states. Refactor `ProductDemoState` to accept `contentId` so a real Demo CTA can pass it without reading free text.

- [ ] **Step 6: Verify SEO, Analytics, and sitemap**

Run:

```bash
pnpm test -- tests/unit/site-seo.test.ts tests/unit/content-seo.test.ts tests/component/analytics.test.tsx
pnpm test:e2e -- tests/e2e/content.spec.ts
pnpm typecheck
pnpm build
```

Expected: all commands exit 0; filtered pages retain base-list canonical metadata; sitemap contains 9 platform routes plus public detail alternates; approved clicks call `track` with stable properties.

- [ ] **Step 7: Commit platform discovery metadata and events**

```bash
git add app components/analytics components/content/FilterBar.tsx components/home components/landing features/products/components/ProductDemoState.tsx lib/site-seo.ts lib/content/seo.ts tests/unit tests/component/analytics.test.tsx tests/e2e/content.spec.ts
git commit -m "feat: add platform seo and analytics"
```

---

### Task 9: Localized Route States, End-to-End Journeys, Accessibility, and Responsive Hardening

**Files:**

- Create: `components/states/LocaleError.tsx`
- Create: `components/states/LocaleRouteState.tsx`
- Create: `app/[locale]/error.tsx`
- Create: `app/[locale]/loading.tsx`
- Create: `app/[locale]/not-found.tsx`
- Create: `tests/component/locale-route-states.test.tsx`
- Create: `tests/e2e/platform-journeys.spec.ts`
- Modify: `app/globals.css`
- Modify: `tests/unit/layout.test.tsx`
- Modify: `tests/e2e/responsive.spec.ts`
- Modify: `tests/e2e/preferences.spec.ts`
- Modify: `tests/e2e/shell.spec.ts`
- Modify: `tests/e2e/content.spec.ts`

**Interfaces:**

- Consumes: `siteCopy`, `parseSiteLocale`, `StatusPanel`, locale Home routes, and all completed platform routes.
- Produces: localized Loading, Error, Not Found, Empty, No results, and Unavailable recovery behavior.
- Produces: complete bilingual three-interaction browser journeys and the final overflow/accessibility matrix.

- [ ] **Step 1: Write failing localized route-state tests**

```tsx
// tests/component/locale-route-states.test.tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LocaleError from "@/components/states/LocaleError";
import { LocaleNotFound } from "@/components/states/LocaleRouteState";

const useParams = vi.fn();
vi.mock("next/navigation", () => ({ useParams: () => useParams() }));

describe("locale route states", () => {
  beforeEach(() => useParams.mockReturnValue({ locale: "en" }));

  it("keeps Not Found recovery in the current locale", () => {
    render(<LocaleNotFound />);
    expect(screen.getByRole("heading", { name: "This page was not found" }))
      .toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Return to English Home" }))
      .toHaveAttribute("href", "/en");
  });

  it("retries a localized error without exposing the exception", () => {
    const reset = vi.fn();
    render(<LocaleError error={new Error("secret stack")} reset={reset} />);
    expect(screen.queryByText("secret stack")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(reset).toHaveBeenCalledOnce();
  });
});
```

- [ ] **Step 2: Run the state test and verify missing-component failures**

Run: `pnpm test -- tests/component/locale-route-states.test.tsx`

Expected: FAIL because the localized route-state components do not exist.

- [ ] **Step 3: Implement locale-preserving route states**

```tsx
// components/states/LocaleRouteState.tsx
"use client";

import { useParams } from "next/navigation";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { StatusPanel } from "@/components/ui/StatusPanel";
import { parseSiteLocale, siteCopy } from "@/lib/i18n";

function currentLocale(value: string | string[] | undefined) {
  return parseSiteLocale(typeof value === "string" ? value : "") ?? "zh";
}

export function LocaleNotFound() {
  const locale = currentLocale(useParams<{ locale?: string }>().locale);
  const copy = siteCopy[locale].states.notFound;
  return (
    <Container className="grid min-h-[60vh] place-items-center py-[var(--space-section)]">
      <StatusPanel
        kind="not-found"
        eyebrow="404 / Not Found"
        title={copy.title}
        description={copy.description}
        actions={<ButtonLink href={`/${locale}`}>{copy.action}</ButtonLink>}
      />
    </Container>
  );
}

export function LocaleLoading() {
  const locale = currentLocale(useParams<{ locale?: string }>().locale);
  const copy = siteCopy[locale].states.loading;
  return (
    <Container className="grid min-h-[60vh] place-items-center py-[var(--space-section)]">
      <StatusPanel
        kind="loading"
        eyebrow="Loading"
        title={copy.title}
        description={copy.description}
      />
    </Container>
  );
}
```

`LocaleError` follows the same locale resolution, omits `error.message`, calls `reset`, and links to `/${locale}`. Route special files only re-export these components.

- [ ] **Step 4: Write the complete three-interaction journey test**

```ts
// tests/e2e/platform-journeys.spec.ts
import { expect, test } from "@playwright/test";

const journeys = [
  {
    locale: "zh",
    entry: "进入中文站",
    home: "让判断形成系统。",
    tracks: [
      ["探索工程", "工程", "构建可校验的内容关系图"],
      ["探索研究", "研究", "检索质量评估方法"],
      ["探索产品", "产品", "双语内容平台参考实现"],
    ],
  },
  {
    locale: "en",
    entry: "Enter English Site",
    home: "Turn judgment into systems.",
    tracks: [
      ["Explore Engineering", "Engineering", "Building a Validated Content Graph"],
      ["Explore Research", "Research", "Evaluating Retrieval Quality"],
      ["Explore Products", "Products", "Bilingual Content Platform Reference"],
    ],
  },
] as const;

for (const journey of journeys) {
  for (const [trackAction, listingTitle, detailTitle] of journey.tracks) {
    test(`${journey.locale} Landing to ${listingTitle} detail uses three interactions`, async ({
      page,
    }) => {
      await page.goto("/");
      await page.getByRole("link", { name: journey.entry }).click();
      await expect(
        page.getByRole("heading", { level: 1, name: journey.home }),
      ).toBeVisible();
      await page.getByRole("link", { name: trackAction }).click();
      await expect(
        page.getByRole("heading", { level: 1, name: listingTitle }),
      ).toBeVisible();
      await page.getByRole("link", { name: detailTitle }).click();
      await expect(
        page.getByRole("heading", { level: 1, name: detailTitle }),
      ).toBeVisible();
    });
  }
}

test("language switch preserves a detail path", async ({ page }) => {
  await page.goto("/zh/research/retrieval-quality-evaluation");
  await page.getByRole("link", { name: "Switch to English" }).click();
  await expect(page).toHaveURL(
    "/en/research/retrieval-quality-evaluation",
  );
  await expect(
    page.getByRole("heading", { name: "Evaluating Retrieval Quality" }),
  ).toBeVisible();
});
```

- [ ] **Step 5: Harden CSS and expand responsive/accessibility coverage**

Add these non-negotiable overflow rules:

```css
.content-prose :where(h1, h2, h3, h4, a, code),
.content-card :where(h2, p) {
  overflow-wrap: anywhere;
}

.content-prose table {
  display: block;
  max-width: 100%;
  overflow-x: auto;
}

.filter-chip[aria-current="true"],
.status-pill[data-tone="accent"] {
  border-color: var(--accent);
  background: color-mix(in srgb, var(--accent) 12%, var(--surface));
}
```

Update `tests/e2e/responsive.spec.ts` to cover `/`, both Home pages, all six listings, all six public details, and `/design-system` at 320, 390, 768, and 1440 widths. Update `tests/e2e/preferences.spec.ts` so Landing reduced-motion checks the `进入中文站` action and locale-shell menu checks run on `/zh`. Update shell keyboard tests for localized names and verify the LanguageSwitcher is reachable. Run axe against Landing, both Home pages, the three English listings, and the three English details.

- [ ] **Step 6: Run the platform browser and accessibility matrix**

Run:

```bash
pnpm test -- tests/component/locale-route-states.test.tsx tests/unit/layout.test.tsx
pnpm test:e2e -- tests/e2e/platform-journeys.spec.ts tests/e2e/responsive.spec.ts tests/e2e/preferences.spec.ts tests/e2e/shell.spec.ts tests/e2e/content.spec.ts
```

Expected: all tests PASS; all viewport measurements satisfy `scrollWidth <= clientWidth`; axe reports no serious or critical violations; reduced-motion computed translation and animation are disabled.

- [ ] **Step 7: Verify production rendering and commit**

Run:

```bash
pnpm lint
pnpm format:check
pnpm typecheck
pnpm build
```

Expected: every command exits 0; build output contains Landing, two Home pages, six listings, six public details, global 404 handling, and sitemap.

```bash
git add app components/states app/globals.css tests/component/locale-route-states.test.tsx tests/unit/layout.test.tsx tests/e2e
git commit -m "test: validate platform journeys and accessibility"
```

---

### Task 10: Production Evidence, Full Gate, Roadmap Closure, and Clean Handoff

**Files:**

- Create: `scripts/capture-phase-4-evidence.mjs`
- Create: `docs/visual-evidence/phase-4/landing-desktop.png`
- Create: `docs/visual-evidence/phase-4/landing-mobile.png`
- Create: `docs/visual-evidence/phase-4/home-zh-desktop.png`
- Create: `docs/visual-evidence/phase-4/home-en-mobile.png`
- Create: `docs/visual-evidence/phase-4/engineering-desktop.png`
- Create: `docs/visual-evidence/phase-4/research-desktop.png`
- Create: `docs/visual-evidence/phase-4/products-desktop.png`
- Create: `docs/visual-evidence/phase-4/detail-mobile.png`
- Create: `docs/performance/phase-4-baseline.json`
- Modify: `package.json`
- Modify: `docs/README.md`
- Modify: `docs/README.en.md`
- Modify: `docs/roadmap/implementation-roadmap.md`
- Modify: `docs/roadmap/implementation-roadmap.en.md`

**Interfaces:**

- Consumes: the production build and all approved Phase 4 public routes.
- Produces: `pnpm evidence:phase4`, reviewed visual evidence, local performance estimates, synchronized completion status, a clean worktree, and no surviving evidence server.

- [ ] **Step 1: Add the evidence script and package command**

Copy the proven lifecycle from `scripts/capture-phase-2-evidence.mjs`: reserve an ephemeral port, spawn `pnpm start`, poll until ready, fail if the server exits, launch Playwright Chromium, capture evidence, close the browser, send `SIGTERM`, wait up to five seconds, use `SIGKILL` only as a bounded fallback, and verify server closure.

Use this exact route matrix:

```js
const approvedRoutes = {
  "/": "把复杂想法，做成可用系统。",
  "/zh": "让判断形成系统。",
  "/en": "Turn judgment into systems.",
  "/zh/engineering": "工程",
  "/zh/research": "研究",
  "/zh/products": "产品",
  "/en/products/bilingual-content-platform":
    "Bilingual Content Platform Reference",
};
```

Capture these files at the specified viewport:

```js
const captures = [
  ["/", "landing-desktop.png", { width: 1440, height: 1000 }],
  ["/", "landing-mobile.png", { width: 390, height: 844 }],
  ["/zh", "home-zh-desktop.png", { width: 1440, height: 1000 }],
  ["/en", "home-en-mobile.png", { width: 390, height: 844 }],
  ["/zh/engineering", "engineering-desktop.png", { width: 1440, height: 1000 }],
  ["/zh/research", "research-desktop.png", { width: 1440, height: 1000 }],
  ["/zh/products", "products-desktop.png", { width: 1440, height: 1000 }],
  [
    "/en/products/bilingual-content-platform",
    "detail-mobile.png",
    { width: 390, height: 844 },
  ],
];
```

Install `PerformanceObserver` before navigation and record buffered LCP, CLS, and long-task-based TBT estimates for `/` and `/en/products/bilingual-content-platform`. Write both route records, runtime, browser version, ephemeral URL, viewport, capture timestamp, and the note `"Local production Chrome estimates; record only, not a score gate."` to `docs/performance/phase-4-baseline.json`.

Add `"evidence:phase4": "node scripts/capture-phase-4-evidence.mjs"` to `package.json`.

- [ ] **Step 2: Build and generate production evidence**

Run:

```bash
pnpm build
pnpm evidence:phase4
```

Expected: build exits 0; eight PNG files and one JSON baseline are written; the script reports no lifecycle error and leaves no production server listening on its ephemeral port.

- [ ] **Step 3: Inspect every screenshot and the performance record**

Open all eight PNG files and verify:

- No clipped headings, controls, cards, code, tags, or timelines.
- Landing is clearly a foyer and not a duplicated Home.
- Chinese and English Home pages are complete and visually related.
- Sparse single-entry listings look intentional and do not contain empty placeholders.
- Product detail shows complete static content and explicit Unavailable status.
- Mobile focus targets and Header spacing remain usable.
- Warm Light First and the 70/30 professional/lively balance are consistent.

Inspect `docs/performance/phase-4-baseline.json`. Confirm both routes have finite non-negative `lcpMilliseconds`, `cls`, and `tbtMilliseconds` values and no obvious regression caused by accidental client rendering. If a screenshot or metric reveals a defect, return to the owning task, write a failing regression test, fix it, rerun its focused gate, and recapture all evidence.

- [ ] **Step 4: Run the complete local gate**

Run:

```bash
node --version
pnpm --version
pnpm check
```

Expected:

- Node prints `v24.18.0` or a compatible `v24.x` satisfying `>=24.18.0 <25`.
- pnpm prints `11.17.0` or a compatible `11.x` satisfying `>=11.17.0 <12`.
- Content validation, ESLint, Prettier check, TypeScript, all Vitest tests, all Playwright tests, production build, and production audit exit 0.
- Build output excludes `draft-validation-notes` from public paths, sitemap, and metadata.

- [ ] **Step 5: Update bilingual completion documentation**

In both Roadmaps, change only Phase 4 status from `Not started` to `Complete`. In both `docs/README` files, change only the Phase 4 current-state line to complete. Keep Chinese normative wording and full English semantic equivalence. Do not mark Phase 5 started.

- [ ] **Step 6: Validate documentation and final repository state**

Run:

```bash
pnpm exec prettier --check docs/README.md docs/README.en.md docs/roadmap/implementation-roadmap.md docs/roadmap/implementation-roadmap.en.md docs/superpowers/specs/2026-07-25-platform-experiences-design.md docs/superpowers/specs/2026-07-25-platform-experiences-design.en.md docs/superpowers/plans/2026-07-25-platform-experiences.md
git diff --check
git status --short
```

Expected: Prettier passes; `git diff --check` is silent; status lists only Phase 4 evidence, package script, and the four bilingual status documents intended for the final commit.

- [ ] **Step 7: Commit Phase 4 closure**

```bash
git add package.json scripts/capture-phase-4-evidence.mjs docs/visual-evidence/phase-4 docs/performance/phase-4-baseline.json docs/README.md docs/README.en.md docs/roadmap/implementation-roadmap.md docs/roadmap/implementation-roadmap.en.md
git commit -m "docs: complete phase 4 platform experiences"
```

- [ ] **Step 8: Perform the final post-commit gate**

Run:

```bash
git status --short --branch
git log -1 --oneline
pgrep -fl "next (dev|start)" || true
```

Expected: branch is `main`; status is clean; the latest commit is the Phase 4 closure commit; no Phase 4 development or evidence server remains.

---

## Execution Checkpoints

After Tasks 1, 4, 7, and 9, stop for a fresh review checkpoint before continuing:

1. **Locale foundation checkpoint:** verify multiple root layouts, exact document languages, shell keyboard behavior, and global 404.
2. **Discovery checkpoint:** verify unknown-query handling, intersection semantics, stable URL order, draft isolation, and related ranking.
3. **Domain-completion checkpoint:** verify all three domain presenters preserve real structured data and Product Demo boundaries.
4. **Acceptance checkpoint:** verify bilingual three-interaction journeys, state distinctions, responsive overflow, axe, reduced motion, SEO, Analytics properties, and client boundaries.

At every checkpoint, run `git status --short` first. Preserve unrelated maintainer changes and review only commits produced by the plan.
