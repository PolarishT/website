# Phase 2 Design System and Application Shell Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 建立 Product Atelier 视觉系统、低 JavaScript 应用外壳、中文主导首页、设计系统检查页，以及可重复验证的响应式、可访问性和性能基线。

**Architecture:** 保持单一 Next.js App Router 应用，按 `app/globals.css` 语义 token → `components/ui` 原语 → `components/shell` 与页面的单向依赖实施。Server Component 是默认边界，只有 MobileMenu 和 Next.js Error boundary 使用客户端状态；导航数据由 `lib/site-navigation.ts` 单源提供。

**Tech Stack:** Node.js 24.18.0, pnpm 11.17.0, Next.js 16.2.11, React 19.2.4, TypeScript 5, Tailwind CSS 4.3, Vitest 4.1, React Testing Library 16.3, Playwright 1.61, axe-core 4.12.

## Global Constraints

- 遵循[已批准的中文主规范](../specs/2026-07-25-design-system-application-shell-design.md)及其[英文伴随版本](../specs/2026-07-25-design-system-application-shell-design.en.md)；歧义以中文为准。
- 在维护者指定的 `main` 分支工作，不推送、不创建 Pull Request，也不等待远端 CI。
- 视觉方向固定为 Product Atelier，比例为 70% 专业、30% 活跃；中文为主，英文只作短标签或副标题。
- 浅色 canvas/surface/text/muted/border/accent/accent-text/focus 分别为 `#f7f2ed`、`#fffaf5`、`#282126`、`#6d6267`、`#cfc2b8`、`#d34d31`、`#a93620`、`#96311e`。
- 深色 canvas/surface/text/muted/border/accent/focus 分别为 `#181517`、`#242022`、`#f5ede7`、`#c8bcb5`、`#53494d`、`#ff8a70`、`#ff9a82`。
- Display 使用 Newsreader Latin variable subset 与系统中文宋体回退；Body 使用 Geist Sans；Mono 使用 Geist Mono。
- 动态时长只有 `160ms` 和 `240ms`；`prefers-reduced-motion: reduce` 下取消位移及非必要过渡。
- 不新增 UI、动画、图标、i18n、主题或客户端状态依赖；不实现 CMS、远端数据、详情路由、搜索或产品 API。
- 不虚构文章数、项目进度、客户、指标、个人履历或未确认事实；不创建未实现路由的链接。
- 所有新交互目标至少 `44 × 44px`；320px 至大屏不得出现页面级水平溢出。
- 使用 `apply_patch` 编辑仓库文件；每个提交只包含对应任务，并在提交前运行 `git diff --cached --check`。

---

## File Structure

### Create

- `components/ui/Container.tsx`：最大宽度和响应式水平留白。
- `components/ui/ButtonLink.tsx`：链接语义的 primary、secondary、quiet 与 disabled 表达。
- `components/ui/Surface.tsx`：语义表面、边框与可选实色偏移阴影。
- `components/ui/StatusPanel.tsx`：Loading、Empty、Error、Not Found 共用状态结构。
- `components/shell/SkipLink.tsx`：键盘直达主内容。
- `components/shell/MobileMenu.tsx`：唯一常规客户端状态。
- `components/shell/SiteHeader.tsx`：品牌、桌面导航与移动菜单容器。
- `components/shell/SiteFooter.tsx`：页脚信息和共享导航。
- `lib/site-navigation.ts`：导航名称与目标的单一来源。
- `app/loading.tsx`、`app/error.tsx`、`app/not-found.tsx`：路由状态。
- `app/design-system/page.tsx`：`noindex` 维护者视觉检查页。
- `tests/component/ui-primitives.test.tsx`：UI 原语公开行为。
- `tests/component/shell.test.tsx`：导航一致性与 MobileMenu 行为。
- `tests/component/route-states.test.tsx`：路由状态语义与操作。
- `tests/component/design-system.test.tsx`：检查页内容与 robots metadata。
- `tests/e2e/shell.spec.ts`：键盘与移动菜单。
- `tests/e2e/responsive.spec.ts`：三个代表性视口与水平溢出。
- `tests/e2e/preferences.spec.ts`：深色和 reduced-motion。
- `tests/e2e/design-system.spec.ts`：检查页 smoke 与 axe。
- `scripts/capture-phase-2-evidence.mjs`：生产模式截图和 Chrome 性能记录。
- `docs/visual-evidence/phase-2/*.png`：人工评审截图。
- `docs/performance/phase-2-baseline.json`：LCP、CLS、TBT 估算基线。

### Modify

- `app/globals.css`：唯一原始视觉 token、主题、焦点、基础组件状态。
- `app/layout.tsx`：Newsreader、SkipLink、Header、`main#main-content`、Footer。
- `app/page.tsx`：真实首页。
- `tests/unit/layout.test.tsx`：字体和外壳结构回归。
- `tests/component/home.test.tsx`：批准文案和链接。
- `tests/e2e/home.spec.ts`：真实首页 smoke 与 axe。
- `package.json`：生产证据命令。
- `docs/roadmap/implementation-roadmap.md` 与 `.en.md`：Phase 2 状态同步。

---

### Task 1: Establish Semantic Tokens and UI Primitives

**Files:**

- Create: `components/ui/Container.tsx`
- Create: `components/ui/ButtonLink.tsx`
- Create: `components/ui/Surface.tsx`
- Create: `components/ui/StatusPanel.tsx`
- Create: `tests/component/ui-primitives.test.tsx`
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`
- Modify: `tests/unit/layout.test.tsx`
- Modify: `docs/roadmap/implementation-roadmap.md`
- Modify: `docs/roadmap/implementation-roadmap.en.md`

**Interfaces:**

- Consumes: Tailwind CSS 4 import、Geist 与 Newsreader 字体变量、已批准的明暗色与 motion 值。
- Produces: `Container(props)`, `ButtonLink({ href, variant, disabled })`, `Surface({ as, shadow })`, `StatusPanel({ kind, eyebrow, title, description, actions })`，供全部后续任务使用。

- [ ] **Step 1: Write the failing primitive and font tests**

创建 `tests/component/ui-primitives.test.tsx`：

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { StatusPanel } from "@/components/ui/StatusPanel";
import { Surface } from "@/components/ui/Surface";

describe("UI primitives", () => {
  it("preserves link semantics and exposes variants", () => {
    const { rerender } = render(
      <ButtonLink href="/#engineering" variant="primary">
        浏览方向
      </ButtonLink>,
    );

    expect(screen.getByRole("link", { name: "浏览方向" })).toHaveAttribute(
      "href",
      "/#engineering",
    );
    expect(screen.getByRole("link", { name: "浏览方向" })).toHaveAttribute(
      "data-variant",
      "primary",
    );

    rerender(
      <ButtonLink href="/unavailable" disabled>
        暂不可用
      </ButtonLink>,
    );

    expect(screen.getByText("暂不可用")).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(screen.getByText("暂不可用")).not.toHaveAttribute("href");
  });

  it("renders containers and semantic surfaces without changing content", () => {
    render(
      <Container data-testid="container">
        <Surface as="article" shadow>
          可复用内容
        </Surface>
      </Container>,
    );

    expect(screen.getByTestId("container")).toHaveTextContent("可复用内容");
    expect(screen.getByRole("article")).toBeInTheDocument();
  });

  it.each([
    ["loading", "status"],
    ["empty", "region"],
    ["error", "alert"],
    ["not-found", "region"],
  ] as const)("gives %s status the expected semantic role", (kind, role) => {
    render(
      <StatusPanel
        kind={kind}
        eyebrow="状态"
        title={`${kind} title`}
        description={`${kind} description`}
      />,
    );

    expect(screen.getByRole(role, { name: `${kind} title` })).toBeInTheDocument();
  });
});
```

在 `tests/unit/layout.test.tsx` 的 `next/font/google` mock 中加入：

```tsx
Newsreader: () => ({ variable: "--font-newsreader" }),
```

并增加对 `RootLayout` 静态标记的断言，确认其包含 `--font-newsreader`。

- [ ] **Step 2: Run the primitive tests to verify RED**

Run:

