# Phase 1 Repository Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a deterministic Node.js 24/pnpm 11 repository baseline with security fixes, independent quality commands, runnable unit/component/E2E accessibility tests, GitHub Actions gates, and bilingual maintenance documentation.

**Architecture:** Keep the current single Next.js application. Treat runtime/security, quality tooling, application regressions, and CI/documentation as four independently reviewable slices; local scripts are the public interface that CI invokes in the same order.

**Tech Stack:** Node.js 24.18.0, pnpm 11.17.0, Next.js 16.2.11, React 19.2.4, TypeScript 5, ESLint 9, Prettier 3, Vitest 4, React Testing Library 16, Playwright 1.61, axe-core 4, GitHub Actions.

## Global Constraints

- Follow [the accepted bilingual design](../specs/2026-07-24-repository-foundation-design.md); Chinese is normative.
- Work on the maintainer-selected `main` branch. Do not push or create a Pull Request.
- Pin Node.js to `24.18.0` and pnpm to `11.17.0`.
- Keep the repository as one application; do not introduce workspaces, packages, or a monorepo.
- Keep ESLint for code quality and Prettier as the only formatter; do not introduce Biome or a class-sorting plugin.
- Run E2E only on Chromium and Ubuntu in Phase 1.
- Do not replace the starter home page or begin Phase 2 visual work.
- Update every normative Chinese document and its `.en.md` companion in the same commit.
- Use `apply_patch` for repository file edits and keep every commit limited to the task named below.

---

### Task 1: Pin the Runtime and Repair the Dependency-Security Baseline

**Files:**

- Create: `.nvmrc`
- Create: `.node-version`
- Modify: `package.json`
- Modify: `pnpm-workspace.yaml`
- Modify: `pnpm-lock.yaml`
- Modify: `docs/roadmap/implementation-roadmap.md`
- Modify: `docs/roadmap/implementation-roadmap.en.md`

**Interfaces:**

- Consumes: the existing Next.js 16.2.11 application and pnpm lockfile.
- Produces: Node.js `24.18.0`, pnpm `11.17.0`, safe Sharp/PostCSS resolutions, and a reproducible package-manager contract used by every later task and CI.

- [ ] **Step 1: Capture the failing security baseline**

Run:

```bash
node --version
pnpm --version
pnpm audit --prod
```

Expected:

- Node reports `v22.22.0` in the current local shell.
- pnpm reports `11.17.0`.
- Audit exits non-zero and reports Sharp `<0.35.0` plus PostCSS `<=8.5.17`.

- [ ] **Step 2: Add the runtime version files**

Create both `.nvmrc` and `.node-version` with exactly:

```text
24.18.0
```

- [ ] **Step 3: Define the package-manager contract**

Change `package.json` to:

```json
{
  "name": "website",
  "version": "0.1.0",
  "private": true,
  "engines": {
    "node": ">=24.18.0 <25",
    "pnpm": ">=11.17.0 <12"
  },
  "packageManager": "pnpm@11.17.0",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint"
  },
  "dependencies": {
    "@vercel/analytics": "^2.0.1",
    "next": "16.2.11",
    "react": "19.2.4",
    "react-dom": "19.2.4"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4.3.3",
    "@types/node": "^24.13.3",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^9",
    "eslint-config-next": "16.2.11",
    "tailwindcss": "^4.3.3",
    "typescript": "^5"
  }
}
```

- [ ] **Step 4: Replace duplicated native-build settings and add security overrides**

Replace `pnpm-workspace.yaml` with:

```yaml
allowBuilds:
  sharp: true
  unrs-resolver: true

overrides:
  postcss: 8.5.22
  sharp: 0.35.3
```

- [ ] **Step 5: Mark Phase 1 as active in both Roadmaps**

In `docs/roadmap/implementation-roadmap.md`, change:

```markdown
**状态：** Not started
```

under Phase 1 to:

```markdown
**状态：** In progress
```

In `docs/roadmap/implementation-roadmap.en.md`, change:

```markdown
**Status:** Not started
```

under Phase 1 to:

