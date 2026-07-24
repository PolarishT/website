# ADR-002: Runtime and Package Management

> **Normative language: Chinese.**
>
> [中文主规范](./002-runtime-and-package-management.md)

**Status:** Accepted

**Date:** 2026-07-24

**Decision owners:** Repository maintainers

## Context

The platform needs reproducible installation, stable CI, a clear local environment, and optional future workspace support. Package-manager choice must serve long-term maintenance rather than optimize only one installation run.

## Decision

The repository uses a Node.js LTS version supported by Next.js and pnpm. `pnpm-lock.yaml` MUST be committed, and CI MUST use a frozen lockfile.

Exact repository-level Node and pnpm versions will be pinned in Phase 1. Until then, contributors MUST use a Node.js LTS supported by the current Next.js version and a stable pnpm version compatible with the lockfile format.

## Decision Drivers

- pnpm provides deterministic installation and efficient disk use.
- pnpm supports future workspace evolution without requiring a Monorepo today.
- One lockfile reduces dependency differences between local, CI, and Vercel environments.
- Node.js LTS provides security updates and broad ecosystem compatibility.

## Considered Options

1. **npm:** Widely available, but not the repository standard; multiple lockfiles and command differences are unacceptable.
2. **Yarn:** Capable, but the project has no requirement for Yarn-specific features.
3. **Bun:** Attractive installation and runtime speed, but rapid evolution and compatibility risk do not fit the long-lived foundation.

## Consequences

### Positive Consequences

- Local, CI, and deployment installation paths align.
- A future workspace does not require changing package managers.
- Dependency trees and security audits receive stable inputs.

### Negative Consequences and Costs

- Contributors need Corepack or a compatible pnpm installation.
- Node and pnpm version policy requires ongoing maintenance.
- Lockfiles from other package managers are not accepted.

## Validation

- `pnpm install --frozen-lockfile` succeeds.
- The repository commits only `pnpm-lock.yaml`, with no npm, Yarn, or Bun lockfile.
- CI and Vercel use Node and pnpm versions compatible with repository constraints.
- Dependency changes update both the manifest and lockfile.

## Revisit Triggers

- pnpm maintenance or critical platform compatibility declines materially.
- Next.js or the deployment platform changes runtime or package-manager support policy.
- A new package-management approach offers measurable benefits in determinism, security, and maintenance cost.

## Related Decisions

- [ADR-001: Project Foundation](./001-project-foundation.en.md)
- [ADR-003: Repository Evolution Strategy](./003-repository-evolution-strategy.en.md)
- [Engineering Handbook](../engineering/handbook.en.md)