```bash
pnpm test -- tests/component/ui-primitives.test.tsx tests/unit/layout.test.tsx
```

Expected: FAIL because `@/components/ui/*` modules do not exist and `RootLayout` has not yet loaded Newsreader.

- [ ] **Step 3: Implement the four UI primitives**

创建 `components/ui/Container.tsx`：

```tsx
import type { ComponentPropsWithoutRef } from "react";

export function Container({
  className = "",
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      className={`mx-auto w-full max-w-[var(--layout-container)] px-[var(--space-page-inline)] ${className}`.trim()}
      {...props}
    />
  );
}
```

创建 `components/ui/ButtonLink.tsx`：

```tsx
import type { ComponentPropsWithoutRef } from "react";

export type ButtonLinkVariant = "primary" | "secondary" | "quiet";

type AnchorProps = ComponentPropsWithoutRef<"a">;
type AnchorEventHandlerKey = Extract<keyof AnchorProps, `on${string}`>;

type ButtonLinkProps = Omit<AnchorProps, "href" | AnchorEventHandlerKey> & {
  href: string;
  variant?: ButtonLinkVariant;
  disabled?: boolean;
};

export function ButtonLink({
  href,
  variant = "primary",
  disabled = false,
  className = "",
  ...props
}: ButtonLinkProps) {
  return (
    <a
      {...props}
      href={disabled ? undefined : href}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : props.tabIndex}
      data-variant={variant}
      className={`button-link button-link--${variant} ${className}`.trim()}
    />
  );
}
```

创建 `components/ui/Surface.tsx`：

```tsx
import type { HTMLAttributes } from "react";

type SurfaceElement = "article" | "div" | "section";

type SurfaceProps = HTMLAttributes<HTMLElement> & {
  as?: SurfaceElement;
  shadow?: boolean;
};

export function Surface({
  as: Element = "div",
  shadow = false,
  className = "",
  ...props
}: SurfaceProps) {
  return (
    <Element
      className={`rounded-[var(--radius-surface)] border border-border bg-surface ${
        shadow ? "surface--shadow" : ""
      } ${className}`.trim()}
      {...props}
    />
  );
}
```

创建 `components/ui/StatusPanel.tsx`：

```tsx
import { useId, type ReactNode } from "react";
import { Surface } from "@/components/ui/Surface";

export type StatusKind = "loading" | "empty" | "error" | "not-found";

type StatusPanelProps = {
  kind: StatusKind;
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
  headingLevel?: 1 | 2 | 3;
};

const roleByKind = {
  loading: "status",
  empty: "region",
  error: "alert",
  "not-found": "region",
} as const;

export function StatusPanel({
  kind,
  eyebrow,
  title,
  description,
  actions,
  headingLevel = 1,
}: StatusPanelProps) {
  const headingId = useId();
  const Heading = {
    1: "h1",
    2: "h2",
    3: "h3",
  }[headingLevel];

  return (
    <Surface
      as="section"
      shadow
      role={roleByKind[kind]}
      aria-labelledby={headingId}
      aria-live={kind === "loading" ? "polite" : undefined}
      className="status-panel"
    >
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent-text">
        {eyebrow}
      </p>
      <Heading id={headingId} className="font-display text-4xl leading-tight">
        {title}
      </Heading>
      <p className="max-w-[60ch] text-base leading-7 text-muted">
        {description}
      </p>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </Surface>
  );
}
```

- [ ] **Step 4: Load Newsreader in the pre-shell RootLayout**

在 `app/layout.tsx` 中从 `next/font/google` 导入 `Newsreader`，并创建：

```tsx
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
});
```

将 `newsreader.variable` 加到现有 `<html>` 的 `className`，保留当前 pre-shell 布局结构。

- [ ] **Step 5: Replace the global visual foundation**

将 `app/globals.css` 完整替换为：

```css
@import "tailwindcss";

:root {
  --palette-light-canvas: #f7f2ed;
  --palette-light-surface: #fffaf5;
  --palette-light-text: #282126;
  --palette-light-muted: #6d6267;
  --palette-light-border: #cfc2b8;
  --palette-light-accent: #d34d31;
  --palette-light-accent-text: #a93620;
  --palette-light-focus: #96311e;
  --palette-dark-canvas: #181517;
  --palette-dark-surface: #242022;
  --palette-dark-text: #f5ede7;
  --palette-dark-muted: #c8bcb5;
  --palette-dark-border: #53494d;
  --palette-dark-accent: #ff8a70;
  --palette-dark-focus: #ff9a82;

  --canvas: var(--palette-light-canvas);
  --surface: var(--palette-light-surface);
  --text: var(--palette-light-text);
  --muted: var(--palette-light-muted);
  --border: var(--palette-light-border);
  --accent: var(--palette-light-accent);
  --accent-text: var(--palette-light-accent-text);
  --focus: var(--palette-light-focus);

  --space-page-inline: clamp(1rem, 4vw, 3rem);
  --space-section: clamp(4.5rem, 9vw, 8rem);
  --space-cluster: clamp(1rem, 2vw, 1.5rem);
  --space-control: 0.75rem;
  --layout-container: 80rem;
  --measure-body: 70ch;
  --header-offset: 7rem;
  --radius-surface: 1rem;
  --radius-control: 999px;
  --shadow-offset: 3px 3px 0 var(--border);
  --motion-fast: 160ms;
  --motion-layout: 240ms;
  color-scheme: light;
}

@theme inline {
  --color-canvas: var(--canvas);
  --color-surface: var(--surface);
  --color-foreground: var(--text);
  --color-muted: var(--muted);
  --color-border: var(--border);
  --color-accent: var(--accent);
  --color-accent-text: var(--accent-text);
  --color-focus: var(--focus);
  --font-sans: var(--font-geist-sans), "PingFang SC", "Microsoft YaHei",
    sans-serif;
  --font-display: var(--font-newsreader), "Songti SC", "STSong", serif;
  --font-mono: var(--font-geist-mono), monospace;
}

@media (prefers-color-scheme: dark) {
  :root {
    --canvas: var(--palette-dark-canvas);
    --surface: var(--palette-dark-surface);
    --text: var(--palette-dark-text);
    --muted: var(--palette-dark-muted);
    --border: var(--palette-dark-border);
    --accent: var(--palette-dark-accent);
    --accent-text: var(--palette-dark-accent);
    --focus: var(--palette-dark-focus);
    color-scheme: dark;
  }
}

* {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
  background: var(--canvas);
}

body {
  min-width: 20rem;
  background: var(--canvas);
  color: var(--text);
  font-family: var(--font-geist-sans), "PingFang SC", "Microsoft YaHei",
    sans-serif;
}

::selection {
  background: var(--accent);
  color: var(--palette-light-surface);
}

:where(a, button):focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

:where(a, button) {
  -webkit-tap-highlight-color: transparent;
}

[id] {
  scroll-margin-top: var(--header-offset);
}

.surface--shadow {
  box-shadow: var(--shadow-offset);
}

.button-link {
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border);
  border-radius: var(--radius-control);
  padding: 0.7rem 1.15rem;
  font-weight: 650;
  line-height: 1;
  text-decoration: none;
  transition:
    color var(--motion-fast) ease,
    background-color var(--motion-fast) ease,
    border-color var(--motion-fast) ease,
    transform var(--motion-fast) ease;
}

.button-link:hover:not([aria-disabled="true"]) {
  transform: translate(-1px, -1px);
}

.button-link--primary {
  border-color: var(--text);
  background: var(--text);
  color: var(--canvas);
}

.button-link--secondary {
  background: var(--surface);
  color: var(--text);
}

.button-link--quiet {
  border-color: transparent;
  color: var(--accent-text);
}

.button-link[aria-disabled="true"] {
  cursor: not-allowed;
  opacity: 0.5;
}

.status-panel {
  display: grid;
  gap: 1rem;
  width: min(100%, 48rem);
  padding: clamp(1.5rem, 5vw, 3rem);
}

@keyframes mobile-menu-in {
  from {
    opacity: 0;
    transform: translateY(-0.375rem);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.mobile-menu {
  animation: mobile-menu-in var(--motion-layout) ease-out both;
}

.theme-preview--light {
  --canvas: var(--palette-light-canvas);
  --surface: var(--palette-light-surface);
  --text: var(--palette-light-text);
  --muted: var(--palette-light-muted);
  --border: var(--palette-light-border);
  --accent: var(--palette-light-accent);
  --accent-text: var(--palette-light-accent-text);
  --focus: var(--palette-light-focus);
  color-scheme: light;
}

.theme-preview--dark {
  --canvas: var(--palette-dark-canvas);
  --surface: var(--palette-dark-surface);
  --text: var(--palette-dark-text);
  --muted: var(--palette-dark-muted);
  --border: var(--palette-dark-border);
  --accent: var(--palette-dark-accent);
  --accent-text: var(--palette-dark-accent);
  --focus: var(--palette-dark-focus);
  color-scheme: dark;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  *,
  *::before,
  *::after {
    animation-duration: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
    transition-duration: 0s !important;
  }

  .button-link:hover {
    transform: none;
  }

  .mobile-menu {
    animation: none;
    transform: none;
  }
}
```

