# 架构文档基线实施计划

> **面向 agentic workers：** 必须使用 `superpowers:subagent-driven-development`（推荐）或 `superpowers:executing-plans` 逐任务实施。本计划所有步骤使用复选框跟踪。

**目标：** 建立以中文为主规范、英文为完整伴随版本的 Blueprint、10 份 ADR、Engineering Handbook、实施 Roadmap 和文档索引。

**架构：** 文档按“总览、决策、规则、顺序”分层：Blueprint 管总体边界，ADR 管决策理由，Handbook 管工程约束，Roadmap 管实施阶段。当前仓库保持单应用结构，本计划只创建 `docs/` 下的文档，不修改应用代码、依赖或构建配置。

**技术栈：** Markdown、Mermaid、Git、Node.js 内联校验脚本、现有 pnpm/Next.js lint 与 build 命令。

## 全局约束

- 中文是不带语言后缀的主规范；英文使用 `.en.md`，并保持语义等价。
- 每对文件必须在标题下互相链接，且在同一次提交中同步创建或修改。
- ADR 状态统一使用 `Accepted`，日期统一为 `2026-07-24`。
- ADR 编号固定为 001–010，不跳号、不复用。
- 所有内部链接使用相对路径；外部术语首次出现时给出清晰定义。
- 不写未解决标记、空章节、模糊承诺或未经确认的未来能力。
- 不修改 `app/layout.tsx`、`package.json`、`pnpm-lock.yaml` 或其他现有应用文件。
- 不引入 Turborepo、MDX、测试依赖、CI 配置或任何新的 npm 包。
- 所有提交只暂存本任务明确列出的文件，保留用户现有未提交修改。
- 规范性中文使用“必须 / 应当 / 不得”；英文对应使用 “MUST / SHOULD / MUST NOT”。

---

## 文件职责映射

| 文件 | 单一职责 |
| --- | --- |
| `docs/README.md` / `docs/README.en.md` | 文档入口、语言规则、状态和导航 |
| `docs/architecture/blueprint.md` / `.en.md` | 平台愿景、系统边界、原则、质量属性 |
| `docs/adr/README.md` / `.en.md` | ADR 规则、状态定义、编号和索引 |
| `docs/adr/001-*.md`–`010-*.md` 及 `.en.md` | 每份文件记录一个架构决策 |
| `docs/engineering/handbook.md` / `.en.md` | 可执行工程规范与质量门禁 |
| `docs/roadmap/implementation-roadmap.md` / `.en.md` | 阶段目标、交付物、验证和退出条件 |

---

### Task 1：创建双语文档入口与治理规则

**文件：**

- 创建：`docs/README.md`
- 创建：`docs/README.en.md`

**接口：**

- 输入：已确认的双语治理设计。
- 输出：后续所有文档可链接的稳定入口和语言规则。

- [ ] **Step 1：验证入口当前不存在**

运行：

```bash
test ! -e docs/README.md
test ! -e docs/README.en.md
```

预期：两个命令均以状态 0 退出。

- [ ] **Step 2：写入中文主索引**

`docs/README.md` 必须包含以下完整结构和信息：

```markdown
# 项目文档

> **规范语言：中文。**
>
> [English companion](./README.en.md)

## 文档治理

中文文档是规范来源。英文文件是完整的语义等价伴随版本；发生歧义时以中文为准。每次规范变更必须在同一个提交中更新两种语言。

## 文档导航

- [架构蓝图](./architecture/blueprint.md)
- [架构决策记录](./adr/README.md)
- [工程手册](./engineering/handbook.md)
- [实施路线图](./roadmap/implementation-roadmap.md)

## 当前状态

- Phase 0 — Architecture Baseline：进行中
- 应用实现：尚未由本阶段修改

## 读者路径

- 新贡献者：Blueprint → Handbook → Roadmap
- 架构评审者：Blueprint → ADR 索引 → 相关 ADR
- 实施者：Roadmap → Handbook → 相关 ADR
```

- [ ] **Step 3：写入英文伴随索引**

`docs/README.en.md` 使用完全相同的章节层级，包含：

