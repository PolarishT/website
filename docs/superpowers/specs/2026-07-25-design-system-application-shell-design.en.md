# Phase 2 Design System and Application Shell Design

> **Normative language: Chinese.** If the Chinese and English documents diverge, the Chinese document governs.
>
> [中文主规范](./2026-07-25-design-system-application-shell-design.md)

**Status:** Accepted

**Date:** 2026-07-25

## 1. Context and Confirmed Baseline

Phase 1 completed the runtime, quality commands, tests, dependency audit, and CI baseline. Phase 2 establishes the first reusable visual system, the application shell, a concise but real home page, and a design-system page where maintainers can inspect component states.

This design implements:

- The Phase 2 scope in the [Implementation Roadmap](../../roadmap/implementation-roadmap.en.md).
- [ADR-008: Design Token First](../../adr/008-design-token-first.en.md).
- [ADR-009: Responsive and Accessible by Default](../../adr/009-responsive-and-accessible-by-default.en.md).
- [ADR-010: Layout System](../../adr/010-layout-system.en.md).
- The quality, testing, and accessibility requirements in the [Engineering Handbook](../../engineering/handbook.en.md).

The current application remains a starter-style page, but already uses Next.js 16, React 19, TypeScript, Tailwind CSS 4, Node.js `24.18.0`, and pnpm `11.17.0`. Phase 2 does not inherit the starter visual language.

## 2. Goals

Phase 2 MUST deliver:

1. A light and dark visual system whose semantic CSS tokens are the sole source of raw values.
2. A small, stable set of project-owned UI primitives and an application shell, without a component library.
3. A real home page with Chinese as the primary language and English as supporting text.
4. A maintainer-facing `/design-system` page covering tokens, components, interactions, and state examples.
5. Verifiable baselines for responsive behavior, keyboard use, focus, reduced motion, and contrast.
6. A low-JavaScript architecture that uses Client Components only for genuine interaction state.
7. Component, E2E, axe, screenshot, and performance baselines that extend the Phase 1 quality chain.

## 3. Explicit Non-Goals

Phase 2 MUST NOT:

- Establish production detail routes or an MDX pipeline for Engineering, Research, or Products.
- Implement search, filtering, a CMS, user accounts, or remote data fetching.
- Integrate APIs for the RAG enterprise knowledge assistant or Sales Agent.
- Create a complete i18n framework, a language switcher, or duplicated Chinese and English pages.
- Create a manual theme switcher or persistent theme state.
- Add a UI, animation, icon, or client-state library.
- Use heavy animation, glow gradients, glassmorphism, or large blurred shadows.
- Introduce a pixel-level visual regression service or an unjustified Lighthouse score gate.

## 4. Visual Direction

The visual direction is **Product Atelier**, balanced at **70% professional and 30% lively**. The interface should feel like a studio focused on making technical products: structurally clear, typographically deliberate, and warm in detail, without decoration overpowering information.

The core language is:

- A warm paper-like canvas, deep ink text, and terracotta accents.
- Thin borders, 14–16px card radii, and 2–3px solid offset shadows.
- Display type limited to major headings and selected emphasis; body copy remains highly readable.
- A capsule header as the primary brand element, with full-pill controls only where appropriate.
- Hierarchy built through space, proportion, rules, and weight rather than continuous motion.

## 5. Color and Semantic Tokens

`app/globals.css` is the sole source of raw tokens, theme mappings, global focus rules, and reduced-motion rules. Components consume semantic tokens only; repeated raw color values for the same purpose MUST NOT be scattered through JSX.

### 5.1 Light Theme

| Token | Value | Purpose |
| --- | --- | --- |
| `canvas` | `#f7f2ed` | Page background |
| `surface` | `#fffaf5` | Cards and elevated surfaces |
| `text` | `#282126` | Primary text |
| `muted` | `#6d6267` | Secondary text |
| `border` | `#cfc2b8` | Dividers and outlines |
| `accent` | `#d34d31` | Non-text brand accent |
| `accent-text` | `#a93620` | Accessible accent text |
| `focus` | `#96311e` | Focus ring |

Contrast ratios on the light background are `14.13:1` for primary text, `5.25:1` for secondary text, `5.83:1` for accent text, and `6.85:1` for the focus color.

### 5.2 Dark Companion Theme

The dark theme activates automatically through `prefers-color-scheme: dark`; there is no manual toggle.

| Token | Value |
| --- | --- |
| `canvas` | `#181517` |
| `surface` | `#242022` |
| `text` | `#f5ede7` |
| `muted` | `#c8bcb5` |
| `border` | `#53494d` |
| `accent` / `accent-text` | `#ff8a70` |
| `focus` | `#ff9a82` |

Contrast ratios on the dark background are `15.67:1` for primary text, `9.77:1` for secondary text, `7.87:1` for accent text, and `8.80:1` for the focus color.