- [ ] **Step 6: Mark Phase 2 active in both Roadmaps**

在中文 Roadmap 的 Phase 2 下将：

```markdown
**状态：** Not started
```

改为：

```markdown
**状态：** In progress
```

在英文 Roadmap 的 Phase 2 下将：

```markdown
**Status:** Not started
```

改为：

```markdown
**Status:** In progress
```

- [ ] **Step 7: Verify GREEN and the token boundary**

Run:

```bash
pnpm exec prettier --write app/globals.css app/layout.tsx components/ui tests/component/ui-primitives.test.tsx tests/unit/layout.test.tsx
pnpm test -- tests/component/ui-primitives.test.tsx tests/unit/layout.test.tsx
pnpm lint
pnpm typecheck
rg -n '#[0-9a-fA-F]{3,8}' components/ui --glob '*.tsx'
git diff --check
```

Expected:

- Primitive and layout tests、lint、typecheck、diff check exit 0。
- Hex scan has no output in the new UI primitives. The starter page is replaced in Task 4, where the scan expands to all application TSX.

- [ ] **Step 8: Commit the visual foundation**

```bash
git add app/globals.css app/layout.tsx components/ui tests/component/ui-primitives.test.tsx tests/unit/layout.test.tsx docs/roadmap/implementation-roadmap.md docs/roadmap/implementation-roadmap.en.md
git diff --cached --check
git commit -m "feat: establish design tokens and ui primitives"
```

---

### Task 2: Add the Accessible Application Shell

**Files:**

- Create: `lib/site-navigation.ts`
- Create: `components/shell/SkipLink.tsx`
- Create: `components/shell/MobileMenu.tsx`
- Create: `components/shell/SiteHeader.tsx`
- Create: `components/shell/SiteFooter.tsx`
- Create: `tests/component/shell.test.tsx`
- Modify: `app/layout.tsx`
- Modify: `tests/unit/layout.test.tsx`

**Interfaces:**

- Consumes: `Container` from Task 1 and the semantic token classes.
- Produces: `siteNavigation`, `SkipLink`, `MobileMenu`, `SiteHeader`, `SiteFooter`, and the stable `SkipLink → SiteHeader → main#main-content → SiteFooter` layout contract.

- [ ] **Step 1: Write failing shell interaction tests**

创建 `tests/component/shell.test.tsx`：

```tsx
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MobileMenu } from "@/components/shell/MobileMenu";
import { SiteFooter } from "@/components/shell/SiteFooter";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { siteNavigation } from "@/lib/site-navigation";

describe("application shell", () => {
  it("keeps header and footer navigation aligned with the shared source", () => {
    render(
      <>
        <SiteHeader />
        <SiteFooter />
      </>,
    );

    const primary = screen.getByRole("navigation", { name: "主导航" });
    const footer = screen.getByRole("navigation", { name: "页脚导航" });

    for (const item of siteNavigation) {
      expect(within(primary).getByRole("link", { name: item.label })).toHaveAttribute(
        "href",
        item.href,
      );
      expect(within(footer).getByRole("link", { name: item.label })).toHaveAttribute(
        "href",
        item.href,
      );
    }
  });

  it("closes the mobile menu on Escape and restores trigger focus", () => {
    render(<MobileMenu items={siteNavigation} />);

    const trigger = screen.getByRole("button", { name: "打开导航" });
    fireEvent.click(trigger);

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("navigation", { name: "移动导航" })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });

    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("navigation", { name: "移动导航" })).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("closes the mobile menu on a second click or navigation selection", () => {
    render(<MobileMenu items={siteNavigation} />);

    const trigger = screen.getByRole("button", { name: "打开导航" });
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "关闭导航" }));
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("link", { name: "工程" }));
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
```

- [ ] **Step 2: Run shell tests to verify RED**

Run:

```bash
pnpm test -- tests/component/shell.test.tsx
```

Expected: FAIL because shell and navigation modules do not exist.

- [ ] **Step 3: Add the shared navigation source**

创建 `lib/site-navigation.ts`：

```ts
export const siteNavigation = [
  { label: "工程", englishLabel: "Engineering", href: "/#engineering" },
  { label: "研究", englishLabel: "Research", href: "/#research" },
  { label: "产品", englishLabel: "Products", href: "/#products" },
  { label: "关于", englishLabel: "About", href: "/#about" },
] as const;

export type SiteNavigationItem = (typeof siteNavigation)[number];
```

- [ ] **Step 4: Implement SkipLink and MobileMenu**

创建 `components/shell/SkipLink.tsx`：

```tsx
export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="fixed left-4 top-3 z-[100] -translate-y-24 rounded-full bg-foreground px-4 py-3 font-semibold text-canvas transition-transform focus:translate-y-0"
    >
      跳到主要内容
    </a>
  );
}
```

创建 `components/shell/MobileMenu.tsx`：

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import type { SiteNavigationItem } from "@/lib/site-navigation";

type MobileMenuProps = {
  items: readonly SiteNavigationItem[];
};