```markdown
# Project Documentation

> **Normative language: Chinese.**
>
> [中文主规范](./README.md)

## Documentation Governance

The Chinese documents are normative. English files are complete, semantically equivalent companions; Chinese prevails if ambiguity exists. Every normative change MUST update both languages in the same commit.

## Documentation Navigation

- [Architecture Blueprint](./architecture/blueprint.en.md)
- [Architecture Decision Records](./adr/README.en.md)
- [Engineering Handbook](./engineering/handbook.en.md)
- [Implementation Roadmap](./roadmap/implementation-roadmap.en.md)

## Current Status

- Phase 0 — Architecture Baseline: in progress
- Application implementation: unchanged by this phase

## Reading Paths

- New contributors: Blueprint → Handbook → Roadmap
- Architecture reviewers: Blueprint → ADR index → relevant ADRs
- Implementers: Roadmap → Handbook → relevant ADRs
```

- [ ] **Step 4：验证互链和结构**

运行：

```bash
rg -n "^#|^##|README\\.en\\.md|README\\.md|architecture/blueprint|adr/README|engineering/handbook|roadmap/implementation-roadmap" docs/README.md docs/README.en.md
```

预期：两份文件均包含标题、四个二级章节、语言互链和四类文档入口。

- [ ] **Step 5：提交入口文档**

```bash
git add docs/README.md docs/README.en.md
git commit -m "docs: add bilingual documentation index"
```

---

### Task 2：创建双语架构 Blueprint

**文件：**

- 创建：`docs/architecture/blueprint.md`
- 创建：`docs/architecture/blueprint.en.md`

**接口：**

- 输入：ADR-001–010 的已确认方向。
- 输出：供 ADR、Handbook、Roadmap 引用的最高层级架构契约。

- [ ] **Step 1：验证 Blueprint 当前不存在**

运行：

```bash
test ! -e docs/architecture/blueprint.md
test ! -e docs/architecture/blueprint.en.md
```

预期：两个命令均以状态 0 退出。

- [ ] **Step 2：写入中文 Blueprint**

`docs/architecture/blueprint.md` 必须按以下顺序包含完整章节：

```markdown
# 个人技术平台架构蓝图

> **规范语言：中文。**
>
> [English companion](./blueprint.en.md)

**状态：** Accepted
**日期：** 2026-07-24

## 1. 执行摘要
## 2. 愿景与成功定义
## 3. 平台范围与非目标
## 4. 架构原则
## 5. 系统上下文与边界
## 6. 信息架构
## 7. 内容模型概览
## 8. 技术基线
## 9. 质量属性
## 10. 数据与集成流
## 11. 风险与演进策略
## 12. 决策与工程规范索引
```

各章节必须明确写入以下内容：

- 平台是 Engineering、Research、Products 三条并列主线，不是传统博客。
- Landing 展示代表性能力；Home 解释身份和活动；三条主线进入具体内容。
- RAG 与 Sales Agent 保持独立仓库和部署，网站是 API 消费者。
- 当前技术基线是 Next.js 16、React 19、TypeScript strict、Tailwind CSS 4、pnpm、Vercel。
- 当前不引入数据库、CMS、Monorepo、账户系统或站内产品后端。
- 八项原则必须逐条解释实际约束，而不是只列英文名称。
- Article、Research、Product 共享稳定 ID、标题、描述、状态、日期、标签、关联内容和 SEO 元数据。
- 性能目标包含 Core Web Vitals、移动端预算和动效降级；可访问性目标为 WCAG 2.2 AA。
- 安全目标包含密钥隔离、不可信输入、依赖审计、日志脱敏和外部 API 超时。

系统上下文必须包含以下 Mermaid 图：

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

- [ ] **Step 3：写入英文 Blueprint**

英文文件使用与中文完全一致的 12 节编号、状态、日期、图结构和约束。图中的节点文字翻译为 `Visitor`、`Personal Technology Platform (Next.js)`、`Contributor`、`Website Repository`、`Versioned Content`、`RAG Product API`、`Sales Agent API`、`Independent RAG Service`、`Independent Sales Agent Service`。

英文必须明确声明：

```markdown
The Chinese Blueprint is normative. This document is a complete semantic companion, not an independent source of architecture decisions.
```

- [ ] **Step 4：验证 Blueprint 结构**

运行：

```bash
rg -c "^## [0-9]+\\." docs/architecture/blueprint.md docs/architecture/blueprint.en.md
rg -n "Engineering|Research|Products|WCAG 2\\.2 AA|Next\\.js 16|RAG|Sales Agent|mermaid" docs/architecture/blueprint.md docs/architecture/blueprint.en.md
```

