# Dependency Maintenance and Security Response

> **Normative language: Chinese.**
>
> [中文主规范](./dependency-maintenance.md)

This document implements the dependency admission, security update, and CI rules in the [Engineering Handbook](./handbook.en.md).

## Routine Updates

- Dependabot checks pnpm and GitHub Actions weekly.
- Ordinary minor/patch updates are grouped by production and development dependencies and require human review.
- Major updates are handled separately with migration, compatibility, rollback, and complete verification evidence.
- A dependency commit does not include page features, visual changes, or unrelated refactors.

## Current Security Overrides

| Package | Override | Reason | Removal condition |
| --- | --- | --- | --- |
| `sharp` | `0.35.3` | The Next.js path resolves `0.34.5`, affected by GHSA-f88m-g3jw-g9cj | Next.js resolves `>=0.35.0` itself and the complete quality chain passes |
| `postcss` | `8.5.22` | Next.js pins `8.4.31`, affected by GHSA-6g55-p6wh-862q, GHSA-r28c-9q8g-f849, and GHSA-qx2v-qp2m-jg93 | Next.js resolves `>=8.5.18` itself and the complete quality chain passes |

Overrides live in `pnpm-workspace.yaml`. A Next.js upgrade MUST first try removing the relevant override, then run frozen install, lint, format check, typecheck, tests, build, and audit. Only a completely passing result may commit the removal.

## Vulnerability Response

1. Run `pnpm audit --prod` and record the package, severity, dependency path, and advisory.
2. Prefer upgrading a direct dependency or upstream framework; use the smallest override only while upstream still pins an unsafe version.
3. A High/Critical production dependency vulnerability blocks release.
4. A temporary exception MUST record impact, exploit conditions, mitigation, owner, and an expiry no longer than 30 days.
5. An expired exception fails closed; permanent risk acceptance cannot replace remediation.

## Verification

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
pnpm audit --prod
```
