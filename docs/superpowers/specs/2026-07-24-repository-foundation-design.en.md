# Phase 1 Repository Foundation Design

> **Normative language: Chinese.**
>
> [中文主规范](./2026-07-24-repository-foundation-design.md)

**Status:** Accepted

**Date:** 2026-07-24

## 1. Context and Confirmed Baseline

Phase 0 established the bilingual Blueprint, ADRs, Engineering Handbook, and Roadmap. Phase 1 turns those engineering rules into reproducible repository gates. It does not begin the design system, content model, or production pages.

Repository state confirmed during design:

- The repository is a GitHub-hosted, single Next.js 16 application using TypeScript, React 19, Tailwind CSS 4, and pnpm.
- The local baseline is Node.js `22.22.0` and pnpm `11.17.0`; the maintainer approved migration to Node.js `24.18.0` LTS.
- The repository only has `lint` and `build` quality commands. It has no format, typecheck, test, E2E, or CI baseline.
- The production dependency audit on 2026-07-25 reports three High and one Moderate findings: Sharp `<0.35.0` and PostCSS `<=8.5.17`.
- Next.js `16.2.11` still pins PostCSS `8.4.31` and resolves Sharp `0.34.5`, so upgrading Next.js alone cannot clear the current findings.
- `app/layout.tsx` mounts Analytics outside `<body>` and still uses starter metadata and `lang="en"`.
- `pnpm-workspace.yaml` both allows and ignores the same native build dependencies; it must use one explicit allowlist.

## 2. Goals

Phase 1 MUST deliver:

1. A deterministic and verifiable Node.js and pnpm runtime.
2. Independent lint, format, typecheck, unit/component test, E2E, build, and audit commands.
3. A minimal but genuinely runnable Vitest, React Testing Library, Playwright, and axe baseline.
4. GitHub Actions Pull Request gates that match local commands.
5. Fixes for the current High/Moderate dependency findings, with removable overrides documented.
6. Correct Analytics placement, HTML language, and default metadata.
7. Bilingual environment and dependency-maintenance instructions reproducible from a clean checkout.

## 3. Explicit Non-Goals

Phase 1 MUST NOT:

- Establish the complete design system or replace the starter home page.
- Implement production Engineering, Research, or Products content and routes.
- Introduce a monorepo, cross-operating-system CI, or a multi-browser matrix.
- Write behavior-free tests solely to increase a coverage number.
- Replace the existing Next.js ESLint rules with Biome.
- Push a branch, create a Pull Request, or modify remote settings.

## 4. Runtime and Package Management

The repository uses one runtime baseline:

- Node.js: `24.18.0`.
- `engines.node`: `>=24.18.0 <25`.
- pnpm: `11.17.0`.
- `engines.pnpm`: `>=11.17.0 <12`.
- `packageManager`: `pnpm@11.17.0`.

Both `.nvmrc` and `.node-version` record `24.18.0`. Local development activates pnpm through Corepack or a compatible version manager; CI installs the same pnpm version explicitly. pnpm `11.17.0` MUST update and commit `pnpm-lock.yaml`, and CI only permits `pnpm install --frozen-lockfile`.

`pnpm-workspace.yaml` is the sole pnpm 11 project-settings source. Native builds only allow `sharp` and `unrs-resolver`; the duplicate ignored entries for those packages are removed.

## 5. Dependency Security

`pnpm-workspace.yaml` uses exact overrides:

- `sharp: 0.35.3`
- `postcss: 8.5.22`

These overrides fix the current audit paths without changing an application-owned public interface. The dependency-maintenance document MUST record for each override:

- The triggering advisory and severity.
- The current upstream dependency path.
- Verification commands.
- Removal condition: Next.js resolves a secure version itself and the complete quality chain passes.

`@types/node` aligns with Node 24. Ordinary patch updates such as React changes that do not address the current security findings are not mixed into the manual security commit; Dependabot can propose them later in small batches.

`pnpm audit --prod` is a hard gate. It MUST NOT use `continue-on-error`, and permanent risk acceptance MUST NOT replace a fix. If upstream genuinely blocks remediation, a temporary exception MUST follow the Handbook: impact, exploit conditions, mitigation, owner, and an expiry no longer than 30 days.

## 6. Quality Commands and Formatting

ESLint remains responsible for code quality and Next.js rules. Prettier becomes the only formatter. Neither tool takes over the other's responsibility.

`package.json` provides:

- `lint`: run ESLint.
- `format`: write Prettier formatting.
- `format:check`: check formatting without writing.
- `typecheck`: run TypeScript without emitting files.
- `test`: run Vitest once.
- `test:watch`: run Vitest interactively.
- `test:e2e`: run Playwright.
- `build`: create the production build.
- `audit`: audit production dependencies.
- `check`: compose required quality commands in a locally reproducible order.

Prettier ignores `.next`, Playwright reports, test results, and other generated directories. Normative documents under `docs/` continue to use bilingual-pair, relative-link, placeholder, and `git diff --check` validation so a formatter does not rewrite the existing specification set. Formatting establishes stable output for application, test, and configuration files only and does not add a class-sorting plugin.

