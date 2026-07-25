# Phase 1 仓库基础设施设计

> **规范语言：中文。**
>
> [English companion](./2026-07-24-repository-foundation-design.en.md)

**状态：** Accepted

**日期：** 2026-07-24

## 1. 背景与已确认基线

Phase 0 已建立双语 Blueprint、ADR、Engineering Handbook 和 Roadmap。Phase 1 负责把其中的工程规则落实为可重复运行的仓库门禁，不开始设计系统、内容模型或正式页面。

设计时确认的仓库状态：

- 仓库是托管在 GitHub 的单体 Next.js 16 应用，使用 TypeScript、React 19、Tailwind CSS 4 和 pnpm。
- 本地基线为 Node.js `22.22.0`、pnpm `11.17.0`；维护者已批准迁移到 Node.js `24.18.0` LTS。
- 仓库只有 `lint` 和 `build` 质量命令，没有 format、typecheck、test、E2E 或 CI。
- 2026-07-25 的生产依赖审计报告 3 个 High 和 1 个 Moderate：Sharp `<0.35.0` 与 PostCSS `<=8.5.17`。
- Next.js `16.2.11` 仍固定 PostCSS `8.4.31`，并解析 Sharp `0.34.5`，因此仅升级 Next.js 不能解除当前告警。
- `app/layout.tsx` 将 Analytics 放在 `<body>` 外，仍使用 starter metadata 和 `lang="en"`。
- `pnpm-workspace.yaml` 同时允许并忽略相同 native build 依赖，需要统一为显式允许列表。

## 2. 目标

Phase 1 必须交付：

1. 确定且可验证的 Node.js 与 pnpm 运行时。
2. 独立的 lint、format、typecheck、unit/component test、E2E、build 和 audit 命令。
3. 最小但真实运行的 Vitest、React Testing Library、Playwright 与 axe 基线。
4. 与本地命令同构的 GitHub Actions Pull Request 门禁。
5. 当前 High/Moderate 依赖告警的修复及可移除的 override 记录。
6. 正确的 Analytics 挂载、HTML 语言和默认 metadata。
7. 可从干净 checkout 复现的中英双语环境与依赖维护说明。

## 3. 明确不包含

Phase 1 不得：

- 建立完整设计系统或替换 starter 首页。
- 实现 Engineering、Research 或 Products 的正式内容与路由。
- 引入 Monorepo、跨操作系统 CI 或多浏览器矩阵。
- 为覆盖率数字编写无行为价值的测试。
- 用 Biome 替换现有 Next.js ESLint 规则栈。
- 推送分支、创建 Pull Request 或修改远端设置。

## 4. 运行时与包管理

运行时采用以下唯一基线：

- Node.js：`24.18.0`。
- `engines.node`：`>=24.18.0 <25`。
- pnpm：`11.17.0`。
- `engines.pnpm`：`>=11.17.0 <12`。
- `packageManager`：`pnpm@11.17.0`。

`.nvmrc` 与 `.node-version` 均记录 `24.18.0`。本地开发通过 Corepack 或兼容版本管理器激活 pnpm；CI 显式安装同一 pnpm 版本。`pnpm-lock.yaml` 必须由 pnpm `11.17.0` 更新并提交，CI 只允许 `pnpm install --frozen-lockfile`。

`pnpm-workspace.yaml` 是 pnpm 11 的唯一项目设置来源。native build 只允许 `sharp` 与 `unrs-resolver`；删除对两者重复的 ignored 配置。

## 5. 依赖安全

在 `pnpm-workspace.yaml` 中使用精确 override：

- `sharp: 0.35.3`
- `postcss: 8.5.22`

这两个 override 修复当前审计路径，但不改变应用拥有的公共接口。每个 override 必须在依赖维护文档中记录：

- 触发它的 advisory 与影响级别。
- 当前上游依赖路径。
- 验证命令。
- 移除条件：Next.js 自身解析到安全版本并通过完整质量链。

`@types/node` 对齐到 Node 24。React 等没有关联当前安全问题的普通 patch 更新不混入手工安全提交，由 Dependabot 后续小批量提出。

`pnpm audit --prod` 是硬门禁。不得使用 `continue-on-error`，不得用永久风险接受替代修复。确有上游阻塞时，临时豁免必须遵守 Handbook：写明影响、利用前提、缓解、负责人和不超过 30 天的到期日。

## 6. 质量命令与格式化

保留 ESLint 负责代码质量与 Next.js 规则，新增 Prettier 作为唯一格式化工具。两者不得承担彼此职责。

`package.json` 提供：

- `lint`：运行 ESLint。
- `format`：写入 Prettier 格式。
- `format:check`：只检查格式。
- `typecheck`：运行 TypeScript，不生成文件。
- `test`：一次性运行 Vitest。
- `test:watch`：交互运行 Vitest。
- `test:e2e`：运行 Playwright。
- `build`：生产构建。
- `audit`：审计生产依赖。
- `check`：按本地可复现顺序组合必需质量命令。

Prettier 忽略 `.next`、Playwright 报告、测试结果和其他生成目录。`docs/` 下的规范文档继续由双语配对、相对链接、占位符与 `git diff --check` 验证，避免格式化工具大规模改写既有规范。格式化配置只决定应用、测试与配置文件的稳定输出，不引入额外 class 排序插件。

