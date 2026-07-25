# Phase 2 设计系统与应用外壳设计

> **规范语言：中文。** 中英文发生歧义时，以本文件为准。
>
> [English companion](./2026-07-25-design-system-application-shell-design.en.md)

**状态：** Accepted

**日期：** 2026-07-25

## 1. 背景与已确认基线

Phase 1 已完成运行时、质量命令、测试、依赖审计和 CI 基线。Phase 2 负责建立首个可复用的视觉系统、应用外壳、真实但克制的首页，以及供维护者检查组件状态的设计系统页面。

本设计落实以下已有决策：

- [Implementation Roadmap](../../roadmap/implementation-roadmap.md) 的 Phase 2 范围。
- [ADR-008：Design Token First](../../adr/008-design-token-first.md)。
- [ADR-009：Responsive and Accessible by Default](../../adr/009-responsive-and-accessible-by-default.md)。
- [ADR-010：Layout System](../../adr/010-layout-system.md)。
- [Engineering Handbook](../../engineering/handbook.md) 的质量、测试和可访问性要求。

当前应用仍是 starter 风格页面，但已使用 Next.js 16、React 19、TypeScript、Tailwind CSS 4、Node.js `24.18.0` 和 pnpm `11.17.0`。Phase 2 不继承 starter 的视觉语言。

## 2. 目标

Phase 2 必须交付：

1. 一套以语义 CSS token 为唯一原始值来源的明暗色视觉系统。
2. 小而稳定的项目自有 UI 原语和应用外壳，不引入组件库。
3. 中文为主、英文为辅的真实首页，用已确认事实替换 starter 内容。
4. `/design-system` 维护者页面，覆盖 token、组件、交互和状态样例。
5. 响应式、键盘操作、焦点、降低动态效果和对比度的可验证基线。
6. 只在确有交互状态时使用 Client Component 的低 JavaScript 架构。
7. 与 Phase 1 质量链衔接的 component、E2E、axe、截图和性能基线。

## 3. 明确不包含

Phase 2 不得：

- 建立 Engineering、Research、Products 的正式内容详情路由或 MDX 管线。
- 实现搜索、筛选、CMS、用户账户或远端数据读取。
- 接入 RAG 企业知识助手或 Sales Agent 的 API。
- 创建完整 i18n 框架、语言切换器或中英文重复页面。
- 创建手动主题切换器或持久化主题状态。
- 引入 UI、动画、图标或客户端状态库。
- 使用重动画、发光渐变、玻璃拟态或大面积模糊阴影。
- 引入像素级视觉回归服务或把 Lighthouse 分数设为无依据的硬门禁。

## 4. 视觉方向

视觉方向采用 **Product Atelier**，比例为 **70% 专业、30% 活跃**。界面应像一间专注制作技术产品的工作室：结构清晰、排版有判断、细节有温度，但不以装饰压过信息。

核心语言：

- 温暖纸张感画布、深墨色正文、陶土色强调。
- 细边框、14–16px 卡片圆角和 2–3px 实色偏移阴影。
- 展示字体只用于大标题和少量强调；正文保持高可读性。
- 胶囊形顶部导航是主要品牌构件，其他控件只在合适时使用完整胶囊圆角。
- 页面依靠留白、比例、线条与字重建立层次，不依赖持续动画。

## 5. 颜色与语义 Token

`app/globals.css` 是原始 token、主题映射、全局焦点和降低动态效果规则的唯一来源。组件只消费语义 token；不得在 JSX 中散落相同用途的原始色值。

### 5.1 浅色主题

| Token | 值 | 用途 |
| --- | --- | --- |
| `canvas` | `#f7f2ed` | 页面底色 |
| `surface` | `#fffaf5` | 卡片与浮层 |
| `text` | `#282126` | 主文本 |
| `muted` | `#6d6267` | 次级文本 |
| `border` | `#cfc2b8` | 分隔与轮廓 |
| `accent` | `#d34d31` | 非文本品牌强调 |
| `accent-text` | `#a93620` | 可访问的强调文字 |
| `focus` | `#96311e` | 焦点环 |

浅色背景上的对比度分别为：主文本 `14.13:1`、次级文本 `5.25:1`、强调文字 `5.83:1`、焦点色 `6.85:1`。

### 5.2 深色伴随主题

深色主题通过 `prefers-color-scheme: dark` 自动启用，不提供手动开关。

| Token | 值 |
| --- | --- |
| `canvas` | `#181517` |
| `surface` | `#242022` |
| `text` | `#f5ede7` |
| `muted` | `#c8bcb5` |
| `border` | `#53494d` |
| `accent` / `accent-text` | `#ff8a70` |
| `focus` | `#ff9a82` |

深色背景上的对比度分别为：主文本 `15.67:1`、次级文本 `9.77:1`、强调文字 `7.87:1`、焦点色 `8.80:1`。

Tailwind CSS 4 只暴露语义名称，例如 canvas、surface、foreground、muted、border、accent 和 focus；组件不得依赖主题特定名称。

