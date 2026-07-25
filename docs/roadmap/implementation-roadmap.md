# 个人技术平台实施路线图

> **规范语言：中文。**
>
> [English companion](./implementation-roadmap.en.md)

本 Roadmap 以可验证退出条件推进，不承诺缺乏依据的日期。阶段编号表示依赖顺序；在上一阶段退出条件满足前，不得宣布下一阶段完成。

## Phase 0 — Architecture Baseline

**状态：** Complete

### 目标

建立后续实现可以直接引用的双语架构与工程基线。

### 入口条件

- 平台愿景、三条主线和外部产品边界已经确认。
- 当前仓库状态和质量问题已经完成只读审查。
- 中文主规范与英文伴随版本的治理方式已经确认。

### 交付物

- 双语文档索引。
- 双语 Architecture Blueprint。
- ADR-001 至 ADR-010 及双语 ADR 索引。
- 双语 Engineering Handbook。
- 双语 Implementation Roadmap。
- 已确认的设计说明与本实施计划。

### 验证

```bash
pnpm lint
pnpm build
```

并验证：

- 中文文件均有英文伴随版本。
- 每对文件互相链接。
- ADR 编号 001–010 连续且唯一。
- 所有内部相对链接存在。
- 文档没有未解决标记、空章节或冲突职责。

### 退出条件

- 所有交付物已提交。
- 文档配对、链接、编号和格式检查通过。
- lint 与生产构建通过。
- Phase 0 状态在中英文 Roadmap 中同步更新为 `Complete`。

### 明确不包含

- 不修改页面、样式、metadata 或路由。
- 不升级依赖或处理安全告警。
- 不实现测试框架、CI、MDX 或 Monorepo。

## Phase 1 — Repository Foundation

**状态：** Complete

### 目标

建立确定、可重复、安全的仓库和质量门禁，使后续功能在稳定基础上开发。

### 入口条件

- Phase 0 完成。
- 当前依赖审计、运行环境和构建行为有可复现记录。
- 仓库维护者确认支持的 Node.js LTS 与 pnpm 版本。

### 交付物

- `packageManager`、Node `engines` 和一致的本地版本文件。
- format、typecheck、test、audit 等独立 scripts。
- 统一格式化配置。
- Vitest、React Testing Library、Playwright 和 axe 的最小可运行基线。
- CI：frozen install → lint → format check → typecheck → tests → build → audit。
- 解决当前 Sharp 与 PostCSS 安全告警，或记录符合 Handbook 的临时限时豁免。
- 修正 Analytics 挂载位置、默认 metadata 和当前运行时警告。
- 仓库级依赖更新与安全流程。