```markdown
**Status:** In progress
```

- [ ] **Step 6: Regenerate the lockfile under Node.js 24**

First try the checked-in runtime through the developer's Node version manager:

```bash
node --version
corepack enable pnpm
pnpm --version
pnpm install
```

Expected: Node reports `v24.18.0`, pnpm reports `11.17.0`, and the install updates `pnpm-lock.yaml`.

If the current Codex shell still exposes Node `v22.22.0`, use the exact ephemeral Node 24 fallback for repository commands:

```bash
PHASE1_PNPM_CLI="$(command -v pnpm)"
pnpm dlx node@24.18.0 "$PHASE1_PNPM_CLI" --version
pnpm dlx node@24.18.0 "$PHASE1_PNPM_CLI" install
```

Expected: the inner pnpm reports `11.17.0`, honors the Node 24 engine, and updates the lockfile without bypassing engine checks.

- [ ] **Step 7: Verify the secure dependency graph**

Run under Node 24:

```bash
pnpm install --frozen-lockfile
pnpm why sharp
pnpm why postcss
pnpm audit --prod
pnpm lint
pnpm build
git diff --check
```

Expected:

- Sharp resolves to `0.35.3`.
- The Next.js PostCSS path resolves to `8.5.22`.
- Audit exits 0 with no vulnerability findings.
- Frozen install, lint, build, and diff checks exit 0.

- [ ] **Step 8: Commit the runtime and security baseline**

```bash
git add .nvmrc .node-version package.json pnpm-workspace.yaml pnpm-lock.yaml docs/roadmap/implementation-roadmap.md docs/roadmap/implementation-roadmap.en.md
git diff --cached --check
git commit -m "build: pin runtime and secure dependencies"
```

---

### Task 2: Establish Formatting and Test Tooling

**Files:**

- Create: `.prettierrc.json`
- Create: `.prettierignore`
- Create: `vitest.config.ts`
- Create: `playwright.config.ts`
- Create: `tests/setup.ts`
- Create: `tests/component/home.test.tsx`
- Modify: `package.json`
- Modify: `pnpm-lock.yaml`

**Interfaces:**

- Consumes: the Node/pnpm contract and safe lockfile from Task 1.
- Produces: stable `format`, `typecheck`, `test`, `test:e2e`, `audit`, and `check` commands plus isolated Vitest and Playwright test discovery.

- [ ] **Step 1: Install exact major-compatible quality dependencies**

Run under Node 24:

```bash
pnpm add --save-dev prettier@3.9.6 vitest@4.1.10 jsdom@29.1.1 @testing-library/dom@10.4.1 @testing-library/react@16.3.2 @testing-library/jest-dom@7.0.0 @playwright/test@1.61.1 @axe-core/playwright@4.12.1
```

Expected: `package.json` and `pnpm-lock.yaml` update without peer-dependency errors.

- [ ] **Step 2: Add independent quality scripts**

After installation, make the final `scripts` object in `package.json`:

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint",
  "format": "prettier --write --ignore-unknown .",
  "format:check": "prettier --check --ignore-unknown .",
  "typecheck": "tsc --noEmit",
  "test": "vitest run",
  "test:watch": "vitest",
  "test:e2e": "playwright test",
  "audit": "pnpm audit --prod",
  "check": "pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm test:e2e && pnpm build && pnpm run audit"
}
```

- [ ] **Step 3: Add deterministic Prettier configuration**

Create `.prettierrc.json`:

```json
{
  "endOfLine": "lf"
}
```

Create `.prettierignore`:

```text
.git
.idea
.next
node_modules
out
build
coverage
playwright-report
test-results
pnpm-lock.yaml
public
docs
```

- [ ] **Step 4: Add isolated Vitest configuration**

Create `vitest.config.ts`:

```ts
import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/{unit,component}/**/*.test.{ts,tsx}"],
    clearMocks: true,
  },
});
```

Create `tests/setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 5: Add isolated Chromium Playwright configuration**

Create `playwright.config.ts`:

```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [["html", { open: "never" }]],
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "pnpm dev",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
```