预期：两份文件各有 12 个编号章节，并包含全部平台主线、质量目标、技术基线和系统边界。

- [ ] **Step 5：提交 Blueprint**

```bash
git add docs/architecture/blueprint.md docs/architecture/blueprint.en.md
git commit -m "docs: add bilingual architecture blueprint"
```

---

### Task 3：创建 ADR 治理、ADR-001、ADR-002 和 ADR-003

**文件：**

- 创建：`docs/adr/README.md`
- 创建：`docs/adr/README.en.md`
- 创建：`docs/adr/001-project-foundation.md`
- 创建：`docs/adr/001-project-foundation.en.md`
- 创建：`docs/adr/002-runtime-and-package-management.md`
- 创建：`docs/adr/002-runtime-and-package-management.en.md`
- 创建：`docs/adr/003-repository-evolution-strategy.md`
- 创建：`docs/adr/003-repository-evolution-strategy.en.md`

**接口：**

- 输入：Blueprint 的原则和当前单应用仓库事实。
- 输出：ADR 生命周期、索引和项目基础决策。

- [ ] **Step 1：创建 ADR 索引**

中文和英文索引必须定义：

- `Proposed`、`Accepted`、`Deprecated`、`Superseded` 四种状态。
- ADR 编号不可复用，接受后不得重写历史结论。
- 新决策通过新 ADR 替代旧决策。
- 索引表包含编号、标题、状态、日期和语言链接。
- 001–010 全部列出为 `Accepted`、日期 `2026-07-24`。

- [ ] **Step 2：使用固定 ADR 结构**

所有 ADR 文件使用以下中文结构，英文版本逐节对应：

```markdown
# ADR-NNN：标题

> **规范语言：中文。**
>
> [English companion](./NNN-slug.en.md)

**状态：** Accepted
**日期：** 2026-07-24
**决策所有者：** Repository maintainers

## 背景
## 决策
## 决策驱动因素
## 备选方案
## 后果
### 正面后果
### 负面后果与代价
## 验证方式
## 重新审视触发条件
## 相关决策
```

- [ ] **Step 3：写入 ADR-001**

`ADR-001` 的确定内容：

| 项目 | 内容 |
| --- | --- |
| 决策 | 使用 Next.js 官方 CLI 建立的 App Router、TypeScript strict 项目，并保持官方构建路径 |
| 选择方案 | 官方 CLI |
| 拒绝方案 | 社区模板；完全手工搭建；改用 Vite SPA |
| 驱动因素 | 官方升级路径、SSR/SSG/metadata 能力、Vercel 集成、降低模板隐式约束 |
| 代价 | 必须学习 Next.js 服务端/客户端边界；不能把项目当普通 React SPA |
| 验证 | `pnpm lint`、`pnpm build`，以及仅存在 App Router 页面 |
| 重审触发 | Next.js 不再满足部署/内容需求，或官方支持路径发生重大变化 |

- [ ] **Step 4：写入 ADR-002**

`ADR-002` 的确定内容：

| 项目 | 内容 |
| --- | --- |
| 决策 | 使用受支持的 Node.js LTS、pnpm 和提交到 Git 的 `pnpm-lock.yaml` |
| 选择方案 | Node.js LTS + pnpm |
| 拒绝方案 | npm、Yarn、Bun 作为仓库标准 |
| 驱动因素 | 确定性安装、磁盘效率、未来 workspace 支持、生态成熟度 |
| 代价 | 贡献者需要启用 Corepack 或安装 pnpm；版本必须在 Phase 1 固定 |
| 验证 | `pnpm install --frozen-lockfile`、版本检查、无其他包管理器锁文件 |
| 重审触发 | pnpm 维护或兼容性显著下降，或官方平台支持发生变化 |

- [ ] **Step 5：写入 ADR-003**

`ADR-003` 的确定内容：

| 项目 | 内容 |
| --- | --- |
| 决策 | 现在保持单应用仓库；满足明确触发条件后才迁移 Monorepo |
| 迁移触发 | 出现第二个独立部署应用；或出现需要独立版本/发布、被两个以上消费者使用的真实共享包 |
| 迁移目标 | `apps/web`、`packages/*`、pnpm Workspace、Turborepo |
| 拒绝方案 | 立即迁移 Monorepo；永久禁止 Monorepo |
| 驱动因素 | YAGNI、降低初期维护成本、保留未来演进路径 |
| 代价 | 未来达到触发条件时需要一次受控目录迁移 |
| 验证 | 当前只有一个 Next.js 应用，且不存在为假想复用建立的 package |
| 重审触发 | 任一迁移触发条件成立 |