export function MobileMenu({ items }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <div className="relative md:hidden">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-navigation"
        aria-label={open ? "关闭导航" : "打开导航"}
        className="grid min-h-11 min-w-11 place-items-center rounded-full border border-border bg-surface font-mono text-xs"
        onClick={() => setOpen((current) => !current)}
      >
        {open ? "关闭" : "菜单"}
      </button>
      {open ? (
        <nav
          id="mobile-navigation"
          aria-label="移动导航"
          className="mobile-menu absolute right-0 top-[calc(100%+0.75rem)] w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-border bg-surface p-2 shadow-[var(--shadow-offset)]"
        >
          <ul className="grid gap-1">
            {items.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="flex min-h-11 items-center justify-between rounded-xl px-4 py-2 hover:bg-canvas"
                  onClick={() => setOpen(false)}
                >
                  <span>{item.label}</span>
                  <span aria-hidden="true" className="font-mono text-xs text-muted">
                    {item.englishLabel}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
```

- [ ] **Step 5: Implement SiteHeader and SiteFooter**

创建 `components/shell/SiteHeader.tsx`：

```tsx
import { Container } from "@/components/ui/Container";
import { MobileMenu } from "@/components/shell/MobileMenu";
import { siteNavigation } from "@/lib/site-navigation";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 py-3">
      <Container>
        <div className="relative flex min-h-14 items-center justify-between rounded-full border border-border bg-surface px-3 shadow-[var(--shadow-offset)] sm:px-5">
          <a
            href="/"
            aria-label="Polaris 首页"
            className="flex min-h-11 items-center gap-2 rounded-full px-2"
          >
            <span aria-hidden="true" className="size-2.5 rounded-full bg-accent" />
            <span className="font-mono text-sm font-semibold tracking-[0.14em]">
              POLARIS
            </span>
          </a>
          <nav aria-label="主导航" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {siteNavigation.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-label={item.label}
                    className="flex min-h-11 items-center rounded-full px-4 text-sm font-medium hover:bg-canvas"
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className="ml-1 hidden font-mono text-[0.68rem] text-muted lg:inline"
                    >
                      / {item.englishLabel}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <MobileMenu items={siteNavigation} />
        </div>
      </Container>
    </header>
  );
}
```

创建 `components/shell/SiteFooter.tsx`：

```tsx
import { Container } from "@/components/ui/Container";
import { siteNavigation } from "@/lib/site-navigation";

export function SiteFooter() {
  return (
    <footer className="border-t border-border py-10">
      <Container className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="font-mono text-sm font-semibold tracking-[0.14em]">POLARIS</p>
          <p className="max-w-md text-sm leading-6 text-muted">
            工程、研究与产品的持续构建记录。
            <span lang="en" className="ml-1">
              Engineering, research, and products in progress.
            </span>
          </p>
        </div>
        <nav aria-label="页脚导航">
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {siteNavigation.map((item) => (
              <li key={item.href}>
                <a
                  aria-label={item.label}
                  className="inline-flex min-h-11 items-center text-sm text-muted hover:text-foreground"
                  href={item.href}
                >
                  {item.label}
                  <span aria-hidden="true"> / {item.englishLabel}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </footer>
  );
}
```

- [ ] **Step 6: Write the failing RootLayout contract**

将 `tests/unit/layout.test.tsx` 完整替换为：

```tsx
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/font/google", () => ({
  Geist: () => ({ variable: "--font-geist-sans" }),
  Geist_Mono: () => ({ variable: "--font-geist-mono" }),
  Newsreader: () => ({ variable: "--font-newsreader" }),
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

  it("uses Chinese and renders the stable shell in document order", () => {
    const markup = renderToStaticMarkup(<RootLayout>page-content</RootLayout>);

    expect(markup).toContain('<html lang="zh-CN"');
    const skip = markup.indexOf('href="#main-content"');
    const header = markup.indexOf("<header");
    const main = markup.indexOf('<main id="main-content"');
    const content = markup.indexOf("page-content");
    const footer = markup.indexOf("<footer");
    const analytics = markup.indexOf('data-testid="analytics"');

    expect(skip).toBeGreaterThan(-1);
    expect(skip).toBeLessThan(header);
    expect(header).toBeLessThan(main);
    expect(main).toBeLessThan(content);
    expect(content).toBeLessThan(footer);
    expect(footer).toBeLessThan(analytics);
  });
});
```

Run:

```bash
pnpm test -- tests/unit/layout.test.tsx
```

Expected: FAIL because RootLayout does not yet render the approved shell contract.

- [ ] **Step 7: Integrate fonts and the shell in RootLayout**

将 `app/layout.tsx` 完整替换为：

```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SiteFooter } from "@/components/shell/SiteFooter";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { SkipLink } from "@/components/shell/SkipLink";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Polaris｜工程、研究与产品",
  description: "Polaris 的个人技术平台，记录工程实践、研究探索与产品构建。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SkipLink />
        <SiteHeader />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-[-3px]"
        >
          {children}
        </main>
        <SiteFooter />
        <Analytics />
      </body>
    </html>
  );
}
```

- [ ] **Step 8: Verify shell GREEN**

Run:

```bash
pnpm exec prettier --write app/layout.tsx components/shell lib/site-navigation.ts tests/component/shell.test.tsx tests/unit/layout.test.tsx
pnpm test -- tests/component/shell.test.tsx tests/unit/layout.test.tsx
pnpm lint
pnpm typecheck
git diff --check
```

Expected: 5 tests pass; lint、typecheck、diff check exit 0.

- [ ] **Step 9: Commit the application shell**

```bash
git add app/layout.tsx components/shell lib/site-navigation.ts tests/component/shell.test.tsx tests/unit/layout.test.tsx
git diff --cached --check
git commit -m "feat: add accessible application shell"
```

---

### Task 3: Add Safe Route States

**Files:**

- Create: `app/loading.tsx`
- Create: `app/error.tsx`
- Create: `app/not-found.tsx`
- Create: `tests/component/route-states.test.tsx`

**Interfaces:**

- Consumes: `StatusPanel` and `ButtonLink` from Task 1.
- Produces: Next.js route-level Loading, Error, and Not Found behavior plus the reusable Empty state already exposed by `StatusPanel`.

- [ ] **Step 1: Write failing route-state tests**

创建 `tests/component/route-states.test.tsx`：

```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ErrorPage from "@/app/error";
import Loading from "@/app/loading";
import NotFound from "@/app/not-found";

describe("route states", () => {
  it("announces loading without an invented percentage", () => {
    render(<Loading />);

    expect(
      screen.getByRole("status", { name: "正在整理页面" }),
    ).toHaveTextContent("请稍候");
    expect(screen.getByRole("status")).not.toHaveTextContent("%");
  });

  it("shows safe error actions without exposing the exception", () => {
    const reset = vi.fn();
    render(<ErrorPage error={new Error("secret stack detail")} reset={reset} />);

    expect(screen.getByRole("alert", { name: "页面暂时无法完成" })).not.toHaveTextContent(
      "secret stack detail",
    );
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(reset).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "返回首页" })).toHaveAttribute("href", "/");
  });

  it("offers a clear return path for unknown routes", () => {
    render(<NotFound />);

    expect(
      screen.getByRole("region", { name: "没有找到这个页面" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "返回首页" })).toHaveAttribute("href", "/");
  });
});
```

- [ ] **Step 2: Run route-state tests to verify RED**

Run:

```bash
pnpm test -- tests/component/route-states.test.tsx
```

Expected: FAIL because the three route-state modules do not exist.

- [ ] **Step 3: Implement Loading, Error, and Not Found**

创建 `app/loading.tsx`：

```tsx
import { Container } from "@/components/ui/Container";
import { StatusPanel } from "@/components/ui/StatusPanel";

export default function Loading() {
  return (
    <Container className="grid min-h-[60vh] place-items-center py-[var(--space-section)]">
      <StatusPanel
        kind="loading"
        eyebrow="Loading"
        title="正在整理页面"
        description="内容正在准备，请稍候。"
      />
    </Container>
  );
}
```

创建 `app/error.tsx`：

```tsx
"use client";

import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { StatusPanel } from "@/components/ui/StatusPanel";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ reset }: ErrorPageProps) {
  return (
    <Container className="grid min-h-[60vh] place-items-center py-[var(--space-section)]">
      <StatusPanel
        kind="error"
        eyebrow="Error"
        title="页面暂时无法完成"
        description="这次加载没有成功。你可以重试，或先返回首页。"
        actions={
          <>
            <button
              type="button"
              className="button-link button-link--primary"
              onClick={reset}
            >
              重试
            </button>
            <ButtonLink href="/" variant="secondary">
              返回首页
            </ButtonLink>
          </>
        }
      />
    </Container>
  );
}
```

创建 `app/not-found.tsx`：

```tsx
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { StatusPanel } from "@/components/ui/StatusPanel";

export default function NotFound() {
  return (
    <Container className="grid min-h-[60vh] place-items-center py-[var(--space-section)]">
      <StatusPanel
        kind="not-found"
        eyebrow="404 / Not Found"
        title="没有找到这个页面"
        description="这个地址可能已经变化，或它还没有成为公开页面。"
        actions={<ButtonLink href="/">返回首页</ButtonLink>}
      />
    </Container>
  );
}
```

- [ ] **Step 4: Verify route-state GREEN**

Run:

```bash
pnpm exec prettier --write app/loading.tsx app/error.tsx app/not-found.tsx tests/component/route-states.test.tsx
pnpm test -- tests/component/route-states.test.tsx
pnpm lint
pnpm typecheck
git diff --check
```

Expected: 3 tests pass and all static checks exit 0.

- [ ] **Step 5: Commit route states**

```bash
git add app/loading.tsx app/error.tsx app/not-found.tsx tests/component/route-states.test.tsx
git diff --cached --check
git commit -m "feat: add safe application route states"
```

---

### Task 4: Build the Chinese-Primary Platform Home Page

**Files:**

- Modify: `tests/component/home.test.tsx`
- Modify: `app/page.tsx`

**Interfaces:**

- Consumes: `Container`, `ButtonLink`, `Surface`, and shell anchor targets.
- Produces: a truthful home page with Hero, Engineering, Research, Products, Currently Building, and About sections.

- [ ] **Step 1: Replace starter tests with approved content tests**

将 `tests/component/home.test.tsx` 完整替换为：

```tsx
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";