## 7. Test Design

### 7.1 Vitest and React Testing Library

Vitest uses jsdom, React Testing Library, and jest-dom. The `@/*` alias matches `tsconfig.json`. Vitest only collects unit/component tests and explicitly excludes the E2E directory.

Test responsibilities:

- `tests/unit/layout.test.tsx`
  - Verify `lang="zh-CN"`.
  - Verify the metadata title and description.
  - Mock `next/font/google` and Analytics, then verify Analytics follows page content.
- `tests/component/home.test.tsx`
  - Verify the accessible role and name of the main heading.
  - Verify the names and targets of the starter page's key external links.

Tests observe public behavior. They do not assert Tailwind classes, internal functions, or irrelevant DOM details.

### 7.2 Playwright and axe

Playwright only runs Chromium, and its test directory is separate from Vitest. Phase 1 runs the smoke test against the Next.js development server so CI can preserve the Handbook's `tests → build` order without duplicating the production build.

`tests/e2e/home.spec.ts` MUST:

- Open `/` and verify successful rendering.
- Verify the primary heading is visible.
- Scan the page with `@axe-core/playwright`.
- Fail for any `serious` or `critical` violation.

Playwright retains traces, screenshots, and an HTML report on failure. Phase 1 does not add Firefox, WebKit, mobile-device, or visual-snapshot matrices.

## 8. CI and Dependency Updates

`.github/workflows/ci.yml` runs one Ubuntu job on Pull Requests and pushes to `main`:

1. Checkout.
2. Install Node.js `24.18.0` and pnpm `11.17.0`.
3. `pnpm install --frozen-lockfile`.
4. Install Playwright Chromium and its system dependencies.
5. `pnpm lint`.
6. `pnpm format:check`.
7. `pnpm typecheck`.
8. `pnpm test`.
9. `pnpm test:e2e`.
10. `pnpm build`.
11. `pnpm audit --prod`.

The workflow uses read-only contents permission, a finite timeout, and concurrency cancellation. A new commit on the same branch cancels the older run. Playwright artifacts upload only when the test fails.

`.github/dependabot.yml` proposes small weekly updates for pnpm and GitHub Actions dependencies. Dependabot does not replace human review; every dependency update still passes the same quality chain.

## 9. Application Foundation Corrections

`app/layout.tsx` receives these minimal corrections:

- `<html lang="zh-CN">`.
- Move `<Analytics />` inside `<body>` after `children`.
- Change the metadata title to `Polaris｜工程、研究与产品`.
- Change the metadata description to `Polaris 的个人技术平台，记录工程实践、研究探索与产品构建。`.
- Apply consistent Prettier formatting.

This phase MUST NOT rewrite the information architecture or visual content in `app/page.tsx`. If the starter page cannot pass the serious/critical axe gate, only minimal semantic or accessibility corrections are allowed.

## 10. Documentation, Diagnostics, and Error Handling

Root `README.md` is the Chinese entry point; `README.en.md` is its complete English companion. Both describe:

- Runtime requirements.
- Corepack/pnpm setup.
- Local startup and complete verification commands.
- Documentation entry points.

Add:

- `docs/engineering/dependency-maintenance.md`
- `docs/engineering/dependency-maintenance.en.md`

Any CI failure during installation, lint, formatting, typechecking, tests, E2E, build, or audit MUST stop the job. Exit codes MUST NOT be hidden. Playwright reports and traces provide test diagnostics; audit output and the maintenance documents provide dependency diagnostics. A transient registry network error may justify rerunning the job, but it cannot be converted into success.

## 11. Implementation Slices and Rollback

Implementation stays in four single-purpose commits:

1. Pin the runtime and repair the dependency-security baseline.
2. Establish formatting, Vitest, RTL, Playwright, axe, and their minimal test configuration.
3. Write failing layout regression tests, then correct layout, Analytics, and metadata and add home-page smoke tests.
4. Establish CI, Dependabot, bilingual maintenance documentation, and the Phase 1 completion status.

Each commit MUST pass verification proportional to its scope before the next commit begins. Security overrides, application corrections, test tooling, and CI can be reverted independently. Unrelated page design MUST NOT enter a rollback unit.

## 12. Acceptance Criteria

Phase 1 can be marked `Complete` only when all of the following are true:

- A clean frozen install succeeds with Node.js `24.18.0` and pnpm `11.17.0`.
- Lint, format check, typecheck, unit/component tests, Chromium E2E, and build all exit with status 0.
- axe has no unexplained serious/critical violations.
- `pnpm audit --prod` has no High/Critical findings, and the current Moderate PostCSS finding is also cleared.
- CI uses the same commands and versions as local development.
- Chinese and English documents are paired, cross-linked, and semantically equivalent.
- Both Roadmaps mark Phase 1 as `Complete`.
- The Git worktree is clean and all changes are committed on the maintainer-selected `main` branch.