- [ ] **Step 6：验证并提交基础 ADR**

运行：

```bash
rg -n "^# ADR-00[1-3]|\\*\\*状态：\\*\\* Accepted|\\*\\*Status:\\*\\* Accepted|2026-07-24" docs/adr
```

预期：三个编号在中英文文件中各出现一次，状态和日期一致。

提交：

```bash
git add docs/adr/README.md docs/adr/README.en.md docs/adr/001-* docs/adr/002-* docs/adr/003-*
git commit -m "docs: record project foundation ADRs"
```

---

### Task 4：创建 ADR-004 至 ADR-007

**文件：**

- 创建：`docs/adr/004-information-architecture.md`
- 创建：`docs/adr/004-information-architecture.en.md`
- 创建：`docs/adr/005-content-model.md`
- 创建：`docs/adr/005-content-model.en.md`
- 创建：`docs/adr/006-external-product-integration-boundary.md`
- 创建：`docs/adr/006-external-product-integration-boundary.en.md`
- 创建：`docs/adr/007-feature-first-code-organization.md`
- 创建：`docs/adr/007-feature-first-code-organization.en.md`

**接口：**

- 输入：Blueprint 的信息架构、内容和外部系统边界。
- 输出：平台领域结构和代码边界决策。

- [ ] **Step 1：写入 ADR-004**

确定内容：

- 采用 `Landing → Home → Engineering / Research / Products → Detail` 层级。
- Landing 优先展示代表性技术能力，不承担完整个人介绍。
- Home 解释身份、当前工作和三个领域入口。
- 拒绝传统博客首页、所有信息放单页、产品 iframe 集合三种方案。
- 验证方式是每个页面都能映射到一个层级，且关键内容三次交互内可达。
- 当用户研究证明层级不可发现或出现新一级领域时重新审视。

- [ ] **Step 2：写入 ADR-005**

确定内容：

- 一级内容实体只有 Article、Research、Product。
- 共享字段固定为：`id`、`title`、`description`、`status`、`createdAt`、`updatedAt`、`tags`、`relatedIds`、`seo`。
- Article 扩展 `category`、`readingTime`；Research 扩展 `timeline`、`experiments`、`references`；Product 扩展 `demoUrl`、`architecture`、`versions`。
- 关系使用稳定 ID，不使用可变标题。
- 初期统一采用版本控制内容管线，具体 schema 工具在 Phase 3 实施计划中确定。
- 拒绝所有内容使用一个无类型模型、三套完全独立管线和立即采用 CMS。

- [ ] **Step 3：写入 ADR-006**

确定内容：

- RAG 和 Sales Agent 保持独立仓库、部署、生命周期和数据边界。
- 网站通过版本化 API adapter 集成；受控嵌入只在 API 无法提供目标体验且经过安全评审时允许。
- 浏览器不得直接持有服务端密钥。
- 集成必须定义超时、错误映射、降级 UI、日志脱敏和可用性边界。
- 拒绝复制产品源码进网站、默认 iframe 和让网站成为两个产品的后端。

- [ ] **Step 4：写入 ADR-007**

确定内容：

- 按 `engineering`、`research`、`products` 等业务 feature 组织代码。
- feature 通过公开入口暴露接口，其他 feature 不得导入其内部路径。
- 只有出现两个以上真实消费者并形成稳定接口时才抽取共享模块。
- 路由层负责组合 feature，不承载领域规则。
- 拒绝全局 `components/hooks/utils` 技术分层和过早建立 packages。

- [ ] **Step 5：验证并提交领域 ADR**

运行：

```bash
rg -n "^# ADR-00[4-7]|Article|Research|Product|版本化 API|Feature First|stable ID|稳定 ID" docs/adr/00[4-7]-*
```

预期：四项决策在中英文版本中均具有明确边界、拒绝方案、验证和重审触发条件。

提交：

```bash
git add docs/adr/004-* docs/adr/005-* docs/adr/006-* docs/adr/007-*
git commit -m "docs: record platform domain ADRs"
```

---

### Task 5：创建 ADR-008 至 ADR-010

