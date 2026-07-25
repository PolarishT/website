# Phase 3 内容平台设计

> **规范语言：中文。** 中英文发生歧义时，以本文件为准。
>
> [English companion](./2026-07-25-content-platform-design.en.md)

**状态：** Accepted

**日期：** 2026-07-25

## 1. 背景与已确认基线

Phase 2 已完成设计系统、应用外壳、响应式与可访问性基线。Phase 3 负责把 [ADR-005：内容模型](../../adr/005-content-model.md) 落实为一个可校验、可关联、可索引、可双语渲染的版本化内容平台，并为 Phase 4 的完整页面体验提供稳定公共接口。

本设计同时落实：

- [Implementation Roadmap](../../roadmap/implementation-roadmap.md) 的 Phase 3 范围。
- [ADR-004：信息架构](../../adr/004-information-architecture.md) 的 Engineering、Research、Products 三条并列主线。
- [ADR-007：Feature First 代码组织](../../adr/007-feature-first-code-organization.md)。
- [架构蓝图](../../architecture/blueprint.md) 的构建期校验、SEO、草稿隔离和低客户端 JavaScript 要求。
- [Engineering Handbook](../../engineering/handbook.md) 的依赖准入、测试、构建与安全规则。

当前技术基线为 Next.js 16、React 19、TypeScript strict、Node.js `24.18.0` 和 pnpm `11.17.0`。

## 2. 已确认产品规则

以下规则已经确认，不属于实施阶段的可选项：

1. 每个 Article、Research、Product 在任何状态下都必须同时拥有完整中文与英文内容。
2. 公开 URL 使用显式语言前缀：`/zh/...` 与 `/en/...`。
3. 两种语言共享同一个稳定 ASCII kebab-case slug。
4. 共享发布状态固定为 `draft | published | archived`；领域生命周期使用独立字段。
5. 禁止自关联，允许关系循环。
6. 公开内容引用草稿时构建失败；草稿可以引用任意已存在内容。
7. Phase 3 使用完整双语示例，同时为真实 RAG 与 Sales Agent 产品保留稳定 ID，但不虚构产品事实。

## 3. 目标

Phase 3 必须交付：

1. 基于版本控制文件的双语 MDX 内容源。
2. Zod 驱动的共享基础 schema 与三类领域扩展。
3. 构建期双语配对、ID、slug、日期、标签、关联和 MDX 策略校验。
4. 确定性的公开索引、排序、草稿过滤与关联解析。
5. 六个最小化双语内容详情路由，用于证明真实构建与渲染能力。
6. canonical、语言 alternate、Open Graph、sitemap 与 JSON-LD 输出。
7. 三类完整双语示例、无效 fixture 与 RAG/Sales Agent 保留 ID。
8. 中文主规范、英文伴随版的内容作者指南。
9. 覆盖成功与失败路径的 unit、integration、component、E2E 和 production build 验证。

## 4. 明确不包含

Phase 3 不得：

- 建立在线编辑器、CMS、数据库、搜索服务或远程内容源。
- 完成 Engineering、Research、Products 列表页、筛选器或完整视觉叙事。
- 集成 RAG 或 Sales Agent API，或编写未经确认的能力、客户、指标和演示地址。
- 引入完整客户端 i18n 状态库。
- 允许从网络获取或执行 MDX。
- 为内容渲染新增 Client Component。
- 引入完整第三方内容框架来取代项目拥有的 schema、索引和关系规则。

## 5. 技术方案与依赖边界

采用“目录化双语 MDX + 项目自有 Zod 内容层”：

- Next.js 官方 `@next/mdx` 集成负责 MDX 编译与 Server Component 渲染。
- Zod 4 负责结构校验和静态类型推导。
- 一个受审查的 frontmatter 解析器读取 YAML frontmatter；一个 remark frontmatter 插件确保 Next.js 编译时正确处理该区块。
- 项目代码拥有文件发现、双语配对、全局唯一性、关系图、排序、公开过滤、SEO 映射和错误格式。
- 不采用 Contentlayer 类完整内容框架，避免把核心内容生命周期绑定到额外生成器及其 Next.js 兼容周期。

新增依赖必须逐项通过 Engineering Handbook 的准入检查，并固定在 `pnpm-lock.yaml`。

## 6. 内容源布局

```text
content/
  tags.json
  reserved-ids.json
  articles/
    <slug>/
      meta.json
      zh.mdx
      en.mdx
  research/
    <slug>/
      meta.json
      zh.mdx
      en.mdx
  products/
    <slug>/
      meta.json
      zh.mdx
      en.mdx
```

