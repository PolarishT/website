# Polaris Personal Technology Platform

> **Normative language: Chinese.**
>
> [中文主规范](./README.md)

This repository hosts Polaris's personal technology platform across the Engineering, Research, and Products domains.

## Requirements

- Node.js `24.18.0`
- pnpm `11.17.0`

`.nvmrc` and `.node-version` pin Node.js; `package.json` pins pnpm.

## Local Development

```bash
corepack enable pnpm
pnpm install --frozen-lockfile
pnpm dev
```

Open <http://localhost:3000>.

## Quality Verification

```bash
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
pnpm audit --prod
```

`pnpm check` runs the same complete local quality chain in order. Before the first E2E run:

```bash
pnpm exec playwright install chromium
```

## Documentation

- [Project documentation index](./docs/README.en.md)
- [Architecture Blueprint](./docs/architecture/blueprint.en.md)
- [Engineering Handbook](./docs/engineering/handbook.en.md)
- [Implementation Roadmap](./docs/roadmap/implementation-roadmap.en.md)
- [Dependency maintenance process](./docs/engineering/dependency-maintenance.en.md)
