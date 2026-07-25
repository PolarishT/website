# 个人技术平台架构蓝图

> **规范语言：中文。**
>
> [English companion](./blueprint.en.md)

**状态：** Accepted

**日期：** 2026-07-24

## 1. 执行摘要

本项目是一个长期演进、可维护、可开源的个人技术平台，不是传统博客或简单作品集。平台通过 Engineering、Research、Products 三条并列主线展示工程能力、研究积累和产品化能力。

网站负责内容呈现、导航、发现和产品体验入口。RAG 企业知识问答助手与 Sales Agent 保持独立仓库、独立部署和独立生命周期；网站只通过受控接口集成它们，不复制其源码，也不成为它们的业务后端。

项目采用渐进式演进：当前保持单应用仓库，在出现第二个独立应用或真实共享包需求前不引入 Monorepo。所有关键决策通过 [ADR](../adr/README.md) 记录，工程实现必须遵守 [Engineering Handbook](../engineering/handbook.md)，实施顺序由 [Roadmap](../roadmap/implementation-roadmap.md) 管理。

## 2. 愿景与成功定义

### 2.1 愿景

平台应当成为个人技术身份的长期载体：

- **Engineering：** 沉淀可复用的工程知识、实践和技术判断。
- **Research：** 记录研究问题、实验、证据、失败与阶段性结论。
- **Products：** 展示持续演进的软件产品、架构、能力和可体验入口。

三条主线地位相同，可以互相引用，但不得被压缩为传统博客分类。

### 2.2 成功定义

平台达到以下状态时视为成功：

1. 访问者能快速识别作者最具代表性的技术能力，并在三次交互内进入目标内容。
2. 内容拥有稳定模型和关联关系，可以持续扩展而不重构整站信息架构。
3. 外部产品可以独立演进，网站集成失败时不会拖垮核心内容体验。
4. 手机、平板、桌面和大屏均提供自然体验，而不是仅做到“能显示”。
5. 新贡献者能够通过文档理解决策理由，并在本地完成全部质量检查。
6. 架构变化可通过 ADR 追溯，规范与实现保持同步。

## 3. 平台范围与非目标

### 3.1 当前范围

- 代表性能力的 Landing 页面。
- 个人身份、当前工作与领域入口的 Home 页面。
- Engineering、Research、Products 列表与详情体验。
- 版本控制的结构化内容。
- SEO、sitemap、可访问性、响应式、性能与基础可观测性。
- RAG 与 Sales Agent 的受控集成入口。

### 3.2 当前非目标

- 不在本仓库内承载 RAG 或 Sales Agent 源码。
- 不把 iframe 作为默认产品集成方式。
- 不在需求出现前引入数据库、Headless CMS 或账户系统。
- 不在出现真实共享边界前引入 Monorepo 或发布内部 packages。
- 不追求重 3D、持续占用主线程或妨碍阅读的视觉效果。
- 不建立站内产品后端、通用工作流平台或微服务集合。

非目标不是永久禁止项。未来需求必须通过新的或被替代的 ADR 进入架构。

## 4. 架构原则

### 4.1 Official First

框架初始化、路由、渲染、字体、图片、metadata、部署和升级优先采用官方支持路径。偏离官方路径必须记录明确收益和维护责任。

### 4.2 Stable over Experimental

平台基座优先选择成熟、可维护、社区广泛验证的能力。实验技术只能放在可隔离、可删除、不影响核心内容的边界内。

### 4.3 API First

外部产品保持独立，网站通过版本化契约消费能力。集成必须定义超时、错误映射、降级和数据边界。

### 4.4 Documentation First

重大边界和技术决策先形成 ADR。架构变更如果没有同步文档，不视为完成。

### 4.5 Responsive First

设计和实现顺序为 Mobile → Tablet → Desktop → Large Screen。响应式是组件和布局的原生约束，不是桌面完成后的补丁。

### 4.6 Design Token First

颜色、排版、间距、圆角、阴影、层级、容器和动效使用语义化 Token。页面不得散布无语义的任意值。

### 4.7 Feature First

代码围绕 Engineering、Research、Products 等业务能力组织。跨 feature 依赖只能通过公开入口，路由层只负责组合。