describe("Home", () => {
  it("presents the approved Chinese title and English supporting line", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "把复杂想法，做成可用系统。",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Ideas into working form.")).toHaveAttribute(
      "lang",
      "en",
    );
    expect(screen.getByRole("link", { name: "浏览方向" })).toHaveAttribute(
      "href",
      "#directions",
    );
    expect(screen.getByRole("link", { name: "查看 GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/PolarishT",
    );
  });

  it("renders three truthful domain cards with foundation status", () => {
    render(<Home />);
    const directions = screen.getByRole("region", { name: "三个方向" });

    for (const name of ["工程", "研究", "产品"]) {
      expect(within(directions).getByRole("heading", { name })).toBeInTheDocument();
    }
    expect(within(directions).getAllByText("基础建设中 / Foundation")).toHaveLength(3);
  });

  it("names current products without creating detail links", () => {
    render(<Home />);
    const building = screen.getByRole("region", { name: "正在构建" });

    expect(within(building).getByText("RAG 企业知识助手")).toBeInTheDocument();
    expect(within(building).getByText("Sales Agent")).toBeInTheDocument();
    expect(within(building).queryAllByRole("link")).toHaveLength(0);
  });
});
```

- [ ] **Step 2: Run home tests to verify RED**

Run:

```bash
pnpm test -- tests/component/home.test.tsx
```

Expected: FAIL because the starter page does not contain any approved home-page content.

- [ ] **Step 3: Implement the home page**

将 `app/page.tsx` 完整替换为：

```tsx
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { Surface } from "@/components/ui/Surface";

const domains = [
  {
    id: "engineering",
    index: "01",
    title: "工程",
    englishTitle: "Engineering",
    description: "架构、可靠性、开发工具与可复用实践。",
  },
  {
    id: "research",
    index: "02",
    title: "研究",
    englishTitle: "Research",
    description: "智能系统的问题、实验、证据与阶段性结论。",
  },
  {
    id: "products",
    index: "03",
    title: "产品",
    englishTitle: "Products",
    description: "将研究与工程判断转化为可使用、可演进的软件。",
  },
] as const;

const products = [
  {
    name: "RAG 企业知识助手",
    englishName: "Enterprise Knowledge Assistant",
    description: "面向企业知识检索与可信回答的独立产品方向。",
  },
  {
    name: "Sales Agent",
    englishName: "销售智能体",
    description: "面向销售工作流理解与辅助执行的独立产品方向。",
  },
] as const;

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden py-[var(--space-section)]">
        <Container className="relative grid gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)] lg:items-end">
          <div className="space-y-8">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent-text">
              Polaris / Personal Technology Platform
            </p>
            <div className="space-y-4">
              <h1 className="max-w-[12ch] font-display text-[clamp(3.25rem,9vw,7.5rem)] leading-[0.92] tracking-[-0.035em]">
                把复杂想法，
                <span className="text-accent-text">做成可用系统。</span>
              </h1>
              <p lang="en" className="font-display text-2xl italic text-muted sm:text-3xl">
                Ideas into working form.
              </p>
            </div>
            <p className="max-w-[62ch] text-lg leading-8 text-muted">
              Polaris 围绕工程实践、智能系统研究与产品构建持续演进，
              记录从问题判断到可用软件的过程。
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="#directions">浏览方向</ButtonLink>
              <ButtonLink
                href="https://github.com/PolarishT"
                variant="secondary"
              >
                查看 GitHub
              </ButtonLink>
            </div>
          </div>
          <Surface shadow className="relative min-h-72 overflow-hidden p-6">
            <div
              aria-hidden="true"
              className="absolute -right-12 -top-12 size-44 rounded-full border-[18px] border-accent"
            />
            <div
              aria-hidden="true"
              className="absolute bottom-10 left-8 h-24 w-40 border border-border bg-canvas shadow-[var(--shadow-offset)]"
            />
            <p className="absolute bottom-6 right-6 max-w-40 text-right font-mono text-xs leading-5 text-muted">
              SYSTEMS / EVIDENCE / WORKING FORM
            </p>
          </Surface>
        </Container>
      </section>

      <section
        id="directions"
        aria-labelledby="directions-title"
        className="border-y border-border py-[var(--space-section)]"
      >
        <Container>
          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent-text">
                Platform Directions
              </p>
              <h2 id="directions-title" className="mt-3 font-display text-4xl sm:text-5xl">
                三个方向
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-muted">
              不急于堆叠内容，先建立可以长期承载判断、证据和产品的软件基础。
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {domains.map((domain) => (
              <Surface
                key={domain.id}
                as="article"
                shadow
                id={domain.id}
                className="flex min-h-72 flex-col justify-between p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="font-mono text-xs text-muted">{domain.index}</span>
                  <span className="rounded-full border border-border px-3 py-1 font-mono text-[0.68rem] text-muted">
                    基础建设中 / Foundation
                  </span>
                </div>
                <div>
                  <p lang="en" className="mb-2 font-display italic text-muted">
                    {domain.englishTitle}
                  </p>
                  <h3 className="font-display text-4xl">{domain.title}</h3>
                  <p className="mt-4 leading-7 text-muted">{domain.description}</p>
                </div>
              </Surface>
            ))}
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="building-title"
        className="py-[var(--space-section)]"
      >
        <Container>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent-text">
            In the Workshop
          </p>
          <h2 id="building-title" className="mt-3 font-display text-4xl sm:text-5xl">
            正在构建
          </h2>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {products.map((product) => (
              <Surface key={product.name} as="article" className="p-6 sm:p-8">
                <p className="font-mono text-xs text-muted">{product.englishName}</p>
                <h3 className="mt-4 font-display text-3xl">{product.name}</h3>
                <p className="mt-4 max-w-[52ch] leading-7 text-muted">
                  {product.description}
                </p>
                <p className="mt-8 border-t border-border pt-4 font-mono text-xs text-accent-text">
                  独立产品边界 / Independent product boundary
                </p>
              </Surface>
            ))}
          </div>
        </Container>
      </section>

      <section
        id="about"
        aria-labelledby="about-title"
        className="border-t border-border py-[var(--space-section)]"
      >
        <Container className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent-text">
              About
            </p>
            <h2 id="about-title" className="mt-3 font-display text-4xl sm:text-5xl">
              关于 Polaris
            </h2>
          </div>
          <div className="space-y-6">
            <p className="max-w-[68ch] text-xl leading-9">
              Polaris 是一个持续演进的个人技术平台，而不是传统博客。
              它让工程实践、研究证据与产品判断在同一套系统中形成联系。
            </p>
            <ButtonLink
              href="https://github.com/PolarishT"
              variant="quiet"
            >
              在 GitHub 查看公开工作
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
```

- [ ] **Step 4: Verify home-page GREEN**

Run:

```bash
pnpm exec prettier --write app/page.tsx tests/component/home.test.tsx
pnpm test -- tests/component/home.test.tsx
pnpm lint
pnpm typecheck
rg -n '#[0-9a-fA-F]{3,8}' components app --glob '*.tsx'
git diff --check
```

Expected: 3 home tests pass, all static checks exit 0, and the full TSX hex scan has no output.

- [ ] **Step 5: Commit the real home page**

```bash
git add app/page.tsx tests/component/home.test.tsx
git diff --cached --check
git commit -m "feat: build platform home page"
```

---

### Task 5: Add the Maintainer Design-System Page

**Files:**

- Create: `tests/component/design-system.test.tsx`
- Create: `app/design-system/page.tsx`

**Interfaces:**

- Consumes: all Task 1 UI primitives and global light/dark sample scopes.
- Produces: a `noindex` `/design-system` route that visibly documents tokens, typography, component variants, Header language, and all four status kinds.

- [ ] **Step 1: Write the failing design-system test**

创建 `tests/component/design-system.test.tsx`：

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import DesignSystemPage, { metadata } from "@/app/design-system/page";

describe("DesignSystemPage", () => {
  it("is excluded from indexing", () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });

  it("shows tokens, components, themes, and all state examples", () => {
    render(<DesignSystemPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "设计系统检查页" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Light / Warm Paper")).toBeInTheDocument();
    expect(screen.getByText("Dark / Deep Ink")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "主要操作" })).toHaveAttribute(
      "data-variant",
      "primary",
    );
    expect(screen.getByRole("status", { name: "正在整理页面" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "这里还没有内容" })).toBeInTheDocument();
    expect(screen.getByRole("alert", { name: "页面暂时无法完成" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "没有找到这个页面" })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run design-system test to verify RED**

Run:

```bash
pnpm test -- tests/component/design-system.test.tsx
```

Expected: FAIL because `app/design-system/page.tsx` does not exist.

- [ ] **Step 3: Implement the design-system page**

创建 `app/design-system/page.tsx`：

```tsx
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { StatusPanel } from "@/components/ui/StatusPanel";
import { Surface } from "@/components/ui/Surface";

