# ADR-007：Feature First 代码组织

> **规范语言：中文。**
>
> [English companion](./007-feature-first-code-organization.en.md)

**状态：** Accepted

**日期：** 2026-07-24

**决策所有者：** Repository maintainers

## 背景

按 `components`、`hooks`、`utils` 等技术类型建立全局目录，会让一个领域变更横跨多个位置，并鼓励无边界共享。平台的稳定业务边界已经是 Engineering、Research、Products，因此代码结构应当反映领域而不是框架构件。

## 决策

应用代码按 feature 组织。每个 feature 拥有自己的组件、模型、查询、转换和测试，并通过单一公开入口暴露允许复用的接口。

规则如下：

- 其他 feature 不得导入目标 feature 的内部路径。
- 路由层负责组合 feature，不承载领域规则。
- 只有出现两个以上真实消费者和稳定接口时，代码才能进入共享层。
- 通用 UI 原语与领域组件分离，但不得为单一调用方提前抽象。

## 决策驱动因素

- 代码结构应匹配平台领域模型。
- 领域变更需要可局部理解和测试。
- 公开入口能控制依赖方向。
- 延迟共享抽象符合 ADR-003 的仓库演进策略。

## 备选方案

1. **全局技术分层：** 熟悉但边界模糊，容易产生巨型共享目录。
2. **每个路由自包含：** 简单但跨路由领域逻辑重复。
3. **立即建立 packages：** 看似模块化，但当前没有独立消费者。
4. **Feature First + 公开入口（接受）：** 领域内聚并延迟共享。

## 后果

### 正面后果

- 领域能力可独立理解、测试和演进。
- 跨 feature 依赖可审查。
- 未来迁移 package 时已有真实边界。

### 负面后果与代价

- 相似代码可能在确认复用前短期重复。
- 公开入口需要持续维护。
- 贡献者必须判断 UI 原语与领域组件的区别。

## 验证方式

- 跨 feature import 只指向公开入口。
- 路由文件不包含可复用领域规则。
- 共享抽取说明至少两个真实消费者。
- feature 测试可以不读取其他 feature 内部实现。

## 重新审视触发条件

- 依赖图显示大量合法双向领域关系。
- feature 边界与内容模型长期不匹配。
- ADR-003 的 Monorepo 触发条件成立，需要将稳定 feature 抽为 package。

## 相关决策

- [ADR-003：仓库演进策略](./003-repository-evolution-strategy.md)
- [ADR-005：内容模型](./005-content-model.md)
- [Engineering Handbook](../engineering/handbook.md)