## 6. 字体、空间、形状与动态效果

字体职责：

- Display：Newsreader，中文回退到系统宋体；仅用于主标题和关键展示文字。
- Body：Geist Sans，中文回退到系统无衬线字体；用于正文、导航和控件。
- Mono：Geist Mono；用于编号、状态和技术标签。

Newsreader 只加载 Latin variable subset，中文使用系统字体，避免下载大型 CJK Web Font。展示字号使用 `clamp()` 平滑缩放；正文行宽保持约 `68–72ch`。

空间以 4px 为基础单位，并定义 page-inline、section、cluster、control 等语义间距。内容容器最大宽度约 1280px。卡片圆角为 14–16px；胶囊控件使用完整圆角。阴影使用 2–3px 实色偏移，不使用大范围模糊。

动态 token 为：

- `motion-fast: 160ms`，用于颜色、边框、轻量状态反馈。
- `motion-layout: 240ms`，用于菜单等小范围布局反馈。

交互只允许克制反馈。`prefers-reduced-motion: reduce` 下取消位移和非必要过渡，不以动画作为理解状态的唯一方式。

## 7. 组件架构与文件边界

实现遵循“token → UI 原语 → 应用外壳与页面”的单向依赖：

```text
app/globals.css
  └─ components/ui/*
       ├─ components/shell/*
       └─ app/*
```

文件职责：

- `app/globals.css`：原始 token、明暗主题、基础元素、焦点与 reduced-motion。
- `lib/site-navigation.ts`：Header、MobileMenu、Footer 共用的导航数据。
- `components/ui/Container.tsx`：统一最大宽度和页面水平留白。
- `components/ui/ButtonLink.tsx`：链接语义的主要、次要和安静样式。
- `components/ui/Surface.tsx`：边框、圆角、背景和可选偏移阴影。
- `components/ui/StatusPanel.tsx`：Loading、Empty、Error、Not Found 的共用结构。
- `components/shell/SiteHeader.tsx`：品牌和桌面导航。
- `components/shell/MobileMenu.tsx`：唯一带菜单状态的外壳 Client Component。
- `components/shell/SiteFooter.tsx`：简洁站点信息和共用导航。
- `components/shell/SkipLink.tsx`：键盘用户直达主内容。

默认使用 Server Component。只有需要浏览器状态的 `MobileMenu` 与 Next.js 要求的 `app/error.tsx` 使用 `"use client"`。本阶段不建立抽象组件目录的深层嵌套，也不为单次使用的布局提前抽象。

## 8. 应用外壳与导航行为

`RootLayout` 的稳定结构为：

```text
SkipLink
SiteHeader
main#main-content
SiteFooter
```

顶部采用粘性胶囊 Header。桌面显示完整导航；移动端显示品牌与菜单按钮。Phase 2 导航只链接首页已存在的锚点：

- `/#engineering`
- `/#research`
- `/#products`
- `/#about`

不得创建占位路由或让用户进入空白详情页。粘性 Header 必须配合锚点滚动偏移。

MobileMenu 是非模态菜单，不锁定页面滚动。按钮暴露准确的可访问名称和 `aria-expanded`。第二次点击、按 Escape 或选择导航项均关闭菜单；通过 Escape 关闭后，焦点回到触发按钮。DOM、视觉和键盘顺序必须一致。

## 9. 首页内容与信息层级

首页是精简但真实的平台入口。中文承担主信息，英文只作短标签或副标题，不建立语言切换。

### 9.1 Hero

- 中文标题：`把复杂想法，做成可用系统。`
- 英文副标题：`Ideas into working form.`
- 简介说明平台围绕工程、研究和产品展开。
- 主要行动：`浏览方向`，链接到页面内容锚点。
- 次要行动：`查看 GitHub`，链接到 `https://github.com/PolarishT`。

### 9.2 三个方向

- 工程 / Engineering：架构、可靠性、开发工具与可复用实践。
- 研究 / Research：智能系统的问题、实验、证据与阶段性结论。
- 产品 / Products：将研究与工程判断转化为可使用、可演进的软件。

每张卡片标记 `基础建设中 / Foundation`。不得虚构文章数量、项目进度或已发布内容。

### 9.3 正在构建

展示 `RAG 企业知识助手` 与 `Sales Agent`。本阶段只描述名称、定位以及它们属于独立产品边界，不展示虚构 API、截图、客户、指标或详情链接。

### 9.4 关于

Polaris 被描述为持续演进的个人技术平台，而非传统博客。提供 GitHub 链接；不得推测维护者的所在地、雇主、履历或其他未经确认的信息。

## 10. 设计系统页与状态页

`/design-system` 是维护者检查页，并设置 `noindex`。它必须展示：

- 明暗色 token 样本。
- Display、Body、Mono 字体层级。
- 间距、圆角、边框、偏移阴影和动态 token。
- ButtonLink 的 variants、hover、focus 与 disabled 表达。
- Surface 与 Header 样例。
- Loading、Empty、Error、Not Found 的状态样例。