职责如下：

- `meta.json` 保存稳定 ID、共享 slug、状态、日期、标签、关联以及领域结构化数据。
- `zh.mdx` 与 `en.mdx` 保存本地化 frontmatter 和长正文。
- 必须跨语言严格对齐的结构化领域项放在 `meta.json`，其中的人类可读文案使用 `{ "zh": "...", "en": "..." }`。
- `tags.json` 是受治理标签 ID 与双语显示名称的唯一注册表。
- `reserved-ids.json` 只保留未来真实内容的 ID 与 slug，不是内容实体，也不进入任何公开输出。

目录名必须等于 `meta.json` 的 `slug`。内容类型由一级目录决定，不在元数据中重复声明。

## 7. 共享 Schema

共享发布与语言类型为：

```ts
type PublicationStatus = "draft" | "published" | "archived";
type ContentLocale = "zh" | "en";
type ContentKind = "article" | "research" | "product";
```

每个 `meta.json` 必须包含：

| 字段 | 规则 |
| --- | --- |
| `schemaVersion` | 固定为 `1` |
| `id` | 全站唯一，格式为 `<kind>:<stable-name>` |
| `slug` | 两种语言共享；小写 ASCII kebab-case |
| `status` | `draft`、`published` 或 `archived` |
| `createdAt` | 严格 `YYYY-MM-DD` |
| `updatedAt` | 严格 `YYYY-MM-DD`，不得早于 `createdAt` |
| `tags` | 非重复标签 ID 数组；每项必须已注册 |
| `relatedIds` | 非重复稳定 ID 数组 |

每个 `zh.mdx` 与 `en.mdx` 必须包含：

```yaml
---
title: 非空本地化标题
description: 非空本地化摘要
seo:
  title: 非空搜索与分享标题
  description: 非空搜索与分享摘要
---
```

canonical、alternate 和公开 URL 由系统生成，作者不得手填。两个 MDX 正文都必须包含非空的可渲染内容。

## 8. 领域 Schema

### 8.1 Article

Article 扩展：

- `category`：受控工程分类。
- `readingMinutes`：正整数。
- `technologies`：去重、非空的技术名称数组。
- `technicalContext`：必填 `{ zh, en }` 文案。

Article 的发布状态只表达公开生命周期，不用作日记或研究阶段。

### 8.2 Research

Research 扩展：

- `stage: planned | active | paused | completed`。
- `timeline`：按日期组织的节点，每项有稳定局部 ID、日期及双语标题和摘要。
- `experiments`：每项有稳定局部 ID、状态、日期信息及双语标题、方法摘要和结果。
- 实验状态固定为 `planned | running | succeeded | failed | inconclusive`。
- `references`：每项有稳定局部 ID、HTTPS URL 及双语标题。
- `conclusions`：非空的中英文结论数组。

失败和不确定结果属于有效研究数据，不得被 schema 排除。

### 8.3 Product

Product 扩展：

- `stage: concept | alpha | beta | stable | maintenance | retired`。
- 可选 `demoUrl`，存在时必须是 HTTPS。
- `architecture`：必填 `{ zh, en }` 文案。
- `versions`：版本标识、发布日期和双语说明。
- `capabilities`：带稳定局部 ID 的双语能力列表。
- `limitations`：带稳定局部 ID 的双语限制列表。

版本标识只要求非空且在单个 Product 内唯一，不强制所有产品采用 SemVer。

## 9. 校验与公开规则

内容校验按以下顺序执行：

```text
发现目录与文件
→ 解析 meta、frontmatter 与 MDX
→ Zod 单文件校验
→ 双语完整性校验
→ 全局 ID、slug、标签与保留 ID 校验
→ 关系完整性校验
→ 公开过滤与确定性排序
```

规则如下：

- ID 在三类内容之间全局唯一。
- slug 在同一内容类型内唯一。
- `relatedIds` 必须指向存在实体，不得指向自身。
- 关系允许形成有向循环。
- `published` 与 `archived` 属于公开内容。
- 公开内容引用 `draft` 时校验失败，不得静默过滤。
- `draft` 可以引用任意已存在实体。
- `draft` 不进入静态参数、公开索引、sitemap、metadata 清单或 JSON-LD。
- 默认排序为 `updatedAt` 降序，再按 `id` 升序打破并列，保证构建结果稳定。