### 4.8 Evolution over Perfection

先建立满足当前需求的最小稳定边界；当可观察触发条件成立时再演进。不得为假想复用提前抽象。

## 5. 系统上下文与边界

```mermaid
flowchart LR
    Visitor["访问者"] --> Website["个人技术平台（Next.js）"]
    Contributor["贡献者"] --> Repository["网站仓库"]
    Repository --> Website
    Website --> Content["版本化内容"]
    Website --> RagApi["RAG 产品 API"]
    Website --> SalesApi["Sales Agent API"]
    RagApi --> RagService["独立 RAG 服务"]
    SalesApi --> SalesService["独立 Sales Agent 服务"]
```

### 5.1 网站拥有的职责

- 页面渲染、路由、导航和内容发现。
- 内容 schema、索引、关联、SEO 和公开状态。
- 设计系统、响应式、可访问性和网站性能。
- 外部产品 adapter、展示状态、错误边界和降级体验。
- 不包含敏感数据的产品使用指标。

### 5.2 网站不拥有的职责

- RAG 或 Sales Agent 的模型编排、业务数据和领域后端。
- 外部产品认证、授权和数据保留策略。
- 将第三方产品内部错误直接暴露给访问者。
- 在浏览器保存外部服务的服务端密钥。

## 6. 信息架构

```text
Landing
└── Home
    ├── Engineering
    │   └── Article detail
    ├── Research
    │   └── Research detail
    └── Products
        └── Product detail / controlled demo entry
```

- **Landing：** 以代表性技术和视觉叙事建立第一印象，不承担完整个人介绍。
- **Home：** 说明“我是谁、正在做什么”，并连接三条主线的精选内容。
- **领域入口：** 提供筛选、摘要、状态和关联线索。
- **详情页：** 呈现完整内容、相关内容和可验证来源。

导航必须让关键内容在三次交互内可达。URL、标题和内容 ID 必须稳定，信息层级不得依赖纯视觉位置表达。

## 7. 内容模型概览

### 7.1 共享字段

所有一级内容实体共享：

- `id`：不可因标题修改而变化的稳定标识。
- `title`、`description`：面向读者的标题与摘要。
- `status`：草稿、已发布、归档等受控状态。
- `createdAt`、`updatedAt`：可验证的时间信息。
- `tags`：受治理的主题标签。
- `relatedIds`：指向其他内容稳定 ID 的关系。
- `seo`：规范 URL、分享信息和搜索摘要。

### 7.2 Article

Article 属于 Engineering，回答“读者能学到什么”。它扩展分类、阅读时长和技术上下文，不承担日记职责。

### 7.3 Research

Research 是长期演进的研究实体，扩展时间线、实验、证据、参考资料和阶段性结论。失败实验属于有效研究记录。

### 7.4 Product

Product 描述持续演进的软件产品，扩展演示地址、架构、版本、能力、限制和 Roadmap。产品文档可以关联支撑它的 Engineering 与 Research 内容。

## 8. 技术基线

### 8.1 当前基线

- Next.js 16，App Router。
- React 19。
- TypeScript strict。
- Tailwind CSS 4。
- pnpm 与提交到 Git 的 lockfile。
- Vercel 部署与 Vercel Analytics。

### 8.2 采用边界

- 默认使用 Server Components；只有交互、浏览器 API 或客户端状态需要时使用客户端组件。
- 默认使用 Next.js 官方图片、字体、metadata、错误和加载边界。
- Locale 路由、预渲染与 404 回退遵守
  [ADR-011](../adr/011-locale-routing-and-fallbacks.md)，公开页面预渲染，但受支持
  locale 的缺失路径必须保留本地化恢复体验。
- 内容初期保存在版本控制中，具体 schema 与 MDX 实现属于 Phase 3。
- 当前保持单应用仓库；迁移条件由 [ADR-003](../adr/003-repository-evolution-strategy.md) 定义。

### 8.3 明确排除

当前不选择 Prisma、PostgreSQL、CMS、Turborepo、全局客户端状态库或自建后端框架。未来引入必须有明确需求和独立决策。

## 9. 质量属性

### 9.1 性能

