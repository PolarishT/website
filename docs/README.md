# 项目文档

> **规范语言：中文。**
>
> [English companion](./README.en.md)

## 文档治理

中文文档是本项目的规范来源。英文文件是完整且语义等价的伴随版本；发生歧义时以中文为准。每次规范变更必须在同一个提交中更新两种语言。

Blueprint 与 ADR 解释“为什么”，Engineering Handbook 规定“必须如何工作”，Roadmap 规定“先做什么”。同一规则只保留一个权威来源，其他文档通过相对链接引用。

## 文档导航

- [架构蓝图](./architecture/blueprint.md)
- [架构决策记录](./adr/README.md)
- [工程手册](./engineering/handbook.md)
- [依赖维护流程](./engineering/dependency-maintenance.md)
- [内容作者指南](./content/authoring-guide.md)
- [实施路线图](./roadmap/implementation-roadmap.md)

## 当前状态

- Phase 0 — Architecture Baseline：已完成
- Phase 1 — Repository Foundation：已完成
- Phase 2 — Design System and Application Shell：已完成
- Phase 3 — Content Platform：已完成
- Phase 4 — Platform Experiences：尚未开始

## 读者路径

- 新贡献者：Blueprint → Handbook → Roadmap
- 架构评审者：Blueprint → ADR 索引 → 相关 ADR
- 实施者：Roadmap → Handbook → 相关 ADR