**文件：**

- 创建：`docs/adr/008-design-token-first.md`
- 创建：`docs/adr/008-design-token-first.en.md`
- 创建：`docs/adr/009-responsive-and-accessible-by-default.md`
- 创建：`docs/adr/009-responsive-and-accessible-by-default.en.md`
- 创建：`docs/adr/010-layout-system.md`
- 创建：`docs/adr/010-layout-system.en.md`

**接口：**

- 输入：Blueprint 的体验原则和质量属性。
- 输出：设计、响应式、可访问性和布局的稳定约束。

- [ ] **Step 1：写入 ADR-008**

确定内容：

- 颜色、字体、字号、行高、间距、圆角、阴影、层级、容器宽度和动效使用语义化 Token。
- 组件消费 `surface`、`text-muted`、`space-section`、`motion-fast` 一类语义，不直接依赖任意像素或颜色。
- 原始值只允许在 Token 定义层出现。
- 拒绝页面级任意值、照搬第三方设计系统和用组件默认值充当项目设计语言。
- 验证包括任意值扫描、主题切换和视觉回归。

- [ ] **Step 2：写入 ADR-009**

确定内容：

- 设计顺序为 Mobile → Tablet → Desktop → Large Screen。
- 交互默认支持触控和键盘，不得依赖 Hover。
- 所有组件使用统一断点命名；正文具有最大可读行宽。
- 尊重 `prefers-reduced-motion`，移动端允许降低动效复杂度。
- WCAG 2.2 AA 是目标，包括焦点、对比度、语义结构、替代文本和键盘可达。
- 拒绝桌面完成后补手机、仅缩放桌面布局和让所有设备视觉完全相同。

- [ ] **Step 3：写入 ADR-010**

确定内容：

- Grid 负责二维页面框架，Flexbox 负责一维排列。
- 绝对定位只用于不参与文档流的装饰、叠层和明确覆盖，不用于构建主要页面结构。
- 容器控制响应式变化，领域组件不读取设备型号。
- 间距只来自 Token，内容宽度使用流式尺寸和上限。
- 拒绝固定桌面画布、绝对定位堆叠和按设备复制组件。

- [ ] **Step 4：完成 ADR 索引并验证**

将 `docs/adr/README.md` 和 `.en.md` 中 008–010 的链接指向实际文件，并运行：

```bash
find docs/adr -maxdepth 1 -type f -name '0??-*.md' | sort
rg -n "^# ADR-0(08|09|10)|WCAG 2\\.2 AA|Grid|Flex|Token" docs/adr/00[8-9]-* docs/adr/010-*
```

预期：存在 20 个 ADR 内容文件，每个编号各有中文和英文版本。

- [ ] **Step 5：提交体验 ADR**

```bash
git add docs/adr/README.md docs/adr/README.en.md docs/adr/008-* docs/adr/009-* docs/adr/010-*
git commit -m "docs: record experience system ADRs"
```

---

### Task 6：创建 Engineering Handbook

**文件：**

- 创建：`docs/engineering/handbook.md`
- 创建：`docs/engineering/handbook.en.md`

**接口：**

- 输入：Blueprint 质量属性和 ADR 约束。
- 输出：后续实施与代码评审可直接执行的规范。

- [ ] **Step 1：写入中文 Handbook**

必须包含以下编号章节：

```markdown
## 1. 规范关键词与适用范围
## 2. 本地环境与包管理
## 3. 依赖准入与安全更新
## 4. TypeScript 与代码风格
## 5. Next.js 与 React 边界
## 6. Feature First 与模块接口
## 7. 数据、内容与 schema
## 8. 设计系统与样式
## 9. 响应式与可访问性
## 10. 动效与性能
## 11. 外部 API、错误处理与日志
## 12. 测试策略
## 13. Git、提交与 Pull Request
## 14. CI、发布与完成定义
## 15. 文档与 ADR 治理
```

规范必须明确：