export const metadata: Metadata = {
  title: "设计系统检查页｜Polaris",
  robots: { index: false, follow: false },
};

const colorTokens = [
  "canvas",
  "surface",
  "text",
  "muted",
  "border",
  "accent",
  "accent-text",
  "focus",
] as const;

const tokenClass = {
  canvas: "bg-canvas",
  surface: "bg-surface",
  text: "bg-foreground",
  muted: "bg-muted",
  border: "bg-border",
  accent: "bg-accent",
  "accent-text": "bg-accent-text",
  focus: "bg-focus",
} as const;

export default function DesignSystemPage() {
  return (
    <Container className="space-y-[var(--space-section)] py-[var(--space-section)]">
      <header className="max-w-3xl space-y-5">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent-text">
          Internal Reference / No Index
        </p>
        <h1 className="font-display text-[clamp(3rem,8vw,6rem)] leading-none">
          设计系统检查页
        </h1>
        <p className="text-lg leading-8 text-muted">
          用于检查 Polaris 的语义 token、排版、组件状态与应用外壳语言。
        </p>
      </header>

      <section aria-labelledby="themes-title" className="space-y-6">
        <h2 id="themes-title" className="font-display text-4xl">
          颜色与主题
        </h2>
        <div className="grid gap-5 lg:grid-cols-2">
          {[
            ["theme-preview--light", "Light / Warm Paper"],
            ["theme-preview--dark", "Dark / Deep Ink"],
          ].map(([themeClass, label]) => (
            <div
              key={label}
              className={`${themeClass} rounded-[var(--radius-surface)] border border-border bg-canvas p-6 text-foreground`}
            >
              <p className="mb-5 font-mono text-xs">{label}</p>
              <div className="grid grid-cols-4 gap-3">
                {colorTokens.map((token) => (
                  <div key={token} className="space-y-2">
                    <div
                      aria-hidden="true"
                      className={`aspect-square rounded-xl border border-border ${tokenClass[token]}`}
                    />
                    <p className="break-all font-mono text-[0.68rem] text-muted">
                      {token}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="type-title" className="space-y-6">
        <h2 id="type-title" className="font-display text-4xl">
          排版
        </h2>
        <Surface className="space-y-8 p-6 sm:p-8">
          <div>
            <p className="font-mono text-xs text-muted">Display / Newsreader</p>
            <p className="mt-2 font-display text-5xl">复杂想法，可用系统。</p>
          </div>
          <div>
            <p className="font-mono text-xs text-muted">Body / Geist Sans</p>
            <p className="mt-2 max-w-[68ch] leading-7">
              正文优先保证中文阅读密度、清晰层级和稳定行长。
            </p>
          </div>
          <div>
            <p className="font-mono text-xs text-muted">Mono / Geist Mono</p>
            <p className="mt-2 font-mono">STATUS-02 / FOUNDATION / 160MS</p>
          </div>
        </Surface>
      </section>

      <section aria-labelledby="components-title" className="space-y-6">
        <h2 id="components-title" className="font-display text-4xl">
          控件与表面
        </h2>
        <Surface className="space-y-8 p-6 sm:p-8">
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="#components-title">主要操作</ButtonLink>
            <ButtonLink href="#components-title" variant="secondary">
              次要操作
            </ButtonLink>
            <ButtonLink href="#components-title" variant="quiet">
              安静操作
            </ButtonLink>
            <ButtonLink href="#components-title" disabled>
              不可用
            </ButtonLink>
          </div>
          <div className="rounded-full border border-border bg-surface p-3 shadow-[var(--shadow-offset)]">
            <div className="flex min-h-11 items-center justify-between gap-4 px-2">
              <span className="font-mono text-sm tracking-[0.14em]">POLARIS</span>
              <span className="text-sm text-muted">胶囊 Header / Capsule Header</span>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Surface className="p-6">标准 Surface</Surface>
            <Surface shadow className="p-6">
              Offset Shadow Surface
            </Surface>
          </div>
          <dl className="grid gap-4 font-mono text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div><dt className="text-muted">Spacing</dt><dd>4px base</dd></div>
            <div><dt className="text-muted">Radius</dt><dd>14–16px / pill</dd></div>
            <div><dt className="text-muted">Shadow</dt><dd>3px solid offset</dd></div>
            <div><dt className="text-muted">Motion</dt><dd>160ms / 240ms</dd></div>
          </dl>
        </Surface>
      </section>

      <section aria-labelledby="states-title" className="space-y-6">
        <h2 id="states-title" className="font-display text-4xl">
          基础状态
        </h2>
        <div className="grid gap-6">
          <StatusPanel
            kind="loading"
            eyebrow="Loading"
            title="正在整理页面"
            description="内容正在准备，请稍候。"
            headingLevel={3}
          />
          <StatusPanel
            kind="empty"
            eyebrow="Empty"
            title="这里还没有内容"
            description="结构已经准备好，内容会在有真实材料时进入。"
            headingLevel={3}
          />
          <StatusPanel
            kind="error"
            eyebrow="Error"
            title="页面暂时无法完成"
            description="提供安全说明、重试和返回路径，不暴露异常细节。"
            headingLevel={3}
            actions={<ButtonLink href="#states-title">重试示例</ButtonLink>}
          />
          <StatusPanel
            kind="not-found"
            eyebrow="404 / Not Found"
            title="没有找到这个页面"
            description="未知地址应明确说明状态，并提供可靠返回路径。"
            headingLevel={3}
            actions={<ButtonLink href="/">返回首页</ButtonLink>}
          />
        </div>
      </section>
    </Container>
  );
}
```

- [ ] **Step 4: Verify design-system GREEN**

Run:

```bash
pnpm exec prettier --write app/design-system/page.tsx tests/component/design-system.test.tsx
pnpm test -- tests/component/design-system.test.tsx
pnpm lint
pnpm typecheck
pnpm build
git diff --check
```

Expected: design-system tests pass, `/design-system` appears in the production route list, and all checks exit 0.

- [ ] **Step 5: Commit the design-system page**

```bash
git add app/design-system/page.tsx tests/component/design-system.test.tsx
git diff --cached --check
git commit -m "feat: add design system reference page"
```

---

### Task 6: Lock Down Responsive, Keyboard, Preference, and axe Behavior

**Files:**

- Modify: `tests/e2e/home.spec.ts`
- Create: `tests/e2e/shell.spec.ts`
- Create: `tests/e2e/responsive.spec.ts`
- Create: `tests/e2e/preferences.spec.ts`
- Create: `tests/e2e/design-system.spec.ts`

**Interfaces:**

- Consumes: completed home page, shell, design-system page, CSS themes, and reduced-motion rules.
- Produces: automated browser evidence for the Phase 2 accessibility and responsive contracts.

- [ ] **Step 1: Replace the starter home E2E test**

将 `tests/e2e/home.spec.ts` 完整替换为：

```ts
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("home page renders approved content without blocking axe findings", async ({
  page,
}) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "把复杂想法，做成可用系统。",
    }),
  ).toBeVisible();
  await expect(page.getByText("Ideas into working form.")).toBeVisible();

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

- [ ] **Step 2: Add keyboard and mobile-menu E2E coverage**

创建 `tests/e2e/shell.spec.ts`：

```ts
import { expect, test } from "@playwright/test";

test("skip link moves keyboard focus to main content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");

  const skipLink = page.getByRole("link", { name: "跳到主要内容" });
  await expect(skipLink).toBeFocused();
  await skipLink.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});

test("mobile menu supports button, selection, and Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const trigger = page.getByRole("button", { name: "打开导航" });
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();

  await trigger.click();
  await page.getByRole("navigation", { name: "移动导航" }).getByRole("link", {
    name: "工程",
  }).click();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(page).toHaveURL(/#engineering$/);
});

test("visible home-page controls meet the minimum touch target", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const controls = page.locator("a[href], button");
  for (let index = 0; index < (await controls.count()); index += 1) {
    const control = controls.nth(index);
    if (!(await control.isVisible())) continue;
    const box = await control.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }
});
```

- [ ] **Step 3: Add responsive overflow coverage**

创建 `tests/e2e/responsive.spec.ts`：

```ts
import { expect, test } from "@playwright/test";

for (const viewport of [
  { name: "minimum", width: 320, height: 720 },
  { name: "mobile", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 1000 },
]) {
  test(`${viewport.name} pages have no horizontal overflow`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });

    for (const path of ["/", "/design-system"]) {
      await page.goto(path);
      const sizes = await page.evaluate(() => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      }));
      expect(sizes.scrollWidth).toBeLessThanOrEqual(sizes.clientWidth);
    }
  });
}
```

- [ ] **Step 4: Add theme and reduced-motion coverage**

创建 `tests/e2e/preferences.spec.ts`：

```ts
import { expect, test } from "@playwright/test";

test("dark preference activates the approved canvas", async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: "dark" });
  const page = await context.newPage();
  await page.goto("/");

  const background = await page.locator("body").evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );
  expect(background).toBe("rgb(24, 21, 23)");
  await context.close();
});

test("reduced motion removes interactive displacement", async ({ browser }) => {
  const context = await browser.newContext({
    reducedMotion: "reduce",
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto("/");

  const primaryAction = page.getByRole("link", { name: "浏览方向" });
  await primaryAction.hover();
  const style = await primaryAction.evaluate((element) => {
    const computed = getComputedStyle(element);
    return {
      transform: computed.transform,
      transitionDuration: computed.transitionDuration,
    };
  });

  expect(style.transform).toBe("none");
  expect(style.transitionDuration.split(",").every((value) => value.trim() === "0s")).toBe(
    true,
  );

  await page.getByRole("button", { name: "打开导航" }).click();
  const menuMotion = await page
    .getByRole("navigation", { name: "移动导航" })
    .evaluate((element) => {
      const computed = getComputedStyle(element);
      return {
        animationDuration: computed.animationDuration,
        transform: computed.transform,
      };
    });
  expect(menuMotion.animationDuration).toBe("0s");
  expect(menuMotion.transform).toBe("none");
  await context.close();
});
```

- [ ] **Step 5: Add design-system axe coverage**

创建 `tests/e2e/design-system.spec.ts`：

```ts
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("design-system page exposes all sections without blocking axe findings", async ({
  page,
}) => {
  await page.goto("/design-system");

  await expect(
    page.getByRole("heading", { level: 1, name: "设计系统检查页" }),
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

- [ ] **Step 6: Run the new browser contracts**

Run:

```bash
pnpm test:e2e
```

Expected: all new contracts pass. If one fails, preserve its assertion, diagnose the responsible component or CSS rule with `superpowers:systematic-debugging`, apply the scoped fix, and rerun that file before the complete matrix.

- [ ] **Step 7: Verify the complete automated browser matrix**

Run:

```bash
pnpm exec prettier --write app components lib tests
pnpm test:e2e
pnpm test
pnpm lint
pnpm typecheck
pnpm build
git diff --check
```

Expected:

- All E2E and unit/component tests pass.
- axe reports no serious or critical violations.
- Four viewport tests, including the 320px boundary, report no horizontal overflow.
- Visible mobile controls are at least `44 × 44px`.
- Dark and reduced-motion tests pass.
- lint、typecheck、build、diff check exit 0.

- [ ] **Step 8: Commit browser-quality coverage**

```bash
git add app/layout.tsx app/globals.css components tests/e2e
git diff --cached --check
git commit -m "test: verify responsive accessible shell"
```

---

### Task 7: Capture Production Evidence and Close Phase 2

**Files:**

- Create: `scripts/capture-phase-2-evidence.mjs`
- Create: `docs/visual-evidence/phase-2/home-mobile.png`
- Create: `docs/visual-evidence/phase-2/home-desktop.png`
- Create: `docs/visual-evidence/phase-2/design-system-desktop.png`
- Create: `docs/performance/phase-2-baseline.json`
- Modify: `package.json`
- Modify: `docs/roadmap/implementation-roadmap.md`
- Modify: `docs/roadmap/implementation-roadmap.en.md`

**Interfaces:**

- Consumes: a successful production build and installed Playwright Chromium.
- Produces: reproducible human-review screenshots, Chrome Performance API estimates for LCP/CLS/TBT, and synchronized `Complete` Roadmap status.

- [ ] **Step 1: Add the production evidence script**

创建 `scripts/capture-phase-2-evidence.mjs`：

```js
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import process from "node:process";
import { chromium } from "@playwright/test";

async function availableEphemeralPort() {
  return new Promise((resolve, reject) => {
    const reservation = createServer();

    reservation.once("error", reject);
    reservation.listen(0, "127.0.0.1", () => {
      const address = reservation.address();
      if (!address || typeof address === "string") {
        reservation.close();
        reject(new Error("Could not reserve an ephemeral TCP port"));
        return;
      }

      reservation.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(address.port);
      });
    });
  });
}

const port = await availableEphemeralPort();
const baseURL = `http://127.0.0.1:${port}`;
const visualDirectory = "docs/visual-evidence/phase-2";
const performanceDirectory = "docs/performance";
const approvedHeadings = {
  "/": "把复杂想法，做成可用系统。",
  "/design-system": "设计系统检查页",
};

const server = spawn("pnpm", ["start"], {
  stdio: "inherit",
  env: { ...process.env, PORT: String(port) },
});

let serverSpawnError;
let serverCloseDetails;
let serverCloseObserved = false;
let resolveServerClose;
const serverClosed = new Promise((resolve) => {
  resolveServerClose = resolve;
});

server.once("error", (error) => {
  serverSpawnError = error;
});
server.once("close", (code, signal) => {
  serverCloseDetails = { code, signal };
  serverCloseObserved = true;
  resolveServerClose();
});

function serverFailure(timing = "before becoming ready") {
  if (serverSpawnError) {
    return `Production server failed to spawn: ${serverSpawnError.message}`;
  }

  if (
    serverCloseObserved ||
    server.exitCode !== null ||
    server.signalCode !== null
  ) {
    const { code, signal } = serverCloseDetails ?? {
      code: server.exitCode,
      signal: server.signalCode,
    };
    return `Production server exited ${timing} (code: ${code}, signal: ${signal})`;
  }

  return undefined;
}

function assertServerRunning(timing) {
  const failure = serverFailure(timing);
  if (failure) throw new Error(failure);
}

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    assertServerRunning("before becoming ready");

    try {
      const response = await fetch(baseURL);
      if (response.ok) return;
    } catch {
      // The production server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Production server did not become ready at ${baseURL}`);
}

async function loadApprovedRoute(page, path) {
  const expectedHeading = approvedHeadings[path];
  await page.goto(`${baseURL}${path === "/" ? "" : path}`, {
    waitUntil: "networkidle",
  });
  const heading = page.getByRole("heading", {
    level: 1,
    name: expectedHeading,
    exact: true,
  });
  await heading.waitFor({ state: "visible" });
  if ((await heading.count()) !== 1) {
    throw new Error(
      `Expected exactly one approved h1 "${expectedHeading}" at ${path}`,
    );
  }
}

async function waitForServerClose(timeoutMilliseconds) {
  let timeout;
  const closed = await Promise.race([
    serverClosed.then(() => true),
    new Promise((resolve) => {
      timeout = setTimeout(() => resolve(false), timeoutMilliseconds);
    }),
  ]);
  clearTimeout(timeout);
  return closed;
}

async function stopServer() {
  if (serverCloseObserved || serverSpawnError) return;

  if (server.exitCode === null && server.signalCode === null) {
    server.kill("SIGTERM");
  }
  if (await waitForServerClose(5000)) return;

  server.kill("SIGKILL");
  if (await waitForServerClose(5000)) return;

  throw new Error(`Production server did not stop within 10000ms`);
}

let browser;

try {
  await waitForServer();
  await new Promise((resolve) => setImmediate(resolve));
  assertServerRunning("immediately after becoming ready");
  await mkdir(visualDirectory, { recursive: true });
  await mkdir(performanceDirectory, { recursive: true });

  await Promise.race([
    (async () => {
      browser = await chromium.launch();
      const desktop = await browser.newPage({
        viewport: { width: 1440, height: 1000 },
      });
      await desktop.addInitScript(() => {
        window.__phase2Metrics = { cls: 0, lcp: 0, tbt: 0 };
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            window.__phase2Metrics.lcp = entry.startTime;
          }
        }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput)
              window.__phase2Metrics.cls += entry.value;
          }
        }).observe({ type: "layout-shift", buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            window.__phase2Metrics.tbt += Math.max(0, entry.duration - 50);
          }
        }).observe({ type: "longtask", buffered: true });
      });

      await loadApprovedRoute(desktop, "/");
      await desktop.screenshot({
        path: `${visualDirectory}/home-desktop.png`,
        fullPage: true,
      });
      await loadApprovedRoute(desktop, "/design-system");
      await desktop.screenshot({
        path: `${visualDirectory}/design-system-desktop.png`,
        fullPage: true,
      });
      await loadApprovedRoute(desktop, "/");
      await desktop.waitForTimeout(1000);
      const metrics = await desktop.evaluate(() => window.__phase2Metrics);

      const mobile = await browser.newPage({
        viewport: { width: 390, height: 844 },
      });
      await loadApprovedRoute(mobile, "/");
      await mobile.screenshot({
        path: `${visualDirectory}/home-mobile.png`,
        fullPage: true,
      });

      await writeFile(
        `${performanceDirectory}/phase-2-baseline.json`,
        `${JSON.stringify(
          {
            capturedAt: new Date().toISOString(),
            environment: {
              runtime: process.version,
              browser: await browser.version(),
              url: baseURL,
              viewport: { width: 1440, height: 1000 },
            },
            estimates: {
              lcpMilliseconds: Number(metrics.lcp.toFixed(2)),
              cls: Number(metrics.cls.toFixed(4)),
              tbtMilliseconds: Number(metrics.tbt.toFixed(2)),
            },
            note: "Local production Chrome baseline; record only, not a score gate.",
          },
          null,
          2,
        )}\n`,
      );
    })(),
    serverClosed.then(() => {
      throw new Error(
        serverFailure("after becoming ready") ??
          "Production server exited after becoming ready",
      );
    }),
  ]);
} finally {
  try {
    await browser?.close();
  } finally {
    await stopServer();
  }
}
```

- [ ] **Step 2: Add the package command**

在 `package.json` 的 `scripts` 中加入：

```json
"evidence:phase2": "node scripts/capture-phase-2-evidence.mjs"
```

最终相邻脚本必须保持有效 JSON：

```json
"audit": "pnpm audit --prod",
"evidence:phase2": "node scripts/capture-phase-2-evidence.mjs",
"check": "pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm test:e2e && pnpm build && pnpm run audit"
```

- [ ] **Step 3: Build and capture production evidence**

Run:

```bash
pnpm exec prettier --write package.json scripts/capture-phase-2-evidence.mjs
pnpm build
pnpm evidence:phase2
```

Expected:

- Production server starts on an available ephemeral port and is stopped by the script.
- The child process remains alive after readiness, and each route exposes its approved home or design-system `h1` before any artifact is written.
- Three PNG files exist and are non-empty.
- `docs/performance/phase-2-baseline.json` contains the selected ephemeral URL, finite non-negative LCP、CLS、TBT estimates, and the actual Node/Chromium versions.

- [ ] **Step 4: Review generated screenshots**

打开并检查：

```text
docs/visual-evidence/phase-2/home-mobile.png
docs/visual-evidence/phase-2/home-desktop.png
docs/visual-evidence/phase-2/design-system-desktop.png
```

人工验收必须确认：

- 390px 截图没有裁切、横向溢出或重叠，Hero 与卡片阅读顺序正确。
- 1440px 首页保持约 1280px 容器，视觉比例符合 70% 专业、30% 活跃。
- 设计系统页同时呈现浅色与深色样例、三种字体职责、控件和四类状态。
- 胶囊 Header、陶土强调、细边框、实色偏移阴影存在，且没有 glow、玻璃拟态或大面积模糊。

如任一项不符合，修正负责的 TSX/CSS，重跑 Task 6 完整验证，再重新生成证据；不得直接修改 PNG。

- [ ] **Step 5: Mark Phase 2 Complete in both Roadmaps**

只有 Step 3–4 通过后，在中文 Roadmap 的 Phase 2 下将：

```markdown
**状态：** In progress
```

改为：

```markdown
**状态：** Complete
```

在英文 Roadmap 的 Phase 2 下将：

```markdown
**Status:** In progress
```

改为：

```markdown
**Status:** Complete
```

- [ ] **Step 6: Run the full local release gate**

Run under Node.js `24.18.0` and pnpm `11.17.0`:

```bash
node --version
pnpm --version
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
pnpm audit --prod
test -z "$(rg -n '#[0-9a-fA-F]{3,8}' app components --glob '*.tsx')"
test "$(rg -l '^\"use client\";$' app components | sort)" = $'app/error.tsx\ncomponents/shell/MobileMenu.tsx'
test -s docs/visual-evidence/phase-2/home-mobile.png
test -s docs/visual-evidence/phase-2/home-desktop.png
test -s docs/visual-evidence/phase-2/design-system-desktop.png
node -e 'const b=require("./docs/performance/phase-2-baseline.json"); const port=Number(new URL(b.environment.url).port); if (!Number.isInteger(port) || port < 1 || port > 65535) process.exit(1); for (const value of Object.values(b.estimates)) if (!Number.isFinite(value) || value < 0) process.exit(1)'
node -e 'const net=require("node:net"); const {port}=new URL(require("./docs/performance/phase-2-baseline.json").environment.url); const socket=net.connect({host:"127.0.0.1",port:Number(port)}); socket.once("connect",()=>{socket.destroy();process.exit(1)}); socket.once("error",()=>process.exit(0));'
git diff --check
```

Expected:

- Node reports `v24.18.0`; pnpm reports `11.17.0`.
- Every quality command exits 0.
- Client-boundary scan reports only `app/error.tsx` and `components/shell/MobileMenu.tsx`.
- The raw TSX color scan is empty and the recorded evidence-server port no longer accepts connections.
- All three screenshots are non-empty.
- The recorded port is valid and every performance estimate is finite and non-negative.
- No diff whitespace errors remain.

- [ ] **Step 7: Commit the Phase 2 evidence and completion state**

```bash
git add package.json scripts/capture-phase-2-evidence.mjs docs/visual-evidence/phase-2 docs/performance/phase-2-baseline.json docs/roadmap/implementation-roadmap.md docs/roadmap/implementation-roadmap.en.md
git diff --cached --check
git commit -m "docs: complete phase 2 baseline"
```

- [ ] **Step 8: Confirm final repository state**

Run:

```bash
git status --short
git log --oneline --reverse d94f3cd..HEAD
```

Expected:

- `git status --short` has no output.
- The following seven primary Phase 2 task commits appear in chronological task order:
  1. `feat: establish design tokens and ui primitives`
  2. `feat: add accessible application shell`
  3. `feat: add safe application route states`
  4. `feat: build platform home page`
  5. `feat: add design system reference page`
  6. `test: verify responsive accessible shell`
  7. `docs: complete phase 2 baseline`
- Reviewed corrective `fix:` commits may interleave with these primary task commits and must remain in history as audit evidence.
