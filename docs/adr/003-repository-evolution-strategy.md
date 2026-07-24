# ADR-003：仓库演进策略

> **规范语言：中文。**
>
> [English companion](./003-repository-evolution-strategy.en.md)

**状态：** Accepted

**日期：** 2026-07-24

**决策所有者：** Repository maintainers

## 背景

项目愿景包含网站、RAG 产品和 Sales Agent，但两个产品已经是可独立部署的成熟服务。当前网站只有一个 Next.js 应用，没有第二个部署单元，也没有被多个消费者使用的稳定共享包。

立即建立 `apps/web`、`packages/*` 和 Turborepo 会增加目录、配置、缓存和发布决策，却不能解决当前存在的问题。永久禁止 Monorepo 又会阻塞未来真实的多应用协作。

## 决策

当前保持单应用仓库。代码在应用内部采用 Feature First 和明确公开入口，为未来迁移保留边界，但不创建假想 packages。

只有满足至少一个触发条件时，才提出迁移 ADR：

1. 出现第二个需要独立构建和部署的应用。
2. 出现需要独立版本或发布、并被两个以上真实消费者使用的共享包。

届时首选目标结构是 `apps/web`、`packages/*`、pnpm Workspace 和 Turborepo，但迁移方案仍需根据当时需求验证。

## 决策驱动因素

- 当前只有一个应用和一个部署单元。
- Evolution over Perfection 与 YAGNI 要求避免假想复用。
- RAG 和 Sales Agent 的独立仓库边界已经稳定。
- Feature First 可以在不引入 Monorepo 的情况下建立清晰内部边界。
- 明确触发条件保留未来演进路径。

## 备选方案

1. **立即采用 Monorepo：** 为未来留路，但当前成本大于可验证收益。
2. **永久单仓单应用：** 当前简单，但会把未来合理演进变成原则性阻碍。
3. **触发式演进（接受）：** 现在保持简单，在真实边界出现时迁移。

## 后果

### 正面后果

- 当前结构保持简单，贡献者认知成本低。
- 不为尚不存在的 packages 建立发布和依赖规则。
- 未来迁移有明确、可审查的触发标准。
- 外部产品不会被错误并入网站仓库。

### 负面后果与代价

- 达到触发条件后需要一次受控目录迁移。
- 迁移前必须保持 feature 边界清晰，否则移动成本会上升。
- 不能仅为共享配置的视觉整洁而提前创建 package。

## 验证方式

- 仓库只有一个 Next.js 应用和一个部署目标。
- 不存在只被单一调用方使用的假想共享 package。
- feature 只能通过公开入口被其他 feature 使用。
- 每次提出 `apps/*` 或 `packages/*` 时，都能指出满足的触发条件。

## 重新审视触发条件

- 第二个独立部署应用获得批准。
- 一个共享模块需要独立版本或发布，并拥有两个以上真实消费者。
- 构建、测试或部署规模证明单应用仓库已成为可测量瓶颈。

## 相关决策

- [ADR-002：运行时与包管理](./002-runtime-and-package-management.md)
- [ADR-006：外部产品集成边界](./006-external-product-integration-boundary.md)
- [ADR-007：Feature First 代码组织](./007-feature-first-code-organization.md)