- RFC 2119 风格关键词的中文含义。
- CI 使用 frozen lockfile；仓库只接受 pnpm lockfile。
- 新生产依赖需要理由、维护状态、bundle/运行时影响、许可证和安全检查。
- High/Critical 生产依赖漏洞阻止发布，除非有记录风险和明确到期时间的临时豁免。
- TypeScript 保持 strict；逃生语法必须有局部理由。
- 默认 Server Components；只在交互、浏览器 API 或客户端状态需要时使用客户端组件。
- feature 只能通过公开入口被其他 feature 使用。
- 内容 frontmatter 必须在构建时校验；草稿不进入 sitemap 和公开列表。
- 样式必须使用 Token；动效不能阻塞阅读，必须支持 reduced motion。
- 外部 API adapter 必须设置超时、结构化错误、用户可理解降级和脱敏日志。
- Vitest 负责纯逻辑/schema，React Testing Library 负责组件交互，Playwright 负责关键路径，axe 与人工键盘检查负责可访问性。
- PR 必须说明目的、范围、验证、风险；UI 变更提供桌面和手机证据。
- 完成定义至少包含 lint、typecheck、test、build 和适用的 audit。

- [ ] **Step 2：写入英文 Handbook**

英文使用相同 15 节编号，并将中文“必须 / 应当 / 不得”分别保持为 “MUST / SHOULD / MUST NOT”。不得降低中文主规范中的强制程度。

- [ ] **Step 3：验证 Handbook**

运行：

```bash
rg -c "^## [0-9]+\\." docs/engineering/handbook.md docs/engineering/handbook.en.md
rg -n "必须|应当|不得|MUST|SHOULD|MUST NOT|Vitest|Playwright|WCAG 2\\.2 AA|frozen lockfile" docs/engineering/handbook.md docs/engineering/handbook.en.md
```

预期：两份文件各有 15 个编号章节，且关键规范与测试职责完整。

- [ ] **Step 4：提交 Handbook**

```bash
git add docs/engineering/handbook.md docs/engineering/handbook.en.md
git commit -m "docs: add bilingual engineering handbook"
```

---

### Task 7：创建实施 Roadmap

**文件：**

- 创建：`docs/roadmap/implementation-roadmap.md`
- 创建：`docs/roadmap/implementation-roadmap.en.md`

**接口：**

- 输入：Blueprint、ADR 和 Handbook。
- 输出：后续实现计划的阶段顺序和完成门槛。

- [ ] **Step 1：写入七个阶段**

每个阶段必须使用相同子结构：`目标`、`入口条件`、`交付物`、`验证`、`退出条件`、`明确不包含`。

确定阶段内容：

| 阶段 | 交付物 | 核心退出条件 |
| --- | --- | --- |
| Phase 0 Architecture Baseline | 双语 Blueprint、10 份 ADR、Handbook、Roadmap、索引 | 文件配对、链接、编号、lint、build 全部验证 |
| Phase 1 Repository Foundation | 版本固定、安全依赖处理、format/typecheck/test 脚本、CI | 干净安装和全部质量命令通过，生产审计无未豁免 High/Critical |
| Phase 2 Design System and Application Shell | Token、字体、主题、容器、导航、错误/加载边界 | 桌面和手机视觉验证、键盘路径、reduced motion、无横向溢出 |
| Phase 3 Content Platform | MDX/schema、内容索引、草稿、关联、SEO、sitemap | 无效内容构建失败，三类示例内容可生成和关联 |
| Phase 4 Platform Experiences | Landing、Home、Engineering、Research、Products 和详情页 | 关键导航 E2E、SEO、可访问性和响应式验收通过 |
| Phase 5 External Product Integration | RAG/Sales adapter、演示入口、超时、错误和降级 | 两个集成的成功、超时、不可用路径均通过测试 |
| Phase 6 Open-source Readiness | CONTRIBUTING、SECURITY、LICENSE 决策、发布与性能预算 | 新贡献者可按文档完成本地验证，发布门禁完整 |

- [ ] **Step 2：标记当前状态**

中文与英文 Roadmap 均将 Phase 0 标记为 `In progress`，Phase 1–6 标记为 `Not started`。Phase 0 只有在本计划所有验证通过后才能改为 `Complete`。

- [ ] **Step 3：验证并提交 Roadmap**

运行：

```bash
rg -c "^## Phase [0-6]" docs/roadmap/implementation-roadmap.md docs/roadmap/implementation-roadmap.en.md
rg -n "入口条件|退出条件|Entry Criteria|Exit Criteria|In progress|Not started" docs/roadmap/implementation-roadmap.md docs/roadmap/implementation-roadmap.en.md
```

预期：两份文件各有七个阶段，每个阶段包含完整入口和退出条件。

提交：