## 7. 测试设计

### 7.1 Vitest 与 React Testing Library

Vitest 使用 jsdom、React Testing Library 和 jest-dom。`@/*` alias 与 `tsconfig.json` 保持一致。Vitest 只拾取 unit/component 测试并显式排除 E2E 目录。

测试职责：

- `tests/unit/layout.test.tsx`
  - 验证 `lang="zh-CN"`。
  - 验证 metadata 标题和描述。
  - mock `next/font/google` 与 Analytics，并验证 Analytics 出现在页面内容之后。
- `tests/component/home.test.tsx`
  - 验证首页主标题的可访问角色与名称。
  - 验证 starter 页面关键外链的名称与目标。

测试观察公开行为，不断言 Tailwind class、内部函数或无关 DOM 细节。

### 7.2 Playwright 与 axe

Playwright 只运行 Chromium，测试目录与 Vitest 分离。Phase 1 使用 Next.js 开发服务器执行 smoke test，使 CI 能遵守 Handbook 规定的 `tests → build` 顺序且避免重复生产构建。

`tests/e2e/home.spec.ts` 必须：

- 打开 `/` 并验证成功渲染。
- 验证核心标题可见。
- 使用 `@axe-core/playwright` 扫描页面。
- 在存在 `serious` 或 `critical` violation 时失败。

Playwright 在失败时保留 trace、截图和 HTML report。Phase 1 不增加 Firefox、WebKit、移动设备或视觉快照矩阵。

## 8. CI 与依赖更新

`.github/workflows/ci.yml` 在 Pull Request 和 `main` push 上运行一个 Ubuntu job：

1. Checkout。
2. 安装 Node.js `24.18.0` 与 pnpm `11.17.0`。
3. `pnpm install --frozen-lockfile`。
4. 安装 Playwright Chromium 及系统依赖。
5. `pnpm lint`。
6. `pnpm format:check`。
7. `pnpm typecheck`。
8. `pnpm test`。
9. `pnpm test:e2e`。
10. `pnpm build`。
11. `pnpm audit --prod`。

Workflow 使用只读 contents 权限、有限超时和并发取消。同一分支有新提交时取消旧任务。Playwright 失败产物仅在失败时上传。

`.github/dependabot.yml` 每周为 pnpm 和 GitHub Actions 提交小批量更新。Dependabot 不替代人工审查；每次依赖更新仍必须通过同一质量链。

## 9. 应用基础修正

`app/layout.tsx` 进行以下最小修正：

- `<html lang="zh-CN">`。
- `<Analytics />` 移入 `<body>` 并位于 `children` 之后。
- metadata 标题改为 `Polaris｜工程、研究与产品`。
- metadata 描述改为 `Polaris 的个人技术平台，记录工程实践、研究探索与产品构建。`。
- 文件由 Prettier 统一格式化。

不得在本阶段重写 `app/page.tsx` 的信息架构或视觉内容。若现有 starter 页面无法通过 serious/critical axe 门禁，只允许进行最小语义或可访问性修正。

## 10. 文档、诊断与错误处理

根 `README.md` 是中文入口，`README.en.md` 是完整英文伴随版本。两者说明：

- 运行时要求。
- Corepack/pnpm 安装方式。
- 本地启动和完整验证命令。
- 文档入口。

新增：

- `docs/engineering/dependency-maintenance.md`
- `docs/engineering/dependency-maintenance.en.md`

CI 中安装、lint、format、typecheck、test、E2E、build 或 audit 任一步骤失败都必须终止 job。不得隐藏 exit code。Playwright 通过报告与 trace 提供诊断；依赖审计通过命令输出和维护文档提供诊断。网络造成的 registry 瞬时错误可以重新运行 job，但不能转换为成功状态。

## 11. 实施分段与回滚

实施保持四个单一目的提交：

1. 固定运行时并修复依赖安全基线。
2. 建立格式化、Vitest、RTL、Playwright 和 axe 工具链及最小测试配置。
3. 先写失败的 layout 回归测试，再修正 layout、Analytics 与 metadata，并加入首页 smoke tests。
4. 建立 CI、Dependabot、双语维护文档与 Phase 1 收口状态。

每个提交都必须在进入下一提交前通过与其范围相称的验证。安全 override、应用修正、测试工具和 CI 可以分别回退，不得把无关页面设计混入回滚单元。

## 12. 验收标准

Phase 1 只有同时满足以下条件才能标记为 `Complete`：

- Node.js `24.18.0` 与 pnpm `11.17.0` 的干净 frozen install 成功。
- lint、format check、typecheck、unit/component tests、Chromium E2E、build 全部状态为 0。
- axe 没有未解释的 serious/critical violation。
- `pnpm audit --prod` 没有 High/Critical 漏洞，当前 Moderate PostCSS 告警也已解除。
- CI 使用与本地相同的命令和版本。
- 中英文文档配对、相互链接且语义等价。
- Roadmap 的中英文 Phase 1 状态同步改为 `Complete`。
- Git 工作区干净，所有变更已提交在维护者指定的 `main` 分支。
