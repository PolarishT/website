# Architecture Decision Records

> **Normative language: Chinese.**
>
> [中文主规范](./README.md)

## Purpose of ADRs

An Architecture Decision Record (ADR) captures a decision that affects platform structure, boundaries, quality attributes, or long-term maintenance cost. ADRs explain context, rationale, alternatives, consequences, and revisit conditions; they do not replace implementation plans or the Engineering Handbook.

## Statuses

- **Proposed:** Under review and not yet an implementation authority.
- **Accepted:** Approved; subsequent implementation MUST comply.
- **Deprecated:** Historically relevant but not suitable for new implementation.
- **Superseded:** Replaced by a newer ADR; the old record remains and links to its replacement.

## Governance Rules

1. ADR numbers increase in creation order and are never reused.
2. An Accepted ADR MUST NOT be rewritten to erase the original decision; a direction change requires a new ADR.
3. Status, date, decision owners, and supersession relationships MUST be explicit.
4. Chinese is normative; the English companion MUST be updated in the same commit.
5. Pull Requests that change architecture boundaries MUST link relevant ADRs and add one when necessary.

## Decision Index

| Number | Decision | Status | Date |
| --- | --- | --- | --- |
| [ADR-001](./001-project-foundation.en.md) | Project Foundation | Accepted | 2026-07-24 |
| [ADR-002](./002-runtime-and-package-management.en.md) | Runtime and Package Management | Accepted | 2026-07-24 |
| [ADR-003](./003-repository-evolution-strategy.en.md) | Repository Evolution Strategy | Accepted | 2026-07-24 |
| [ADR-004](./004-information-architecture.en.md) | Information Architecture | Accepted | 2026-07-24 |
| [ADR-005](./005-content-model.en.md) | Content Model | Accepted | 2026-07-24 |
| [ADR-006](./006-external-product-integration-boundary.en.md) | External Product Integration Boundary | Accepted | 2026-07-24 |
| [ADR-007](./007-feature-first-code-organization.en.md) | Feature-First Code Organization | Accepted | 2026-07-24 |
| [ADR-008](./008-design-token-first.en.md) | Design Token First | Accepted | 2026-07-24 |
| [ADR-009](./009-responsive-and-accessible-by-default.en.md) | Responsive and Accessible by Default | Accepted | 2026-07-24 |
| [ADR-010](./010-layout-system.en.md) | Layout System | Accepted | 2026-07-24 |
| [ADR-011](./011-locale-routing-and-fallbacks.en.md) | Locale Routing and Fallbacks | Accepted | 2026-07-25 |
