# ADR-005：内容模型

> **规范语言：中文。**
>
> [English companion](./005-content-model.en.md)

**状态：** Accepted

**日期：** 2026-07-24

**决策所有者：** Repository maintainers

## 背景

Engineering 文章、长期研究和软件产品具有不同生命周期，但共享标题、状态、时间、标签、关联和 SEO 等基础信息。一个无类型的通用模型会丢失领域语义；三套完全独立的内容管线又会造成重复。

## 决策

一级内容实体固定为 `Article`、`Research`、`Product`，共享以下基础字段：

```text
id
title
description
status
createdAt
updatedAt
tags
relatedIds
seo
```

- `Article` 扩展 `category`、`readingTime` 和技术上下文。
- `Research` 扩展 `timeline`、`experiments`、`references` 和阶段性结论。
- `Product` 扩展 `demoUrl`、`architecture`、`versions`、能力和限制。

关联必须使用稳定 ID，不得使用可变标题。内容初期进入同一版本控制管线，并在构建时通过 schema 校验。具体 MDX 和 schema 工具在 Phase 3 实施时选择。

## 决策驱动因素

- 三类内容具有真实不同的生命周期和读者预期。
- 共享字段需要一致的 SEO、索引和关联行为。
- 构建期校验能阻止无效内容进入生产。
- 稳定 ID 支持标题修改和双向关联。

## 备选方案

1. **一个无类型模型：** 初期简单，但字段含义会逐渐模糊。
2. **三套独立管线：** 领域纯粹，但重复解析、SEO 和索引逻辑。
3. **立即采用 CMS：** 提供编辑界面，但当前增加外部依赖和数据迁移成本。
4. **共享基础 schema + 领域扩展（接受）：** 在一致性和领域语义之间平衡。

## 后果

### 正面后果

- 内容管线、SEO 和关系解析可以复用。
- 每种实体保持清晰领域字段。
- 错误内容在构建期可见。

### 负面后果与代价

- schema 演进需要迁移已有内容。
- `relatedIds` 需要完整性检查和循环关系策略。
- 内容作者必须遵守受控状态和字段格式。

## 验证方式

- 所有内容在构建时通过 schema。
- ID 唯一且不随标题改变。
- `relatedIds` 指向存在且允许公开的实体。
- 草稿不进入 sitemap、公开列表和搜索索引。

## 重新审视触发条件

- 新内容无法由三类实体合理表达。
- 版本控制编辑流程成为可测量瓶颈。
- 内容规模或协作人数证明需要 CMS。

## 相关决策

- [ADR-004：信息架构](./004-information-architecture.md)
- [ADR-007：Feature First 代码组织](./007-feature-first-code-organization.md)
- [Engineering Handbook](../engineering/handbook.md)
