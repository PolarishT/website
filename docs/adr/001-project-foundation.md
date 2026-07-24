# ADR-001：项目基础

> **规范语言：中文。**
>
> [English companion](./001-project-foundation.en.md)

**状态：** Accepted

**日期：** 2026-07-24

**决策所有者：** Repository maintainers

## 背景

平台需要同时支持内容发布、SEO、静态生成、服务端数据获取、产品 API 集成和长期演进。团队熟悉 React，但必须避免由社区模板带来的隐式依赖、过度抽象和不透明升级路径。

## 决策

使用 Next.js 官方 CLI 建立的 App Router 项目作为基础，启用 TypeScript strict，并保留 Next.js 官方构建、路由、渲染、图片、字体和 metadata 路径。

新能力优先采用 Next.js 官方支持方式。偏离官方路径必须在代码评审中解释必要性、维护责任和退出策略。

## 决策驱动因素

- Next.js 同时支持静态生成、服务端渲染和服务端组件。
- App Router 能覆盖内容平台和外部 API 集成需求。
- 官方 CLI 提供清晰、可升级且最少隐式约束的起点。
- Vercel 与 Next.js 的构建、预览和部署路径一致。
- TypeScript strict 能在平台扩展前建立可靠类型边界。

## 备选方案

1. **社区 Starter：** 上手快，但通常带有未经确认的认证、数据库、CMS、状态管理或样式抽象。
2. **完全手工搭建 Next.js：** 可控但没有实际收益，并增加遗漏官方约定的风险。
3. **Vite React SPA：** 简单，但需要额外设计 SSR、SSG、metadata、sitemap 和服务端边界。

## 后果

### 正面后果

- 框架能力和升级路径清晰。
- SEO、内容生成和服务端集成拥有统一模型。
- 初始代码保持接近官方结构，降低开源贡献门槛。

### 负面后果与代价

- 贡献者必须理解 Server Components、Client Components 和缓存边界。
- 项目不能被当作普通客户端 React SPA 组织。
- Next.js 重大版本升级需要单独验证渲染与构建行为。

## 验证方式

- `pnpm lint` 成功。
- `pnpm build` 成功。
- 页面使用 App Router，不并存 Pages Router。
- TypeScript `strict` 保持开启。
- 框架偏离在 ADR 或 Pull Request 中有明确理由。

## 重新审视触发条件

- Next.js 不再满足平台的内容、部署或外部集成需求。
- 官方支持路径与 Vercel 部署目标发生重大不兼容。
- 框架维护成本持续高于可验证收益。

## 相关决策

- [ADR-002：运行时与包管理](./002-runtime-and-package-management.md)
- [ADR-003：仓库演进策略](./003-repository-evolution-strategy.md)
- [架构蓝图](../architecture/blueprint.md)
