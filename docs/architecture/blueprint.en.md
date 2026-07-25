# Personal Technology Platform Architecture Blueprint

> **Normative language: Chinese.**
>
> [中文主规范](./blueprint.md)

**Status:** Accepted

**Date:** 2026-07-24

The Chinese Blueprint is normative. This document is a complete semantic companion, not an independent source of architecture decisions.

## 1. Executive Summary

This project is a long-lived, maintainable, open-source personal technology platform—not a conventional blog or simple portfolio. It presents engineering capability, research progress, and product-building ability through three equal tracks: Engineering, Research, and Products.

The website owns content presentation, navigation, discovery, and product-experience entry points. The enterprise RAG assistant and Sales Agent retain independent repositories, deployments, and lifecycles. The website integrates them through controlled interfaces; it neither copies their source nor becomes their business backend.

The project evolves incrementally. It remains a single-application repository until a second independently deployed application or a genuine shared-package requirement exists. Major decisions are recorded in [ADRs](../adr/README.en.md), implementation MUST follow the [Engineering Handbook](../engineering/handbook.en.md), and sequencing is governed by the [Roadmap](../roadmap/implementation-roadmap.en.md).

## 2. Vision and Success Definition

### 2.1 Vision

The platform is the long-term home of a personal technical identity:

- **Engineering:** Preserve reusable engineering knowledge, practice, and judgment.
- **Research:** Record research questions, experiments, evidence, failures, and interim conclusions.
- **Products:** Present evolving software products, their architecture, capabilities, and experience entry points.

The three tracks are peers. They may reference each other but MUST NOT be reduced to categories in a traditional blog.

### 2.2 Success Definition

The platform succeeds when:

1. Visitors can identify representative technical strengths quickly and reach target content within three interactions.
2. Content has stable models and relationships, allowing growth without rebuilding the site’s information architecture.
3. External products evolve independently, and integration failure does not break the core content experience.
4. Phones, tablets, desktops, and large screens each provide a natural experience rather than merely rendering.
5. New contributors can understand decision rationale and run all quality checks locally.
6. Architecture changes are traceable through ADRs, with documentation and implementation kept in sync.

## 3. Platform Scope and Non-goals

### 3.1 Current Scope

- A Landing experience for representative capabilities.
- A Home experience for identity, current work, and domain entry points.
- Engineering, Research, and Products listings and details.
- Structured, version-controlled content.
- SEO, sitemap, accessibility, responsiveness, performance, and basic observability.
- Controlled entry points for the RAG and Sales Agent products.

### 3.2 Current Non-goals

- Hosting RAG or Sales Agent source code in this repository.
- Using iframes as the default product-integration method.
- Introducing a database, Headless CMS, or account system before a requirement exists.
- Introducing a Monorepo or publishing internal packages before a genuine shared boundary exists.
- Pursuing heavy 3D effects or continuous main-thread work that interferes with reading.
- Building product backends, a general workflow platform, or a collection of microservices inside the website.

Non-goals are not permanent bans. Future requirements MUST enter the architecture through new or superseding ADRs.

## 4. Architecture Principles

### 4.1 Official First

Initialization, routing, rendering, fonts, images, metadata, deployment, and upgrades prefer officially supported paths. Deviations MUST document their benefit and maintenance owner.

### 4.2 Stable over Experimental

The platform foundation prefers mature, maintainable, widely validated capabilities. Experimental technology belongs only behind an isolated, removable boundary that cannot damage core content.

### 4.3 API First

External products remain independent and expose versioned contracts. Integrations MUST define timeouts, error mapping, fallback behavior, and data boundaries.

### 4.4 Documentation First

Major boundaries and technology decisions require ADRs before implementation. An architecture change without synchronized documentation is incomplete.

### 4.5 Responsive First

Design and implementation proceed Mobile → Tablet → Desktop → Large Screen. Responsiveness is a native component and layout constraint, not a patch after desktop completion.

### 4.6 Design Token First

Color, typography, spacing, radius, shadow, elevation, containers, and motion use semantic tokens. Pages MUST NOT scatter arbitrary values without meaning.

### 4.7 Feature First

