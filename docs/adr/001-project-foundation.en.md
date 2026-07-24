# ADR-001: Project Foundation

> **Normative language: Chinese.**
>
> [中文主规范](./001-project-foundation.md)

**Status:** Accepted

**Date:** 2026-07-24

**Decision owners:** Repository maintainers

## Context

The platform needs content publishing, SEO, static generation, server-side data access, product API integration, and long-term evolution. The team understands React but must avoid implicit dependencies, premature abstractions, and opaque upgrade paths introduced by community starters.

## Decision

Use an App Router project created by the official Next.js CLI, enable TypeScript strict mode, and retain official Next.js paths for builds, routing, rendering, images, fonts, and metadata.

New capabilities prefer officially supported Next.js mechanisms. A deviation MUST explain its necessity, maintenance ownership, and exit strategy during review.

## Decision Drivers

- Next.js supports static generation, server rendering, and Server Components.
- App Router covers both content-platform and external API integration needs.
- The official CLI provides a clear, upgradeable baseline with minimal implicit constraints.
- Vercel and Next.js share an aligned build, preview, and deployment path.
- TypeScript strict mode establishes reliable boundaries before the platform grows.

## Considered Options

1. **Community starter:** Faster initially, but commonly includes unapproved authentication, database, CMS, state, or style abstractions.
2. **Manual Next.js setup:** Controllable but adds no meaningful benefit and risks missing official conventions.
3. **Vite React SPA:** Simple, but requires separate designs for SSR, SSG, metadata, sitemap, and server boundaries.

## Consequences

### Positive Consequences

- Framework capabilities and upgrade paths remain clear.
- SEO, content generation, and server integration share one model.
- The baseline stays close to official structure, lowering the contribution barrier.

### Negative Consequences and Costs

- Contributors must understand Server Components, Client Components, and caching boundaries.
- The project cannot be organized as a conventional client-only React SPA.
- Major Next.js upgrades require explicit rendering and build validation.

## Validation

- `pnpm lint` succeeds.
- `pnpm build` succeeds.
- The application uses App Router without a parallel Pages Router.
- TypeScript `strict` remains enabled.
- Framework deviations have explicit rationale in an ADR or Pull Request.

## Revisit Triggers

- Next.js no longer satisfies content, deployment, or external integration needs.
- Official support paths become materially incompatible with the Vercel deployment target.
- Framework maintenance cost consistently exceeds measurable benefit.

## Related Decisions

- [ADR-002: Runtime and Package Management](./002-runtime-and-package-management.en.md)
- [ADR-003: Repository Evolution Strategy](./003-repository-evolution-strategy.en.md)
- [Architecture Blueprint](../architecture/blueprint.en.md)
