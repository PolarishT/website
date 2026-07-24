# 架构文档基线设计

> **规范语言：中文。**
>
> [English companion](./2026-07-24-architecture-documentation-design.en.md)

**状态：** 已确认

**日期：** 2026-07-24

**范围：** Blueprint、ADR、工程规范、实施路线图及其双语索引

## 1. 背景

当前仓库是一个可正常构建的 Next.js 16 单应用起始项目。项目愿景已经明确：它不是传统博客或简单作品集，而是一个长期演进、可维护、可开源的个人技术平台，包含 Engineering、Research、Products 三条并列主线。

现有仓库尚未包含正式架构文档、ADR、内容模型、工程规范、路线图或文档治理规则。本设计为这些文档建立统一结构，使后续开发者、开源贡献者和 AI 工具能够在实施前理解项目边界与决策理由。

## 2. 目标

本阶段交付一个可维护的双语文档基线：

1. 用 Blueprint 定义平台愿景、边界、架构原则和质量属性。
2. 用 10 份 ADR 记录已经接受的关键架构决策。
3. 用 Engineering Handbook 定义可执行的工程规则和质量门禁。
4. 用 Roadmap 定义按退出条件推进的实施阶段。
5. 用双语索引连接所有文档，并明确中文主规范与英文伴随版本的同步规则。

## 3. 非目标

本阶段不执行以下工作：

- 不修改应用页面、组件、样式或 metadata。
- 不升级或新增运行时依赖。
- 不处理现有依赖安全告警。
- 不迁移目录到 `apps/web`，不引入 Turborepo。
- 不实现 MDX、内容 schema、测试框架或 CI。
- 不顺手修复 Analytics 挂载位置或模板运行时警告。

这些工作将记录在 Roadmap 的后续阶段中。

## 4. 文档架构

采用分层文档体系：

```text
docs/
├── README.md
├── README.en.md
├── architecture/
│   ├── blueprint.md
│   └── blueprint.en.md
├── adr/
│   ├── README.md
│   ├── README.en.md
│   ├── 001-project-foundation.md
│   ├── 001-project-foundation.en.md
│   └── ...
├── engineering/
│   ├── handbook.md
│   └── handbook.en.md
└── roadmap/
    ├── implementation-roadmap.md
    └── implementation-roadmap.en.md
```

各层职责如下：

- **Blueprint：** 解释平台是什么、系统边界在哪里、遵循哪些原则。
- **ADR：** 解释一项重大决策为什么被接受，以及何时应重新审视。
- **Engineering Handbook：** 定义贡献代码时必须遵守的规则。
- **Roadmap：** 定义先做什么、交付什么、如何验证完成。
- **索引：** 提供导航、状态摘要和语言切换入口。

Blueprint 与 ADR 管“为什么”，Handbook 管“必须怎么做”，Roadmap 管“先做什么”。文档之间不得复制大段规范；应通过相对链接引用唯一权威来源。

## 5. 双语治理

中文是唯一规范主版本，使用不带语言后缀的文件名。英文是完整、语义等价的伴随版本，使用 `.en.md` 后缀。

规则如下：

1. 每对文件必须在标题下互相链接。
2. 中文版本决定规范含义；发生歧义时以中文版本为准。
3. 修改规范时，同一个提交必须同步修改英文伴随版本。
4. 两种语言必须保持相同的章节编号、ADR 状态、日期和内部标识符。
5. 英文版本应表达相同要求，而不是逐字直译不自然的中文句式。
6. 所有仓库内部链接使用相对路径。

## 6. Blueprint 设计

Blueprint 是项目最高层级的架构契约，包含：

- 平台愿景与成功定义。
- Engineering、Research、Products 三条内容主线。
- Landing、Home、领域入口和内容详情的信息架构。
- 网站与独立 RAG、Sales Agent 产品之间的系统边界。
- 当前技术基线与明确排除项。
- Article、Research、Product 三类内容实体概览。
- 性能、可访问性、安全、SEO、可维护性和可观测性质量属性。
- Official First、Stable over Experimental、API First、Documentation First、Responsive First、Design Token First、Feature First、Evolution over Perfection 八项原则。
- 指向 ADR、Handbook 和 Roadmap 的权威链接。

Blueprint 不记录具体组件实现、未经验证的未来功能或精确像素值。

## 7. ADR 设计

首批 ADR 全部标记为 `Accepted`：