- [ ] **Step 6: Write a passing component smoke test for current behavior**

Create `tests/component/home.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";

describe("Home", () => {
  it("exposes the starter heading and primary resources", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "To get started, edit the page.tsx file.",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Templates" })).toHaveAttribute(
      "href",
      expect.stringContaining("vercel.com/templates"),
    );
    expect(screen.getByRole("link", { name: "Documentation" })).toHaveAttribute(
      "href",
      expect.stringContaining("nextjs.org/docs"),
    );
  });
});
```

- [ ] **Step 7: Verify the toolchain**

Run:

```bash
pnpm format
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm exec playwright --version
git diff --check
```

Expected:

- Prettier reports all matched files formatted.
- ESLint and TypeScript exit 0.
- Vitest reports one passing component test.
- Playwright reports version `1.61.1`, while TypeScript validates its configuration.

- [ ] **Step 8: Commit the quality and test tooling**

```bash
git add .prettierrc.json .prettierignore vitest.config.ts playwright.config.ts tests/setup.ts tests/component/home.test.tsx package.json pnpm-lock.yaml
git diff --cached --check
git commit -m "build: add quality and test tooling"
```

---

### Task 3: Drive the Application Foundation Corrections Through Tests

**Files:**

- Create: `tests/unit/layout.test.tsx`
- Create: `tests/e2e/home.spec.ts`
- Modify: `app/layout.tsx`

**Interfaces:**

- Consumes: Vitest/RTL/Playwright/axe configuration from Task 2.
- Produces: the approved HTML language and metadata contract, correct Analytics ordering, and a browser-level accessibility smoke gate.

- [ ] **Step 1: Write the failing layout regression tests**

Create `tests/unit/layout.test.tsx`:

```tsx
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/font/google", () => ({
  Geist: () => ({ variable: "--font-geist-sans" }),
  Geist_Mono: () => ({ variable: "--font-geist-mono" }),
}));

vi.mock("@vercel/analytics/next", () => ({
  Analytics: () => <div data-testid="analytics" />,
}));

import RootLayout, { metadata } from "@/app/layout";

describe("RootLayout", () => {
  it("publishes the approved default metadata", () => {
    expect(metadata.title).toBe("Polaris｜工程、研究与产品");
    expect(metadata.description).toBe(
      "Polaris 的个人技术平台，记录工程实践、研究探索与产品构建。",
    );
  });

  it("uses Chinese as the document language and mounts analytics after content", () => {
    const markup = renderToStaticMarkup(
      <RootLayout>
        <main>page-content</main>
      </RootLayout>,
    );

    expect(markup).toContain('<html lang="zh-CN"');
    expect(markup.indexOf("page-content")).toBeLessThan(
      markup.indexOf('data-testid="analytics"'),
    );
  });
});
```

- [ ] **Step 2: Run the regression tests and confirm the approved behavior is missing**

Run:

```bash
pnpm test tests/unit/layout.test.tsx
```

Expected: FAIL because the current metadata is the Create Next App default, the language is `en`, and Analytics precedes body content.

- [ ] **Step 3: Implement the minimal layout correction**

Replace `app/layout.tsx` with:

```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Polaris｜工程、研究与产品",
  description:
    "Polaris 的个人技术平台，记录工程实践、研究探索与产品构建。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

- [ ] **Step 4: Run the layout tests and confirm they pass**

Run:

```bash
pnpm test tests/unit/layout.test.tsx
```

Expected: two passing layout tests.

- [ ] **Step 5: Add the Chromium and axe smoke test**

Create `tests/e2e/home.spec.ts`:

```ts
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("home page renders without serious accessibility violations", async ({
  page,
}) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "To get started, edit the page.tsx file.",
    }),
  ).toBeVisible();

  const results = await new AxeBuilder({ page }).analyze();
  const blockingViolations = results.violations.filter((violation) =>
    ["serious", "critical"].includes(violation.impact ?? ""),
  );

  expect(
    blockingViolations,
    JSON.stringify(blockingViolations, null, 2),
  ).toEqual([]);
});
```

- [ ] **Step 6: Install Chromium and run the complete local quality chain**

Run:

```bash
pnpm exec playwright install chromium
pnpm format
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
pnpm audit --prod
git diff --check
```

Expected:

- Vitest reports three passing tests across two files.
- Playwright reports one passing Chromium test and no serious/critical axe violations.
- Lint, format, typecheck, build, audit, and diff checks exit 0.

- [ ] **Step 7: Commit the application foundation correction**

```bash
git add app/layout.tsx tests/unit/layout.test.tsx tests/e2e/home.spec.ts
git diff --cached --check
git commit -m "fix: correct application foundation"
```

---

### Task 4: Enforce CI, Document Maintenance, and Close Phase 1

**Files:**

- Create: `.github/workflows/ci.yml`
- Create: `.github/dependabot.yml`
- Create: `README.en.md`
- Create: `docs/engineering/dependency-maintenance.md`
- Create: `docs/engineering/dependency-maintenance.en.md`
- Modify: `README.md`
- Modify: `docs/README.md`
- Modify: `docs/README.en.md`
- Modify: `docs/engineering/handbook.md`
- Modify: `docs/engineering/handbook.en.md`
- Modify: `docs/roadmap/implementation-roadmap.md`
- Modify: `docs/roadmap/implementation-roadmap.en.md`

**Interfaces:**

- Consumes: every local script and test contract established in Tasks 1–3.
- Produces: one ordered GitHub Actions gate, weekly dependency updates, bilingual clean-checkout instructions, discoverable maintenance policy, and a verifiable Phase 1 completion record.

- [ ] **Step 1: Add the ordered GitHub Actions workflow**

Create `.github/workflows/ci.yml`:

```yaml
name: CI

on:
  pull_request:
  push:
    branches:
      - main

permissions:
  contents: read

