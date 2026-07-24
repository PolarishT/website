# ADR-007: Feature-First Code Organization

> **Normative language: Chinese.**
>
> [中文主规范](./007-feature-first-code-organization.md)

**Status:** Accepted

**Date:** 2026-07-24

**Decision owners:** Repository maintainers

## Context

Global directories organized by technical type—such as `components`, `hooks`, and `utils`—spread one domain change across many locations and encourage boundary-free sharing. The platform’s stable business boundaries are Engineering, Research, and Products, so code structure should reflect domains rather than framework parts.

## Decision

Organize application code by feature. Each feature owns its components, models, queries, transforms, and tests and exposes allowed reuse through one public entry point.

Rules:

- Other features MUST NOT import internal paths of a target feature.
- The routing layer composes features and does not own domain rules.
- Code moves to a shared layer only after at least two real consumers and a stable interface exist.
- General UI primitives are separate from domain components, but a single consumer does not justify abstraction.

## Decision Drivers

- Code structure should match the platform domain model.
- Domain changes need local comprehension and testing.
- Public entry points control dependency direction.
- Delayed sharing aligns with the ADR-003 repository evolution strategy.

## Considered Options

1. **Global technical layers:** Familiar but boundary-poor and likely to create giant shared directories.
2. **Self-contained routes:** Simple but duplicates domain logic across routes.
3. **Create packages immediately:** Appears modular but lacks independent consumers.
4. **Feature First with public entries (accepted):** Cohesive domains with delayed sharing.

## Consequences

### Positive Consequences

- Domain capabilities can be understood, tested, and evolved independently.
- Cross-feature dependencies are reviewable.
- Real boundaries already exist if a future package migration occurs.

### Negative Consequences and Costs

- Similar code may remain duplicated briefly before reuse is proven.
- Public entry points require maintenance.
- Contributors must distinguish UI primitives from domain components.

## Validation

- Cross-feature imports target public entry points only.
- Route files contain no reusable domain rules.
- A shared extraction identifies at least two real consumers.
- Feature tests do not read another feature’s internals.

## Revisit Triggers

- The dependency graph shows many legitimate bidirectional domain relationships.
- Feature boundaries consistently conflict with the content model.
- ADR-003 Monorepo triggers occur and a stable feature needs to become a package.

## Related Decisions

- [ADR-003: Repository Evolution Strategy](./003-repository-evolution-strategy.en.md)
- [ADR-005: Content Model](./005-content-model.en.md)
- [Engineering Handbook](../engineering/handbook.en.md)