1. `ADR-001 Project Foundation`：Next.js 官方 CLI、App Router、TypeScript strict 和官方默认构建路径。
2. `ADR-002 Runtime and Package Management`：Node.js LTS、pnpm、锁文件与环境约束。
3. `ADR-003 Repository Evolution Strategy`：当前保持单应用仓库；出现第二个应用或真实共享包需求时再迁移到 pnpm Workspace + Turborepo。
4. `ADR-004 Information Architecture`：Landing、Home、三条主线与具体内容的层级。
5. `ADR-005 Content Model`：Article、Research、Product 及共享元数据和内容关联。
6. `ADR-006 External Product Integration Boundary`：外部产品独立仓库和部署，网站通过版本化 API 或受控嵌入集成。
7. `ADR-007 Feature-First Code Organization`：按业务领域组织代码，通过公开入口控制 feature 依赖。
8. `ADR-008 Design Token First`：视觉和动效值使用语义化 Token。
9. `ADR-009 Responsive and Accessible by Default`：Mobile First、触控优先、统一断点、reduced motion 和 WCAG 2.2 AA 目标。
10. `ADR-010 Layout System`：Grid 负责二维框架，Flex 负责一维排列，避免绝对定位堆叠页面。

每份 ADR 采用相同结构：

```text
Status
Date
Decision owners
Context
Decision
Decision drivers
Considered options
Consequences
Validation
Revisit triggers
Related decisions
```

已接受 ADR 不改写历史结论。未来推翻决策时创建新 ADR，并在旧 ADR 中标记 `Superseded by`。

## 8. Engineering Handbook 设计

Handbook 包含以下可执行规则：

- Node、pnpm、lockfile 和依赖引入政策。
- TypeScript strict、禁止无理由逃生语法、明确公共类型。
- Next.js Server Components 默认策略和客户端边界。
- Feature First、公开入口和跨 feature 依赖规则。
- 内容 schema、稳定 ID、草稿和关联内容规则。
- Design Tokens、Mobile First、键盘、焦点、对比度、替代文本与 reduced motion。
- Vitest、React Testing Library、Playwright、axe 和人工键盘检查的测试职责。
- 密钥、外部 API、超时、错误映射、日志脱敏、不可信内容与 Analytics 隐私要求。
- 小型提交、PR 描述、UI 截图和架构文档同步要求。
- `install → lint → typecheck → test → build → audit` 的 CI 顺序。

不设置为了数字存在的全局覆盖率门槛；关键业务规则、失败路径和公开接口必须由测试保护。

## 9. Roadmap 设计

Roadmap 采用阶段退出条件，而不是未经依据的日期承诺：

1. **Phase 0 — Architecture Baseline**
2. **Phase 1 — Repository Foundation**
3. **Phase 2 — Design System and Application Shell**
4. **Phase 3 — Content Platform**
5. **Phase 4 — Platform Experiences**
6. **Phase 5 — External Product Integration**
7. **Phase 6 — Open-source Readiness**

每个阶段必须列出目标、入口条件、交付物、验证方式、退出条件和明确不包含的内容。当前文档工作完成 Phase 0；应用与配置修改从 Phase 1 开始。

## 10. 验证策略

Phase 0 文档通过以下检查：

1. 中英文文件成对存在。
2. 每对文件互相链接。
3. ADR 编号从 001 到 010 连续且不重复。
4. ADR 状态、日期和章节在两种语言中一致。
5. 所有相对链接指向现有文件。
6. 不存在未解决标记、空章节或未解释的占位内容。
7. Blueprint、ADR、Handbook 和 Roadmap 的职责没有互相冲突。
8. `pnpm lint` 与 `pnpm build` 继续通过，证明纯文档变更没有影响应用。

## 11. 风险与控制

- **双语漂移：** 通过同一提交同步修改和文件顶部互链控制。
- **规范重复：** 每类规则只保留一个权威来源，其他文档使用链接。
- **过度设计：** ADR-003 明确延迟 Monorepo，Roadmap 使用阶段退出条件。
- **文档与实现脱节：** 架构边界变化必须同时更新 ADR 或 Blueprint。
- **文档过于抽象：** Handbook 使用可执行的 MUST、SHOULD、MUST NOT 规则，Roadmap 提供验证命令和退出条件。

## 12. 验收标准

本设计的实施在满足以下条件后完成：

- 目录结构和全部中英文文档均已创建。
- 中文主规范与英文伴随版本语义等价。
- 10 份 ADR 均包含完整背景、选项、后果、验证和重审触发条件。
- Blueprint 清楚定义系统边界、内容主线、原则和质量属性。
- Handbook 能直接指导后续实现与代码评审。
- Roadmap 能将后续工作拆为可验证阶段。
- 文档检查、lint 和生产构建全部通过。