`pnpm content:check` 是唯一内容校验入口。`pnpm build` 必须在编译前调用同一入口，`pnpm check` 也必须包含它。

## 10. 代码边界与公共接口

共享能力位于 `lib/content/`，因为基础 schema、解析、关系、SEO 和错误格式同时拥有三个真实消费者。领域能力分别位于：

```text
features/engineering/
features/research/
features/products/
```

每个 feature 拥有领域 schema、查询、转换和测试，并只通过自己的 `index.ts` 暴露公共能力。跨 feature 关联通过共享内容 ID 与 `lib/content` 的只读解析结果完成，不允许导入其他 feature 的内部路径。

内容平台面向路由暴露：

```ts
getAllContent(locale)
getContentBySlug(kind, slug, locale)
getRelatedContent(id, locale)
getStaticContentParams()
getContentMetadata(kind, slug, locale)
getSitemapEntries()
```

具体实现可以按领域收窄返回类型，但函数语义、公开过滤和错误行为必须一致。路由不得读取文件、调用 Zod 或自行判断草稿。

加载和校验结果在单次构建中缓存。内容模块仅在服务端可用，不得进入客户端 bundle。

## 11. 路由与渲染

Phase 3 增加：

```text
/zh/engineering/<slug>
/en/engineering/<slug>
/zh/research/<slug>
/en/research/<slug>
/zh/products/<slug>
/en/products/<slug>
```

行为要求：

- `generateStaticParams()` 只返回公开内容的中英文组合。
- 保持动态参数回退开启；公开内容由 `generateStaticParams()` 预渲染，受支持
  locale 下的未知路径由 ADR-011 定义的构建期 URL 清单和显式 404 fallback
  处理。
- 未知 locale、未知 slug 和 draft URL 返回 404。
- 内容正文通过 `@next/mdx` 作为 Server Component 渲染。
- 中文内容区域使用 `lang="zh-CN"`，英文内容区域使用 `lang="en"`。
- 页面只提供语义正确、可访问的基础详情呈现；完整列表、筛选、语言切换和视觉叙事留给 Phase 4。
- 当前 `/` 首页不在本阶段迁移；Phase 4 再完成整站 locale-aware 应用壳。

## 12. Metadata、Sitemap 与结构化数据

站点 origin 由 `NEXT_PUBLIC_SITE_URL` 提供：

- 开发和测试缺省为 `http://localhost:3000`。
- Vercel production 环境缺失或不是 HTTPS 时构建失败。
- 普通本地 `pnpm build` 不需要私有环境变量。

每个公开语言版本输出：

- 独立 canonical。
- `zh-CN`、`en` 双向 alternate。
- 指向中文 URL 的 `x-default`。
- 本地化 title、description、Open Graph locale 与 URL。
- 与实体真实日期一致的 published/modified 信息。

`app/sitemap.ts` 只消费公开内容索引，为两种语言输出 URL、`lastModified` 与语言 alternates。

JSON-LD 映射为：

- Article → `TechArticle`
- Research → `ScholarlyArticle`
- Product → `SoftwareApplication`

结构化数据只能包含页面和 schema 中真实存在的信息。不得推断评分、价格、用户数、客户、产品可用性或其他未记录事实。归档内容仍可索引，但页面和结构化数据必须明确表达归档状态。

## 13. 错误模型与诊断

所有校验问题由 `ContentValidationError` 汇总，并按文件路径、字段和错误码确定性排序。每项包含：

```ts
type ContentIssue = {
  code: ContentIssueCode;
  file: string;
  path: string;
  message: string;
};
```

错误码至少覆盖：

- schema 与必填字段错误
- 缺少任一语言文件
- 空正文或无效 frontmatter
- 重复 ID 或 slug
- 未注册标签
- 无效日期顺序
- 不存在、自身或非公开关联
- MDX 编译或策略失败
- 保留 ID/slug 冲突
- production origin 无效

查询不到合法内容时返回 `null`，由路由调用 `notFound()`。内容仓库整体无效时必须失败，不得伪装为普通 404。

## 14. MDX 安全策略

MDX 仅接受仓库内、经过代码审查的内容。即使作者受信任，也应用最小能力原则：

- 禁止内容自行 `import` 或 `export`。
- 只允许平台提供的 MDX 组件。
- 禁止 `script`、`style`、`iframe`、事件处理属性与 `dangerouslySetInnerHTML`。
- 引用、参考资料与 `demoUrl` 必须使用 HTTPS。
- 构建内容期间不执行网络请求。
- 不从 CMS、API、用户输入或其他远程来源编译 MDX。