Code is organized around business capabilities such as Engineering, Research, and Products. Cross-feature dependencies use public entry points; routing only composes features.

### 4.8 Evolution over Perfection

Build the smallest stable boundary that satisfies current needs, then evolve when observable triggers occur. Hypothetical reuse MUST NOT cause premature abstraction.

## 5. System Context and Boundaries

```mermaid
flowchart LR
    Visitor["Visitor"] --> Website["Personal Technology Platform (Next.js)"]
    Contributor["Contributor"] --> Repository["Website Repository"]
    Repository --> Website
    Website --> Content["Versioned Content"]
    Website --> RagApi["RAG Product API"]
    Website --> SalesApi["Sales Agent API"]
    RagApi --> RagService["Independent RAG Service"]
    SalesApi --> SalesService["Independent Sales Agent Service"]
```

### 5.1 Responsibilities Owned by the Website

- Page rendering, routing, navigation, and content discovery.
- Content schemas, indexes, relationships, SEO, and publication state.
- Design system, responsiveness, accessibility, and website performance.
- External-product adapters, display state, error boundaries, and fallback experiences.
- Product usage metrics that contain no sensitive data.

### 5.2 Responsibilities Not Owned by the Website

- Model orchestration, business data, or domain backends for RAG or Sales Agent.
- Authentication, authorization, and retention policy for external products.
- Exposing internal product errors directly to visitors.
- Storing server-side credentials for external services in the browser.

## 6. Information Architecture

```text
Landing
└── Home
    ├── Engineering
    │   └── Article detail
    ├── Research
    │   └── Research detail
    └── Products
        └── Product detail / controlled demo entry
```

- **Landing:** Establishes a first impression through representative technology and visual narrative; it does not carry the full personal introduction.
- **Home:** Explains identity and current work, then connects selected content from the three tracks.
- **Domain entries:** Provide filtering, summaries, status, and relationship cues.
- **Detail pages:** Present complete content, related material, and verifiable sources.

Navigation MUST keep important content within three interactions. URLs, titles, and content IDs MUST be stable, and information hierarchy MUST NOT depend on visual placement alone.

## 7. Content Model Overview

### 7.1 Shared Fields

All top-level content entities share:

- `id`: A stable identifier that does not change with the title.
- `title`, `description`: Reader-facing title and summary.
- `status`: A controlled state such as draft, published, or archived.
- `createdAt`, `updatedAt`: Verifiable temporal information.
- `tags`: Governed topic tags.
- `relatedIds`: Relationships to stable IDs of other content.
- `seo`: Canonical URL, social metadata, and search summary.

### 7.2 Article

An Article belongs to Engineering and answers “What can the reader learn?” It adds category, reading time, and technical context and is not a personal diary.

### 7.3 Research

Research is a long-lived entity that adds a timeline, experiments, evidence, references, and interim conclusions. Failed experiments are valid research records.

### 7.4 Product

A Product describes evolving software and adds demo URLs, architecture, versions, capabilities, constraints, and a Roadmap. Product documentation can reference the Engineering and Research content that supports it.

## 8. Technology Baseline

### 8.1 Current Baseline

- Next.js 16 with App Router.
- React 19.
- TypeScript strict mode.
- Tailwind CSS 4.
- pnpm with a committed lockfile.
- Vercel deployment and Vercel Analytics.

### 8.2 Adoption Boundaries

- Server Components are the default; Client Components are used only for interaction, browser APIs, or client state.
- Next.js official image, font, metadata, error, and loading capabilities are the defaults.
- Locale routing, prerendering, and 404 fallback follow
  [ADR-011](../adr/011-locale-routing-and-fallbacks.en.md): public pages are
  prerendered, while missing paths under a supported locale retain localized
  recovery.
- Content initially remains version-controlled; schema and MDX implementation belong to Phase 3.
- The repository remains a single application; migration triggers are defined by [ADR-003](../adr/003-repository-evolution-strategy.en.md).

### 8.3 Explicit Exclusions

Prisma, PostgreSQL, a CMS, Turborepo, a global client-state library, and a custom backend framework are not selected now. Future adoption requires a concrete need and an independent decision.

## 9. Quality Attributes

### 9.1 Performance

