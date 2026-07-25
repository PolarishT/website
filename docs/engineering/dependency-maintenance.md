# 依赖维护与安全响应

> **规范语言：中文。**
>
> [English companion](./dependency-maintenance.en.md)

本文落实 [Engineering Handbook](./handbook.md) 的依赖准入、安全更新和 CI 要求。

## 日常更新

- Dependabot 每周检查 pnpm 与 GitHub Actions。
- 普通 minor/patch 更新按生产与开发依赖分组，必须经过人工评审。
- major 更新单独处理，说明迁移、兼容性、回滚和完整验证结果。
- 不在一个依赖提交中混入页面功能、视觉改动或无关重构。

## 当前安全 Overrides

| Package | Override | 原因 | 移除条件 |
| --- | --- | --- | --- |
| `sharp` | `0.35.3` | Next.js 路径解析到 `0.34.5`，受 GHSA-f88m-g3jw-g9cj 影响 | Next.js 自身解析到 `>=0.35.0` 且完整质量链通过 |
| `postcss` | `8.5.22` | Next.js 固定 `8.4.31`，受 GHSA-6g55-p6wh-862q、GHSA-r28c-9q8g-f849 与 GHSA-qx2v-qp2m-jg93 影响 | Next.js 自身解析到 `>=8.5.18` 且完整质量链通过 |

Overrides 位于 `pnpm-workspace.yaml`。升级 Next.js 时必须先尝试删除对应 override，再运行 frozen install、lint、format check、typecheck、tests、build 和 audit；只有全部通过才提交删除。

## 漏洞响应

1. 运行 `pnpm audit --prod`，记录 package、severity、依赖路径和 advisory。
2. 优先升级直接依赖或上游框架；只有上游仍固定不安全版本时才使用最小 override。
3. High/Critical 生产依赖漏洞阻止发布。
4. 临时豁免必须记录影响、利用前提、缓解措施、负责人和不超过 30 天的到期日。
5. 到期豁免自动失效；不能用永久接受风险替代修复。

## 验证

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
pnpm audit --prod
```
