# Polaris 个人技术平台

> **规范语言：中文。**
>
> [English companion](./README.en.md)

本仓库承载 Polaris 的个人技术平台，围绕 Engineering、Research 与 Products 三条主线组织。

## 环境要求

- Node.js `24.18.0`
- pnpm `11.17.0`

`.nvmrc` 与 `.node-version` 固定 Node 版本，`package.json` 固定 pnpm 版本。

## 本地启动

```bash
corepack enable pnpm
pnpm install --frozen-lockfile
pnpm dev
```

打开 <http://localhost:3000>。

## 质量验证

```bash
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
pnpm audit --prod
```

`pnpm check` 按相同顺序执行完整本地质量链。首次运行 E2E 前执行：

```bash
pnpm exec playwright install chromium
```

## 文档

- [项目文档索引](./docs/README.md)
- [架构蓝图](./docs/architecture/blueprint.md)
- [工程手册](./docs/engineering/handbook.md)
- [实施路线图](./docs/roadmap/implementation-roadmap.md)
- [依赖维护流程](./docs/engineering/dependency-maintenance.md)