内容检查与正式构建必须消费同一策略，避免只在独立命令中阻止危险语法。

## 15. 示例、Fixture 与保留项

有效示例为：

- Article：构建可校验的内容关系图。
- Research：检索质量评估方法。
- Product：双语内容平台参考实现。

示例必须明确其示范性质，不得暗示未经确认的个人履历、生产指标或客户事实。

保留项固定为：

```text
product:enterprise-rag-assistant
product:sales-agent
```

它们只存在于 `reserved-ids.json`，不拥有 MDX，不通过内容查询暴露，也不进入路由、sitemap 或结构化数据。真实资料齐备后，必须在同一变更中从保留清单移除并建立完整双语 Product。

无效 fixture 至少覆盖：缺少语言文件、缺少 frontmatter、重复 ID、重复 slug、错误日期、未注册标签、不存在关联、自关联、公开内容关联草稿、非法 MDX、保留 ID 冲突和无效 production origin。

## 16. 内容作者工作流

作者只需：

```text
复制同类型有效示例
→ 修改 meta.json
→ 完成 zh.mdx 与 en.mdx
→ pnpm content:check
→ pnpm check
→ 提交三个内容文件
```

中文主作者指南与英文伴随版必须说明：

- 目录和命名规则。
- 共享与领域字段。
- 双语完整性。
- 状态与领域阶段的区别。
- 标签注册。
- 关联与草稿规则。
- MDX 允许和禁止能力。
- 常见错误码及修复方式。
- 本地验证命令。

不要求作者修改生成文件、路由注册表或应用代码。

## 17. 测试策略

### 17.1 Unit

- 基础 schema、三类领域扩展与受控枚举。
- 日期、slug、双语对象、HTTPS URL 和局部 ID 唯一性。
- metadata、URL 与 JSON-LD 纯转换函数。

### 17.2 内容仓库 Integration

- 文件发现、双语解析、全局校验和确定性排序。
- 所有无效 fixture 返回预期错误码、文件与字段。
- 草稿过滤、公开到草稿关联失败、循环关系允许。
- 保留 ID 不出现在公开查询中。

### 17.3 Component 与 SEO

- 三类内容的中英文正文都能渲染。
- `lang`、标题层级、相关内容链接和归档标识准确。
- canonical、hreflang、Open Graph、JSON-LD 与 sitemap 只包含真实公开数据。

### 17.4 E2E

- 六个有效示例详情 URL 可访问。
- draft、未知 locale 和未知 slug 返回 404。
- 详情页没有 serious 或 critical axe violation。
- 手机和桌面视口没有页面级水平溢出。

### 17.5 Production

- `pnpm build` 实际编译全部有效 MDX。
- `pnpm check` 覆盖 content、lint、format、typecheck、unit/component、E2E、build 与 production audit。
- 内容实现不新增 `"use client"` 边界。

## 18. 完成标准

Phase 3 只有同时满足以下条件才能标记为 `Complete`：

- Article、Research、Product 均有完整双语有效示例。
- 两种语言的六个详情路由能够静态构建和渲染。
- 共享与领域 schema、双语完整性、ID、slug、标签、日期和关系规则全部自动化。
- 每类规定失败都有确定错误码测试。
- draft 不进入任何公开输出。
- canonical、alternate、sitemap、Open Graph 和 JSON-LD 验证通过。
- MDX 策略阻止禁止语法，构建不读取远程内容。
- 作者仅依靠双语指南即可新增条目。
- 内容层保持服务端边界，不增加客户端 JavaScript。
- `pnpm check` 与 production dependency audit 全部通过。
- 中英文设计、作者指南和 Roadmap 语义一致，Roadmap 的 Phase 3 状态同步为 `Complete`。
- 所有变更提交在维护者指定的 `main`，工作区干净。

## 19. 参考资料

- [Next.js MDX Guide](https://nextjs.org/docs/app/guides/mdx)
- [Next.js `generateMetadata`](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)
- [Next.js `sitemap`](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap)
- [MDX Security](https://mdxjs.com/docs/getting-started/#security)
- [Zod](https://zod.dev/)
- [Schema.org `TechArticle`](https://schema.org/TechArticle)
- [Schema.org `ScholarlyArticle`](https://schema.org/ScholarlyArticle)
- [Schema.org `SoftwareApplication`](https://schema.org/SoftwareApplication)