concurrency:
  group: ci-${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  quality:
    runs-on: ubuntu-latest
    timeout-minutes: 20

    steps:
      - name: Checkout
        uses: actions/checkout@v7

      - name: Set up pnpm
        uses: pnpm/action-setup@v6
        with:
          version: 11.17.0
          run_install: false

      - name: Set up Node.js
        uses: actions/setup-node@v7
        with:
          node-version: 24.18.0
          cache: pnpm

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Install Chromium
        run: pnpm exec playwright install --with-deps chromium

      - name: Lint
        run: pnpm lint

      - name: Check formatting
        run: pnpm format:check

      - name: Typecheck
        run: pnpm typecheck

      - name: Test
        run: pnpm test

      - name: Test end to end
        run: pnpm test:e2e

      - name: Build
        run: pnpm build

      - name: Audit production dependencies
        run: pnpm audit --prod

      - name: Upload Playwright report
        if: ${{ failure() }}
        uses: actions/upload-artifact@v7
        with:
          name: playwright-report
          path: |
            playwright-report
            test-results
          if-no-files-found: ignore
          retention-days: 7
```

- [ ] **Step 2: Add weekly dependency updates**

Create `.github/dependabot.yml`:

```yaml
version: 2

updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
      day: monday
      time: "09:00"
      timezone: Australia/Sydney
    open-pull-requests-limit: 5
    groups:
      production-minor-and-patch:
        dependency-type: production
        update-types:
          - minor
          - patch
      development-minor-and-patch:
        dependency-type: development
        update-types:
          - minor
          - patch

  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
      day: monday
      time: "09:00"
      timezone: Australia/Sydney
    open-pull-requests-limit: 3
```

- [ ] **Step 3: Replace the starter README with bilingual clean-checkout instructions**

Replace `README.md` with:

```markdown
# Polaris 个人技术平台

> **规范语言：中文。**
>
> [English companion](./README.en.md)

本仓库承载 Polaris 的个人技术平台，围绕 Engineering、Research 与 Products 三条主线组织。

## 环境要求

- Node.js `24.18.0`
- pnpm `11.17.0`

`.nvmrc` 与 `.node-version` 固定 Node 版本，`package.json` 固定 pnpm 版本。

## 本地启动

```bash
corepack enable pnpm
pnpm install --frozen-lockfile
pnpm dev
```

打开 <http://localhost:3000>。

## 质量验证

```bash
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
pnpm audit --prod
```

`pnpm check` 按相同顺序执行完整本地质量链。首次运行 E2E 前执行：

```bash
pnpm exec playwright install chromium
```

## 文档

- [项目文档索引](./docs/README.md)
- [架构蓝图](./docs/architecture/blueprint.md)
- [工程手册](./docs/engineering/handbook.md)
- [实施路线图](./docs/roadmap/implementation-roadmap.md)
- [依赖维护流程](./docs/engineering/dependency-maintenance.md)
```

Create `README.en.md`:

```markdown
# Polaris Personal Technology Platform

> **Normative language: Chinese.**
>
> [中文主规范](./README.md)

This repository hosts Polaris's personal technology platform across the Engineering, Research, and Products domains.

## Requirements

- Node.js `24.18.0`
- pnpm `11.17.0`

`.nvmrc` and `.node-version` pin Node.js; `package.json` pins pnpm.

## Local Development

```bash
corepack enable pnpm
pnpm install --frozen-lockfile
pnpm dev
```

Open <http://localhost:3000>.

## Quality Verification

```bash
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
pnpm audit --prod
```

`pnpm check` runs the same complete local quality chain in order. Before the first E2E run:

```bash
pnpm exec playwright install chromium
```

## Documentation

- [Project documentation index](./docs/README.en.md)
- [Architecture Blueprint](./docs/architecture/blueprint.en.md)
- [Engineering Handbook](./docs/engineering/handbook.en.md)
- [Implementation Roadmap](./docs/roadmap/implementation-roadmap.en.md)
- [Dependency maintenance process](./docs/engineering/dependency-maintenance.en.md)
```

- [ ] **Step 4: Add the bilingual dependency-maintenance process**

Create `docs/engineering/dependency-maintenance.md`:

```markdown
# 依赖维护与安全响应

> **规范语言：中文。**
>
> [English companion](./dependency-maintenance.en.md)

本文落实 [Engineering Handbook](./handbook.md) 的依赖准入、安全更新和 CI 要求。

## 日常更新

- Dependabot 每周检查 pnpm 与 GitHub Actions。
- 普通 minor/patch 更新按生产与开发依赖分组，必须经过人工评审。
- major 更新单独处理，说明迁移、兼容性、回滚和完整验证结果。
- 不在一个依赖提交中混入页面功能、视觉改动或无关重构。

## 当前安全 Overrides

| Package | Override | 原因 | 移除条件 |
| --- | --- | --- | --- |
| `sharp` | `0.35.3` | Next.js 路径解析到 `0.34.5`，受 GHSA-f88m-g3jw-g9cj 影响 | Next.js 自身解析到 `>=0.35.0` 且完整质量链通过 |
| `postcss` | `8.5.22` | Next.js 固定 `8.4.31`，受 GHSA-6g55-p6wh-862q、GHSA-r28c-9q8g-f849 与 GHSA-qx2v-qp2m-jg93 影响 | Next.js 自身解析到 `>=8.5.18` 且完整质量链通过 |

Overrides 位于 `pnpm-workspace.yaml`。升级 Next.js 时必须先尝试删除对应 override，再运行 frozen install、lint、format check、typecheck、tests、build 和 audit；只有全部通过才提交删除。

## 漏洞响应

1. 运行 `pnpm audit --prod`，记录 package、severity、依赖路径和 advisory。
2. 优先升级直接依赖或上游框架；只有上游仍固定不安全版本时才使用最小 override。
3. High/Critical 生产依赖漏洞阻止发布。
4. 临时豁免必须记录影响、利用前提、缓解措施、负责人和不超过 30 天的到期日。
5. 到期豁免自动失效；不能用永久接受风险替代修复。

## 验证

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
```

Create `docs/engineering/dependency-maintenance.en.md`:

```markdown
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
```

- [ ] **Step 5: Make the maintenance process discoverable in both languages**

Add this navigation item to `docs/README.md`:

```markdown
- [依赖维护流程](./engineering/dependency-maintenance.md)
```

Add the English equivalent to `docs/README.en.md`:

```markdown
- [Dependency Maintenance Process](./engineering/dependency-maintenance.en.md)
```

After the opening paragraph of section 3 in `docs/engineering/handbook.md`, add:

```markdown
具体更新、override 和漏洞响应步骤见[依赖维护流程](./dependency-maintenance.md)。
```

Add the equivalent sentence to `docs/engineering/handbook.en.md`:

```markdown
See the [Dependency Maintenance Process](./dependency-maintenance.en.md) for concrete update, override, and vulnerability-response steps.
```

- [ ] **Step 6: Run the complete acceptance gate before changing Phase 1 status**

Run:

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
pnpm audit --prod
git diff --check
```

Then validate bilingual product documents and relative links:

```bash
node - <<'NODE'
const fs = require("fs");
const path = require("path");
const roots = ["docs", "docs/architecture", "docs/adr", "docs/engineering", "docs/roadmap"];
const missing = [];
for (const root of roots) {
  for (const name of fs.readdirSync(root)) {
    if (!name.endsWith(".md") || name.endsWith(".en.md")) continue;
    const companion = path.join(root, name.replace(/\.md$/, ".en.md"));
    if (!fs.existsSync(companion)) missing.push(companion);
  }
}
if (missing.length) {
  console.error(missing.join("\n"));
  process.exit(1);
}
console.log("All normative documents have English companions.");
NODE

node - <<'NODE'
const fs = require("fs");
const path = require("path");
const roots = [
  "README.md",
  "README.en.md",
  "docs/README.md",
  "docs/README.en.md",
  "docs/architecture",
  "docs/adr",
  "docs/engineering",
  "docs/roadmap",
];
const files = [];
for (const item of roots) {
  const stat = fs.statSync(item);
  if (stat.isFile()) files.push(item);
  else {
    for (const name of fs.readdirSync(item)) {
      if (name.endsWith(".md")) files.push(path.join(item, name));
    }
  }
}
const broken = [];
for (const file of files) {
  const body = fs.readFileSync(file, "utf8");
  for (const match of body.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    const raw = match[1];
    if (/^(https?:|mailto:|#)/.test(raw)) continue;
    const target = path.resolve(path.dirname(file), raw.split("#")[0]);
    if (!fs.existsSync(target)) broken.push(`${file} -> ${raw}`);
  }
}
if (broken.length) {
  console.error(broken.join("\n"));
  process.exit(1);
}
console.log("All relative links resolve.");
NODE
```

Expected: every command exits 0, all tests pass, audit is clean, all companions exist, and all relative links resolve.

- [ ] **Step 7: Mark Phase 1 complete only after the acceptance gate passes**

In `docs/roadmap/implementation-roadmap.md`, change the Phase 1 status:

```markdown
**状态：** Complete
```

In `docs/roadmap/implementation-roadmap.en.md`, change the Phase 1 status:

```markdown
**Status:** Complete
```

Re-run:

```bash
pnpm format:check
git diff --check
```

Expected: both checks exit 0.

- [ ] **Step 8: Commit CI and Phase 1 closure**

```bash
git add .github README.md README.en.md docs/README.md docs/README.en.md docs/engineering/handbook.md docs/engineering/handbook.en.md docs/engineering/dependency-maintenance.md docs/engineering/dependency-maintenance.en.md docs/roadmap/implementation-roadmap.md docs/roadmap/implementation-roadmap.en.md
git diff --cached --check
git commit -m "ci: complete repository foundation gates"
```

- [ ] **Step 9: Perform final fresh verification**

Run:

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
pnpm audit --prod
git status --short
git log --oneline -6
```

Expected:

- Every quality command exits 0.
- Vitest reports three passing tests.
- Playwright reports one passing Chromium/axe test.
- `git status --short` prints nothing.
- The four Phase 1 implementation commits appear in the recent log.