Tailwind CSS 4 exposes semantic names only, such as canvas, surface, foreground, muted, border, accent, and focus. Components MUST NOT depend on theme-specific names.

## 6. Typography, Space, Shape, and Motion

Typography responsibilities:

- Display: Newsreader with system Songti fallbacks for Chinese; only for primary headings and key display text.
- Body: Geist Sans with system Chinese sans-serif fallbacks; for body copy, navigation, and controls.
- Mono: Geist Mono; for identifiers, status, and technical labels.

Newsreader loads only the Latin variable subset. Chinese uses system fonts to avoid a large CJK web-font download. Display sizes use `clamp()` for fluid scaling, and body copy stays near `68–72ch`.

Spacing uses a 4px base and semantic values such as page-inline, section, cluster, and control. The content container is approximately 1280px wide. Cards use 14–16px radii; pill controls use a full radius. Shadows are 2–3px solid offsets without a large blur.

Motion tokens are:

- `motion-fast: 160ms` for color, border, and lightweight state feedback.
- `motion-layout: 240ms` for small layout feedback such as the menu.

Interactions permit restrained feedback only. Under `prefers-reduced-motion: reduce`, displacement and nonessential transitions are removed. Motion is never the sole way to understand state.

## 7. Component Architecture and File Boundaries

Implementation follows the one-way dependency chain “tokens → UI primitives → application shell and pages”:

```text
app/globals.css
  └─ components/ui/*
       ├─ components/shell/*
       └─ app/*
```

File responsibilities:

- `app/globals.css`: raw tokens, light and dark themes, base elements, focus, and reduced motion.
- `lib/site-navigation.ts`: shared navigation data for Header, MobileMenu, and Footer.
- `components/ui/Container.tsx`: consistent maximum width and horizontal page padding.
- `components/ui/ButtonLink.tsx`: primary, secondary, and quiet styles with link semantics.
- `components/ui/Surface.tsx`: border, radius, background, and optional offset shadow.
- `components/ui/StatusPanel.tsx`: shared structure for Loading, Empty, Error, and Not Found.
- `components/shell/SiteHeader.tsx`: brand and desktop navigation.
- `components/shell/MobileMenu.tsx`: the only shell Client Component with menu state.
- `components/shell/SiteFooter.tsx`: concise site information and shared navigation.
- `components/shell/SkipLink.tsx`: direct keyboard access to main content.

Server Components are the default. Only `MobileMenu`, which needs browser state, and the Next.js-required `app/error.tsx` use `"use client"`. Phase 2 does not create deeply nested abstraction directories or prematurely abstract one-off layout.

## 8. Application Shell and Navigation Behavior

`RootLayout` has this stable structure:

```text
SkipLink
SiteHeader
main#main-content
SiteFooter
```

The top uses a sticky capsule Header. Desktop shows full navigation; mobile shows the brand and a menu button. Phase 2 navigation links only to existing home-page anchors:

- `/#engineering`
- `/#research`
- `/#products`
- `/#about`

Unimplemented routes and links to empty detail pages are prohibited. The sticky Header must be paired with anchor scroll offset.

MobileMenu is non-modal and does not lock document scrolling. The button exposes an accurate accessible name and `aria-expanded`. A second click, Escape, or selecting a navigation item closes the menu. After Escape closes it, focus returns to the trigger button. DOM, visual, and keyboard order MUST match.

## 9. Home-Page Content and Information Hierarchy

The home page is a concise but real platform entry point. Chinese carries the primary information, while English appears only as short labels or supporting headings; there is no language switch.

### 9.1 Hero

- Chinese title: `把复杂想法，做成可用系统。`
- English supporting line: `Ideas into working form.`
- An introduction explains that the platform spans engineering, research, and products.
- Primary action: `浏览方向`, linked to a page-content anchor.
- Secondary action: `查看 GitHub`, linked to `https://github.com/PolarishT`.

### 9.2 Three Domains

- 工程 / Engineering: architecture, reliability, development tools, and reusable practices.
- 研究 / Research: questions, experiments, evidence, and interim findings about intelligent systems.
- 产品 / Products: turning research and engineering judgment into usable, evolvable software.

Each card is marked `基础建设中 / Foundation`. Article counts, project progress, and published content MUST NOT be invented.

### 9.3 Currently Building

Show `RAG 企业知识助手` and `Sales Agent`. This phase describes only their names, positioning, and independent product boundaries. It does not show invented APIs, screenshots, customers, metrics, or detail links.

### 9.4 About

Polaris is described as an evolving personal technology platform rather than a traditional blog. It provides a GitHub link and MUST NOT infer the maintainer's location, employer, history, or any other unconfirmed information.

## 10. Design-System and Status Pages

`/design-system` is a maintainer inspection page and sets `noindex`. It MUST show:

