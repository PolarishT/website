# ADR-002：运行时与包管理

> **规范语言：中文。**
>
> [English companion](./002-runtime-and-package-management.en.md)

**状态：** Accepted

**日期：** 2026-07-24

**决策所有者：** Repository maintainers

## 背景

平台需要可重复安装、稳定 CI、清晰的本地环境和未来可选的 workspace 能力。包管理器选择必须服务长期维护，而不是只比较单次安装速度。

## 决策

仓库使用 Next.js 支持范围内的 Node.js LTS 和 pnpm。`pnpm-lock.yaml` 必须提交到 Git，CI 必须使用 frozen lockfile。

仓库级 Node 与 pnpm 精确版本在 Phase 1 固定。在固定完成前，贡献者必须使用当前 Next.js 支持的 Node.js LTS 和与 lockfile 格式兼容的 pnpm 稳定版本。

## 决策驱动因素

- pnpm 提供确定性安装和高效磁盘使用。
- pnpm 对未来 workspace 演进具有成熟支持，但不要求现在采用 Monorepo。
- 单一 lockfile 降低本地、CI 和 Vercel 的依赖差异。
- Node.js LTS 提供安全更新和广泛生态兼容性。

## 备选方案

1. **npm：** 官方普及度高，但不作为仓库标准，避免多 lockfile 和命令差异。
2. **Yarn：** 能满足需求，但当前项目没有采用它的特定能力。
3. **Bun：** 安装和运行速度有吸引力，但快速演进与兼容性风险不适合作为长期基座。

## 后果

### 正面后果

- 本地、CI 和部署安装路径一致。
- 未来需要 workspace 时不必更换包管理器。
- 依赖树和安全审计具有稳定输入。

### 负面后果与代价

- 贡献者需要启用 Corepack 或安装兼容 pnpm。
- Node 与 pnpm 版本策略需要持续维护。
- 其他包管理器生成的 lockfile 不被接受。

## 验证方式

- `pnpm install --frozen-lockfile` 成功。
- 仓库只提交 `pnpm-lock.yaml`，不存在 npm、Yarn 或 Bun lockfile。
- CI 和 Vercel 使用与仓库约束兼容的 Node 与 pnpm。
- 依赖变更同时更新 manifest 和 lockfile。

## 重新审视触发条件

- pnpm 的维护状态或关键平台兼容性显著下降。
- Next.js 或部署平台改变运行时与包管理器支持策略。
- 新的包管理方案在确定性、安全性和维护成本上提供可验证优势。

## 相关决策

- [ADR-001：项目基础](./001-project-foundation.md)
- [ADR-003：仓库演进策略](./003-repository-evolution-strategy.md)
- [Engineering Handbook](../engineering/handbook.md)