路由状态：

- `app/loading.tsx`：静态、带可访问文字，不伪造百分比。
- `app/error.tsx`：隐藏 stack 和原始异常，提供重试与返回首页。
- `app/not-found.tsx`：明确页面不存在，并提供返回路径。
- Empty：作为 `StatusPanel` 的可复用展示状态，不新增无业务归属的空路由。

各状态复用视觉语言，但必须保持不同的语义、标题和可执行动作。

## 11. 响应式与可访问性

响应式参考区间：

- Mobile：小于 640px。
- Tablet：640–1023px。
- Desktop：1024–1439px。
- Large：1440px 及以上。

核心规则：

- 320px 到大屏不得出现页面级水平溢出。
- 方向卡片为移动端 1 列、平板 2 列、桌面 3 列。
- 触摸目标至少 `44 × 44px`。
- 焦点必须清晰、持续可见且不被 sticky Header 遮挡。
- SkipLink 在键盘聚焦时可见，并指向 `main#main-content`。
- 标题层级、landmark、链接名称和状态文字必须语义准确。
- 颜色不得成为传达状态的唯一手段。
- 内容重排不得改变阅读和键盘顺序。

## 12. 交互、错误与数据流

Phase 2 没有 API、数据库或远端内容数据流。站点导航由一个只读数据模块向 Header、MobileMenu 和 Footer 提供相同条目，避免标签与目标漂移。

唯一常规客户端状态是 MobileMenu 的 `open: boolean`。主题完全由 CSS 媒体查询决定，不读取 localStorage，因此不存在主题初始化闪烁或 hydration 分支。

Error 页面只向用户呈现安全、可行动的信息。重试调用 Next.js `reset`，返回首页使用普通导航。Loading 不使用持续旋转或夸大等待感的动画。Not Found 与 Empty 共享布局能力，但不共享错误语义。

## 13. 测试、视觉与性能验证

### 13.1 Vitest 与 React Testing Library

测试公开行为：

- Header、MobileMenu 和 Footer 使用一致的导航名称与目标。
- MobileMenu 的 `aria-expanded`、二次点击关闭、Escape 关闭和焦点返回。
- ButtonLink 的链接语义和 variants。
- StatusPanel 在 Loading、Empty、Error、Not Found 下的标题、描述和操作语义。
- 首页包含已批准的中文主标题、英文副标题和三个方向。

不得把 Tailwind class 或内部组件结构作为主要断言。

### 13.2 Playwright 与 axe

在 390px、768px 和 1440px 视口验证：

- 首页和 `/design-system` 无水平溢出。
- 键盘可访问 SkipLink、导航、菜单和主要操作。
- 移动菜单可按约定开启和关闭。
- 首页与 `/design-system` 没有 serious 或 critical axe violation。
- 深色媒体偏好正确切换语义颜色。
- reduced-motion 下不存在非必要位移。

保存移动端与桌面端截图供人工评审，但不引入像素差异硬门禁。

### 13.3 性能

生产构建必须确认只有 MobileMenu 与 Error 边界引入必要客户端 JavaScript。字体只加载 Newsreader Latin variable subset，不加载 CJK Web Font；不加入动画、图标或 UI 库。

使用生产构建记录一次 Lighthouse 或 Chrome 基线，包括 LCP、CLS 和 TBT 估算值。该记录用于发现明显回归，不以缺乏真实流量依据的总分阻断 Phase 2；Blueprint 中的 Core Web Vitals 仍是长期目标。

## 14. 实施分段与验收标准

建议按以下可独立验证的边界实施：

1. 先以失败测试锁定 token、UI 原语和状态组件的公开行为，再实现基础设计系统。
2. 以失败测试锁定导航一致性与移动菜单行为，再实现应用外壳。
3. 以内容测试锁定已批准文案，再实现首页与 `/design-system`。
4. 完成响应式、axe、深色、reduced-motion、截图和生产性能验证，并同步 Roadmap 状态。

Phase 2 只有同时满足以下条件才能标记为 `Complete`：

- 所有原始视觉值集中在 token 层，组件只消费语义接口。
- 首页、应用外壳、设计系统页与四类状态符合本规范。
- 中文为主、英文为辅，且没有虚构内容或占位路由。
- 320px 至大屏无水平溢出，交互目标、焦点和键盘行为符合约定。
- 深色和 reduced-motion 媒体偏好工作正常。
- unit/component、E2E、axe、lint、format、typecheck、build 和 audit 全部通过。
- 仅必要组件成为 Client Component，未引入本阶段禁止的库。
- 移动端与桌面端截图及性能基线已记录并完成人工检查。
- 中英文规范语义等价，Roadmap 的中英文 Phase 2 状态同步为 `Complete`。
- 所有变更已在维护者指定的 `main` 分支提交，工作区干净。
