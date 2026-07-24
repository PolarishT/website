# ADR-003: Repository Evolution Strategy

> **Normative language: Chinese.**
>
> [中文主规范](./003-repository-evolution-strategy.md)

**Status:** Accepted

**Date:** 2026-07-24

**Decision owners:** Repository maintainers

## Context

The platform vision includes the website, a RAG product, and a Sales Agent, but both products are already mature, independently deployable services. The website currently has one Next.js application, no second deployment unit, and no stable shared package used by multiple consumers.

Introducing `apps/web`, `packages/*`, and Turborepo now would add directory, configuration, cache, and publishing decisions without solving a current problem. Permanently forbidding a Monorepo would instead block legitimate future multi-application collaboration.

## Decision

Keep a single-application repository now. Organize application code using Feature First and explicit public entry points so boundaries remain migration-ready, but do not create hypothetical packages.

A migration ADR is proposed only when at least one trigger is met:

1. A second application requires independent build and deployment.
2. A shared package requires independent versioning or publishing and has at least two real consumers.

At that point, the preferred target is `apps/web`, `packages/*`, pnpm Workspace, and Turborepo, but the migration design MUST still be validated against the requirements that exist then.

## Decision Drivers

- There is one application and one deployment unit today.
- Evolution over Perfection and YAGNI reject hypothetical reuse.
- Independent repositories for RAG and Sales Agent are already stable boundaries.
- Feature First creates clear internal boundaries without a Monorepo.
- Explicit triggers preserve an evolution path.

## Considered Options

1. **Adopt a Monorepo immediately:** Prepares for the future, but current cost exceeds measurable benefit.
2. **Permanently remain a single application:** Simple today, but turns future evolution into a prohibited direction.
3. **Trigger-based evolution (accepted):** Stay simple now and migrate when real boundaries emerge.

## Consequences

### Positive Consequences

- The current structure stays simple with low contributor cognitive load.
- Publishing and dependency rules are not created for nonexistent packages.
- A future migration has explicit, reviewable criteria.
- External products are not incorrectly absorbed into the website repository.

### Negative Consequences and Costs

- Meeting a trigger requires one controlled directory migration.
- Feature boundaries must remain clear before migration, or movement cost will rise.
- A package cannot be created early merely to make shared configuration look tidy.

## Validation

- The repository has one Next.js application and one deployment target.
- No hypothetical shared package exists for a single consumer.
- Other features use a feature only through its public entry point.
- Every proposal for `apps/*` or `packages/*` identifies the trigger it satisfies.

## Revisit Triggers

- A second independently deployed application is approved.
- A shared module needs independent versioning or publishing and has at least two real consumers.
- Build, test, or deployment scale shows that the single-application repository is a measurable bottleneck.

## Related Decisions

- [ADR-002: Runtime and Package Management](./002-runtime-and-package-management.en.md)
- [ADR-006: External Product Integration Boundary](./006-external-product-integration-boundary.en.md)
- [ADR-007: Feature-First Code Organization](./007-feature-first-code-organization.en.md)