- Production pages target LCP ≤ 2.5 seconds, INP ≤ 200 milliseconds, and CLS ≤ 0.1 at the 75th percentile.
- Client JavaScript is minimized by default; interaction uses the smallest viable client islands.
- Images, fonts, and content MUST avoid layout shift.
- Mobile and reduced-motion environments may reduce or remove nonessential motion.

### 9.2 Accessibility

- The target is WCAG 2.2 AA.
- Every core path supports keyboard use with visible, correctly ordered focus.
- Interaction MUST NOT depend on Hover; touch targets MUST be operable.
- Images, diagrams, and icons provide equivalent text or are explicitly decorative.
- Semantic structure and visual hierarchy MUST agree.

### 9.3 Security and Privacy

- Credentials exist only in controlled server environments.
- External input, MDX, HTML, CSS, images, and API responses are untrusted by default.
- High or Critical production dependency vulnerabilities block release unless a risk and expiring exception are recorded.
- Logs MUST NOT contain credentials, tokens, complete personal data, or internal product responses.
- Analytics collects only the minimum data needed for an explicit product purpose.

### 9.4 SEO and Discoverability

- Published content has one canonical URL, metadata, and indexable semantic structure.
- Drafts do not enter sitemaps, public listings, or search indexes.
- Structured data describes only content that actually exists on the page.

### 9.5 Maintainability and Observability

- Every feature has an explicit entry point and dependency direction.
- Important build, content, and integration failures provide diagnostic logs.
- Core website content remains available when external products fail.
- The Engineering Handbook is the authority for quality commands and the definition of done.

## 10. Data and Integration Flows

### 10.1 Content Flow

```text
Version-controlled content
→ schema validation
→ index and relationship resolution
→ Next.js server rendering / static generation
→ SEO, sitemap, and page output
```

Invalid content MUST fail the build instead of silently reaching production. Draft state is filtered before public indexes are generated.

### 10.2 External Product Flow

```text
Page or Server Component
→ website-owned adapter
→ versioned product API
→ timeout / error mapping / response validation
→ success, empty, unavailable, or fallback UI
```

Clients MUST NOT depend directly on internal product response shapes. The adapter converts external contracts into stable display models owned by the website.

## 11. Risks and Evolution Strategy

| Risk | Control |
| --- | --- |
| Bilingual documentation drift | Update both languages in one commit; Chinese determines normative meaning |
| Premature Monorepo | Migrate only when explicit ADR-003 triggers occur |
| Motion harming performance or accessibility | Small client islands, performance checks, reduced motion |
| Content types becoming ambiguous | Build-time schemas, stable IDs, explicit entity boundaries |
| External products breaking the website | Independent deployment, adapters, timeouts, fallbacks, error isolation |
| Documentation diverging from implementation | Synchronize docs in PRs; include consistency in phase exit criteria |
| Design system becoming arbitrary values | Token rules, style review, and visual validation |

Evolution MUST be driven by observed needs, measured data, or explicit platform constraints. When a trigger occurs, a new ADR may supersede an older ADR, but historical decisions are never deleted.

## 12. Decision and Engineering Index

- [ADR Index](../adr/README.en.md)
- [ADR-001: Project Foundation](../adr/001-project-foundation.en.md)
- [ADR-002: Runtime and Package Management](../adr/002-runtime-and-package-management.en.md)
- [ADR-003: Repository Evolution Strategy](../adr/003-repository-evolution-strategy.en.md)
- [ADR-004: Information Architecture](../adr/004-information-architecture.en.md)
- [ADR-005: Content Model](../adr/005-content-model.en.md)
- [ADR-006: External Product Integration Boundary](../adr/006-external-product-integration-boundary.en.md)
- [ADR-007: Feature-First Code Organization](../adr/007-feature-first-code-organization.en.md)
- [ADR-008: Design Token First](../adr/008-design-token-first.en.md)
- [ADR-009: Responsive and Accessible by Default](../adr/009-responsive-and-accessible-by-default.en.md)
- [ADR-010: Layout System](../adr/010-layout-system.en.md)
- [Engineering Handbook](../engineering/handbook.en.md)
- [Implementation Roadmap](../roadmap/implementation-roadmap.en.md)