- 生产页面在第 75 百分位目标达到 LCP ≤ 2.5 秒、INP ≤ 200 毫秒、CLS ≤ 0.1。
- 默认减少客户端 JavaScript；交互能力以最小客户端岛实现。
- 图片、字体和内容必须避免布局偏移。
- 移动端和 reduced-motion 环境允许降低或关闭非必要动效。

### 9.2 可访问性

- 目标满足 WCAG 2.2 AA。
- 所有核心路径支持键盘，焦点清晰且顺序合理。
- 交互不得依赖 Hover；触控目标必须可操作。
- 图片、图表和图标提供等价文本或明确标记为装饰。
- 语义结构和视觉层级必须一致。

### 9.3 安全与隐私

- 密钥只存在于受控服务端环境。
- 外部输入、MDX、HTML、CSS、图片和 API 响应默认视为不可信。
- 生产依赖的 High/Critical 漏洞阻止发布，除非有记录风险和到期豁免。
- 日志不得包含密钥、令牌、完整个人数据或外部产品内部响应。
- Analytics 只采集满足明确产品目的的最少数据。

### 9.4 SEO 与可发现性

- 已发布内容拥有唯一规范 URL、metadata 和可索引语义结构。
- 草稿不进入 sitemap、公开列表或搜索索引。
- 结构化数据只描述页面真实存在的内容。

### 9.5 可维护性与可观测性

- 每个 feature 具有明确入口和依赖方向。
- 关键构建、内容和集成失败必须提供可诊断日志。
- 网站核心内容在外部产品不可用时仍可访问。
- 质量命令和完成定义由 Engineering Handbook 统一维护。

## 10. 数据与集成流

### 10.1 内容流

```text
版本化内容
→ schema 校验
→ 索引与关联解析
→ Next.js 服务端渲染/静态生成
→ SEO、sitemap 与页面输出
```

无效内容必须在构建阶段失败，而不是进入生产后静默降级。草稿状态在生成公开索引前过滤。

### 10.2 外部产品流

```text
页面或 Server Component
→ 网站内 adapter
→ 版本化产品 API
→ 超时 / 错误映射 / 响应校验
→ 成功、空状态、不可用或降级 UI
```

客户端不得直接依赖外部产品内部响应形状。adapter 将外部契约转换为网站拥有的稳定展示模型。

## 11. 风险与演进策略

| 风险 | 控制 |
| --- | --- |
| 双语文档漂移 | 同一提交同步两种语言；中文主规范决定含义 |
| 过早 Monorepo | 只有 ADR-003 的明确触发条件成立后迁移 |
| 动效损害性能或可访问性 | 最小客户端岛、性能验证、reduced motion |
| 内容类型逐渐混乱 | 构建期 schema、稳定 ID、明确实体边界 |
| 外部产品拖垮网站 | 独立部署、adapter、超时、降级和错误隔离 |
| 规范与实现脱节 | PR 同步文档；阶段退出条件包含一致性验证 |
| 设计系统退化为任意值 | Token 约束、样式审查和视觉验证 |

演进必须基于已观察需求、测量数据或明确平台约束。达到触发条件时，新 ADR 可以替代旧 ADR，但不得删除历史决策。

## 12. 决策与工程规范索引

- [ADR 索引](../adr/README.md)
- [ADR-001：项目基础](../adr/001-project-foundation.md)
- [ADR-002：运行时与包管理](../adr/002-runtime-and-package-management.md)
- [ADR-003：仓库演进策略](../adr/003-repository-evolution-strategy.md)
- [ADR-004：信息架构](../adr/004-information-architecture.md)
- [ADR-005：内容模型](../adr/005-content-model.md)
- [ADR-006：外部产品集成边界](../adr/006-external-product-integration-boundary.md)
- [ADR-007：Feature First 代码组织](../adr/007-feature-first-code-organization.md)
- [ADR-008：Design Token First](../adr/008-design-token-first.md)
- [ADR-009：默认响应式与可访问](../adr/009-responsive-and-accessible-by-default.md)
- [ADR-010：布局系统](../adr/010-layout-system.md)
- [Engineering Handbook](../engineering/handbook.md)
- [Implementation Roadmap](../roadmap/implementation-roadmap.md)