- Light and dark token samples.
- Display, Body, and Mono type hierarchy.
- Spacing, radii, borders, offset shadows, and motion tokens.
- ButtonLink variants and hover, focus, and disabled expression.
- Surface and Header examples.
- Loading, Empty, Error, and Not Found state examples.

Route states:

- `app/loading.tsx`: static, with accessible text and no invented percentage.
- `app/error.tsx`: hides stacks and raw exceptions, and offers retry and home actions.
- `app/not-found.tsx`: clearly states that the page does not exist and provides a return path.
- Empty: a reusable `StatusPanel` display state, without an unowned empty route.

States reuse the visual language while preserving distinct semantics, headings, and actionable controls.

## 11. Responsive Behavior and Accessibility

Reference viewport ranges:

- Mobile: below 640px.
- Tablet: 640–1023px.
- Desktop: 1024–1439px.
- Large: 1440px and above.

Core rules:

- There is no page-level horizontal overflow from 320px through large screens.
- Domain cards use one column on mobile, two on tablet, and three on desktop.
- Touch targets are at least `44 × 44px`.
- Focus is clear, persistently visible, and not obscured by the sticky Header.
- SkipLink becomes visible on keyboard focus and targets `main#main-content`.
- Heading hierarchy, landmarks, link names, and status text are semantically accurate.
- Color is not the only means of communicating state.
- Content reflow does not change reading or keyboard order.

## 12. Interaction, Error, and Data Flow

Phase 2 has no API, database, or remote content data flow. A single read-only navigation module provides identical entries to Header, MobileMenu, and Footer to prevent label and target drift.

The only regular client state is MobileMenu's `open: boolean`. Theme selection is entirely controlled by a CSS media query and does not read localStorage, so it introduces no theme initialization flash or hydration branch.

The Error page presents only safe, actionable information. Retry calls the Next.js `reset` function, while the home action uses ordinary navigation. Loading does not use continuous spinning or animation that exaggerates waiting. Not Found and Empty share layout capability but not error semantics.

## 13. Test, Visual, and Performance Verification

### 13.1 Vitest and React Testing Library

Tests observe public behavior:

- Header, MobileMenu, and Footer use consistent navigation names and targets.
- MobileMenu supports `aria-expanded`, second-click close, Escape close, and focus return.
- ButtonLink preserves link semantics and its variants.
- StatusPanel provides the correct heading, description, and action semantics for Loading, Empty, Error, and Not Found.
- The home page contains the approved Chinese title, English supporting line, and three domains.

Tailwind classes and internal component structure are not primary assertions.

### 13.2 Playwright and axe

At 390px, 768px, and 1440px, verify that:

- The home page and `/design-system` have no horizontal overflow.
- SkipLink, navigation, menu, and primary actions are keyboard accessible.
- The mobile menu opens and closes as specified.
- The home page and `/design-system` have no serious or critical axe violations.
- Dark color preference switches semantic colors correctly.
- Reduced-motion preference removes unnecessary displacement.

Save mobile and desktop screenshots for human review without adding a pixel-difference hard gate.

### 13.3 Performance

The production build MUST confirm that only MobileMenu and the Error boundary introduce necessary client-side JavaScript. Fonts load only the Newsreader Latin variable subset and no CJK web font. No animation, icon, or UI library is added.

Record one production Lighthouse or Chrome baseline with estimated LCP, CLS, and TBT. The record is used to detect obvious regressions and does not block Phase 2 through a total-score threshold unsupported by real traffic. The Blueprint Core Web Vitals remain the long-term target.

## 14. Implementation Slices and Acceptance Criteria

Implementation should follow these independently verifiable boundaries:

1. Lock down the public behavior of tokens, UI primitives, and status components with failing tests, then implement the base design system.
2. Lock down navigation consistency and mobile-menu behavior with failing tests, then implement the application shell.
3. Lock down the approved copy with content tests, then implement the home page and `/design-system`.
4. Complete responsive, axe, dark-mode, reduced-motion, screenshot, and production-performance verification, then synchronize Roadmap status.

Phase 2 can be marked `Complete` only when all of these conditions hold:

- All raw visual values are centralized in the token layer, and components consume only semantic interfaces.
- The home page, application shell, design-system page, and four status types conform to this specification.
- Chinese is primary and English is supporting, with no invented content or links to unimplemented routes.
- There is no horizontal overflow from 320px through large screens, and interaction targets, focus, and keyboard behavior meet the contract.
- Dark and reduced-motion media preferences work correctly.
- Unit/component, E2E, axe, lint, format, typecheck, build, and audit checks all pass.
- Only necessary components are Client Components, and no library prohibited in this phase has been added.
- Mobile and desktop screenshots and the performance baseline are recorded and reviewed by a human.
- The Chinese and English specifications are semantically equivalent, and both Roadmap files mark Phase 2 as `Complete`.
- All changes are committed on the maintainer-designated `main` branch, and the worktree is clean.