```bash
git add docs/roadmap/implementation-roadmap.md docs/roadmap/implementation-roadmap.en.md
git commit -m "docs: add phased implementation roadmap"
```

---

### Task 8：执行文档一致性和仓库质量验收

**文件：**

- 可能修改：本计划创建的任意 `docs/README*`、`docs/architecture/*`、`docs/adr/*`、`docs/engineering/*`、`docs/roadmap/*`
- 不得修改：应用、依赖、锁文件和构建配置

**接口：**

- 输入：Tasks 1–7 的全部文档。
- 输出：达到 Phase 0 退出条件的文档基线。

- [ ] **Step 1：验证双语文件配对**

运行：

```bash
node -e 'const fs=require("fs"),path=require("path");const roots=["docs","docs/architecture","docs/adr","docs/engineering","docs/roadmap"];const missing=[];for(const root of roots){for(const name of fs.readdirSync(root)){if(!name.endsWith(".md")||name.endsWith(".en.md"))continue;const en=path.join(root,name.replace(/\.md$/,".en.md"));if(!fs.existsSync(en))missing.push(en)}}if(missing.length){console.error(missing.join("\n"));process.exit(1)}console.log("All normative documents have English companions.")'
```

预期：输出 `All normative documents have English companions.`

- [ ] **Step 2：验证相对链接**

运行：

```bash
node -e 'const fs=require("fs"),path=require("path");const roots=["docs/README.md","docs/README.en.md","docs/architecture","docs/adr","docs/engineering","docs/roadmap"];const files=[];for(const item of roots){const stat=fs.statSync(item);if(stat.isFile())files.push(item);else for(const name of fs.readdirSync(item))if(name.endsWith(".md"))files.push(path.join(item,name))}const broken=[];for(const file of files){const text=fs.readFileSync(file,"utf8");for(const match of text.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)){const raw=match[1];if(/^(https?:|mailto:|#)/.test(raw))continue;const target=path.resolve(path.dirname(file),raw.split("#")[0]);if(!fs.existsSync(target))broken.push(`${file} -> ${raw}`)}}if(broken.length){console.error(broken.join("\n"));process.exit(1)}console.log("All relative links resolve.")'
```

预期：输出 `All relative links resolve.`

- [ ] **Step 3：验证 ADR 编号与数量**

运行：

```bash
node -e 'const fs=require("fs");const files=fs.readdirSync("docs/adr").filter(x=>/^0\d\d-.*\.md$/.test(x)&&!x.endsWith(".en.md")).sort();const expected=Array.from({length:10},(_,i)=>String(i+1).padStart(3,"0"));const actual=files.map(x=>x.slice(0,3));if(JSON.stringify(actual)!==JSON.stringify(expected)){console.error({expected,actual});process.exit(1)}console.log("ADR numbers 001-010 are complete and unique.")'
```

预期：输出 `ADR numbers 001-010 are complete and unique.`

- [ ] **Step 4：扫描未解决内容和格式错误**

运行：

```bash
rg -n "T[B]D|T[O]DO|FIXME|待定|稍后补充|P[L]ACEHOLDER" docs/README*.md docs/architecture docs/adr docs/engineering docs/roadmap
git diff --check
```

预期：第一条命令没有匹配；第二条命令没有输出。

- [ ] **Step 5：验证应用未受影响**

运行：

```bash
pnpm lint
pnpm build
```

预期：ESLint 状态 0；Next.js 生产构建成功并生成静态 `/` 路由。

- [ ] **Step 6：确认没有暂存用户原有修改**

运行：

```bash
git status --short
git diff --cached --name-only
```

预期：`app/layout.tsx`、`package.json`、`pnpm-lock.yaml` 可以保持为未暂存修改，但不得出现在 cached 列表中。

- [ ] **Step 7：将 Phase 0 标记为完成并提交验收修正**

只有 Steps 1–6 全部通过后，才把中英文 Roadmap 的 Phase 0 状态从 `In progress` 改为 `Complete`。

```bash
git add docs/README.md docs/README.en.md docs/architecture docs/adr docs/engineering docs/roadmap
git commit -m "docs: complete architecture baseline"
```

- [ ] **Step 8：最终状态检查**

运行：

```bash
git status --short --branch
git log --oneline -8
```

预期：本计划创建的文档没有未提交变更；用户原有的三个应用相关修改仍保持原状态；最近提交按任务边界清晰展示。
