# 架构决策记录

> **规范语言：中文。**
>
> [English companion](./README.en.md)

## ADR 的作用

Architecture Decision Record（ADR）记录影响平台结构、边界、质量属性或长期维护成本的重要决策。ADR 解释背景、选择理由、备选方案、后果和重新审视条件；它不替代实现计划或工程手册。

## 状态

- **Proposed：** 正在评审，尚不能作为实施依据。
- **Accepted：** 已接受，后续实现必须遵守。
- **Deprecated：** 决策仍保留历史价值，但不应在新实现中继续采用。
- **Superseded：** 已由新 ADR 取代，旧记录保留并链接到替代决策。

## 治理规则

1. ADR 编号按创建顺序递增，不得复用。
2. 已接受 ADR 不得通过重写来抹去原决策；方向变化必须创建新 ADR。
3. 状态、日期、决策所有者和替代关系必须明确。
4. 中文是主规范；英文伴随版本必须在同一提交中同步更新。
5. 影响架构边界的 Pull Request 必须链接相关 ADR，必要时新增 ADR。

## 决策索引

| 编号 | 决策 | 状态 | 日期 |
| --- | --- | --- | --- |
| [ADR-001](./001-project-foundation.md) | 项目基础 | Accepted | 2026-07-24 |
| [ADR-002](./002-runtime-and-package-management.md) | 运行时与包管理 | Accepted | 2026-07-24 |
| [ADR-003](./003-repository-evolution-strategy.md) | 仓库演进策略 | Accepted | 2026-07-24 |
| [ADR-004](./004-information-architecture.md) | 信息架构 | Accepted | 2026-07-24 |
| [ADR-005](./005-content-model.md) | 内容模型 | Accepted | 2026-07-24 |
| [ADR-006](./006-external-product-integration-boundary.md) | 外部产品集成边界 | Accepted | 2026-07-24 |
| [ADR-007](./007-feature-first-code-organization.md) | Feature First 代码组织 | Accepted | 2026-07-24 |
| [ADR-008](./008-design-token-first.md) | Design Token First | Accepted | 2026-07-24 |
| [ADR-009](./009-responsive-and-accessible-by-default.md) | 默认响应式与可访问 | Accepted | 2026-07-24 |
| [ADR-010](./010-layout-system.md) | 布局系统 | Accepted | 2026-07-24 |
| [ADR-011](./011-locale-routing-and-fallbacks.md) | Locale 路由与回退 | Accepted | 2026-07-25 |