### 验证

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm audit --prod
```

### 退出条件

- 干净 checkout 可以只依赖文档命令完成安装和验证。
- 所有质量命令状态为 0。
- 没有未豁免的 High/Critical 生产依赖漏洞。
- CI 在 Pull Request 上执行同一命令集。

### 明确不包含

- 不建立完整设计系统。
- 不实现内容模型或正式页面。
- 不因测试工具产生 Monorepo。

## Phase 2 — Design System and Application Shell

**状态：** Complete

### 目标

建立统一视觉语言、响应式布局和可访问应用外壳，为所有领域体验提供稳定基础。

### 入口条件

- Phase 1 完成。
- 设计方向、字体策略和代表性视觉参考经过确认。
- ADR-008、ADR-009、ADR-010 仍然适用。

### 交付物

- 颜色、排版、间距、圆角、阴影、层级、容器和动效 Tokens。
- 全局字体、主题、背景和焦点样式。
- 响应式容器、Grid/Flex 布局原语。
- Header、Navigation、Footer 和 skip link。
- Loading、Error、Empty、Not Found 基础状态。
- reduced-motion 与触控/键盘交互基础。
- 代表性组件状态和视觉验证页面。

### 验证

- 手机、平板、桌面和大屏没有横向溢出。
- Header、Navigation 和核心外壳仅使用键盘可操作。
- 自动化 axe 无未解释严重问题。
- reduced-motion 环境关闭非必要大幅动效。
- 生产构建的性能基线被记录。

### 退出条件

- 页面外壳可以承载三条领域主线。
- 核心 Tokens 和布局原语有测试与文档。
- 桌面和手机视觉证据经过评审。
- 可访问性、响应式和性能基线通过。

### 明确不包含

- 不填充完整 Engineering、Research 或 Products 内容。
- 不集成外部产品 API。
- 不建立 CMS。

## Phase 3 — Content Platform

**状态：** Complete

**完成说明：** 已交付双语 MDX 管线、schema 与全局校验、稳定 ID 关联、草稿隔离、SEO、sitemap 与 JSON-LD、三类双语示例、自动化测试和中英文作者指南。

### 目标

实现可校验、可关联、可索引的 Article、Research、Product 内容平台。

### 入口条件

- Phase 2 完成。
- ADR-005 字段和状态模型经过实现前复核。
- 示例 Article、Research、Product 内容已准备。

### 交付物

- MDX 或等价版本控制内容管线。
- 共享基础 schema 与三类领域扩展。
- 稳定 ID、slug、日期、状态、标签和 `relatedIds` 校验。
- 内容索引、关联解析和排序。
- 草稿过滤。
- metadata、canonical URL、sitemap 和结构化数据。
- 三类有效示例与无效 fixture。

### 验证

- 有效三类内容可以构建和渲染。
- 缺失字段、重复 ID、无效关系和错误日期使构建失败。
- 草稿不进入公开列表、sitemap 或结构化数据。
- 关联内容使用稳定 ID，并正确生成链接。

### 退出条件

- 内容 schema 和管线有完整成功/失败测试。
- 三类内容均能生成详情页数据。
- SEO 与草稿规则通过自动化验证。
- 内容作者能按文档新增内容。

### 明确不包含

- 不建立在线编辑器或 CMS。
- 不实现完整视觉页面。
- 不接入数据库。

## Phase 4 — Platform Experiences

**状态：** Not started

### 目标

实现 Landing、Home、Engineering、Research、Products 及详情体验。

### 入口条件

- Phase 3 完成。
- 每类页面的内容优先级和代表性内容已确认。
- 设计系统能够覆盖所需组件和布局。

### 交付物

- Landing：代表性技术能力与进入 Home 的明确路径。
- Home：身份、当前工作和三条主线精选内容。
- Engineering 列表与 Article 详情。
- Research 列表、时间线与 Research 详情。
- Products 列表、Product 详情和受控演示入口。
- 相关内容、标签、空状态、错误状态与分享 metadata。
- 全站导航、SEO 与 Analytics 事件。

### 验证

- Playwright 覆盖 Landing → Home → 三条主线 → 详情。
- 关键内容在三次交互内可达。
- 手机与桌面关键截图通过评审。
- 键盘路径、axe、reduced motion 和 Core Web Vitals 目标通过。

### 退出条件

- 三条主线均有真实可用内容和详情体验。
- 关键用户路径、SEO、响应式和可访问性验收通过。
- 外部产品不可用时静态 Product 内容仍完整。

### 明确不包含

- 不在此阶段实现产品后端。
- 不默认嵌入完整外部产品。
- 不增加账户系统。

## Phase 5 — External Product Integration

**状态：** Not started

### 目标

为 RAG 和 Sales Agent 提供安全、可降级、可观测的产品体验入口。

### 入口条件

- Phase 4 完成。
- 两个产品提供经过确认的版本化 API 或受控集成契约。
- 安全、隐私和数据保留边界已明确。

### 交付物

- RAG adapter 与稳定网站模型。
- Sales Agent adapter 与稳定网站模型。
- 服务端凭据和环境配置。
- 超时、取消、错误映射、响应校验与有限重试。
- 成功、空状态、不可用和降级 UI。
- 本地 mock/fixture 与集成测试。
- 脱敏日志、健康信号和最少 Analytics 事件。

### 验证

- 两个 adapter 的成功、超时、无效响应和不可用路径通过测试。
- 浏览器 bundle 不包含服务端密钥。
- 外部产品失败不影响核心内容页面。
- 手机、键盘和 reduced-motion 条件下演示入口可操作。

### 退出条件

- 两个集成在预览环境通过成功与故障演练。
- 错误、日志和数据边界经过安全评审。
- 降级体验可理解且不产生误导。

### 明确不包含

- 不把产品源码迁入网站。
- 不让网站承担产品用户数据存储。
- 不为模拟完整产品而复制业务逻辑。

## Phase 6 — Open-source Readiness

**状态：** Not started

### 目标

让外部贡献者能够安全、清晰、可重复地理解、运行和改进项目。

### 入口条件

- Phase 5 完成，或维护者明确批准不依赖外部产品集成的开源发布范围。
- 架构、工程和质量门禁与实现一致。

### 交付物

- 面向贡献者的根 README 与本地启动说明。
- `CONTRIBUTING.md`、`SECURITY.md`、行为准则和许可证决策。
- Issue、Pull Request 和安全报告流程。
- Release、changelog、版本和回滚流程。
- 性能预算、浏览器支持和可访问性支持声明。
- 文档治理与双语贡献流程。

### 验证

- 新贡献者从干净 checkout 按文档完成安装、测试和构建。
- 安全报告有私密渠道和响应责任。
- 许可证覆盖源码、内容和第三方资产。
- 发布流程可在预览或测试版本中完整演练。

### 退出条件

- 贡献、治理、安全、许可证和发布文档完整。
- CI 与发布门禁可重复。
- 外部贡献者无需未记录知识即可完成一个小变更。

### 明确不包含

- 不承诺无人维护的社区功能。
- 不开放未完成安全评审的产品凭据或数据。
- 不因开源目标改变外部产品的独立仓库边界。
