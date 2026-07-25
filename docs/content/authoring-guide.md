# 内容作者指南

> **规范语言：中文。** 本指南是内容创作规则的规范来源；英文版必须保持语义等价，发生歧义时以本文件为准。
>
> [English companion](./authoring-guide.en.md)

## 1. 规范范围与双语要求

本指南适用于仓库内的 Article、Research 和 Product。每个实体必须同时具有完整的 `meta.json`、`zh.mdx` 与 `en.mdx`；中文与英文正文可以自然表达，但结构化事实必须由同一个 `meta.json` 提供。canonical、language alternate、公开 URL、sitemap 与 JSON-LD 由平台生成，作者不得手填。

## 2. 目录与命名

目录结构固定为：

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

一级目录决定内容类型：`articles` 对应 `article` 与公开路由 `engineering`，`research` 对应 `research`，`products` 对应 `product`。`<slug>` 与 `meta.json` 中的 `slug` 必须完全相同，采用小写 ASCII kebab-case。稳定 `id` 采用 `<kind>:<stable-name>`，其中 `<kind>` 只能是 `article | research | product`。不要修改生成文件、路由注册表或应用代码。

## 3. 完整字段

### 3.1 共享字段

| 位置 | 字段 | 规则 |
| --- | --- | --- |
| `meta.json` | `schemaVersion` | 必填；固定为 `1` |
| `meta.json` | `id` | 必填；格式为 `<kind>:<stable-name>`，并在三类内容间全局唯一 |
| `meta.json` | `slug` | 必填；小写 ASCII kebab-case，必须等于目录名，并在同一内容类型内唯一 |
| `meta.json` | `status` | 必填；`draft | published | archived` |
| `meta.json` | `createdAt` | 必填；严格 `YYYY-MM-DD` |
| `meta.json` | `updatedAt` | 必填；严格 `YYYY-MM-DD`，不得早于 `createdAt` |
| `meta.json` | `tags` | 必填；非重复标签 ID 数组，每项必须已在 `tags.json` 注册；允许空数组 |
| `meta.json` | `relatedIds` | 必填；非重复稳定 ID 数组；允许空数组 |
| `zh.mdx` / `en.mdx` | `title` | frontmatter 必填；非空本地化标题 |
| `zh.mdx` / `en.mdx` | `description` | frontmatter 必填；非空本地化摘要 |
| `zh.mdx` / `en.mdx` | `seo.title` | frontmatter 必填；非空搜索与分享标题 |
| `zh.mdx` / `en.mdx` | `seo.description` | frontmatter 必填；非空搜索与分享摘要 |
| `zh.mdx` / `en.mdx` | 正文 | frontmatter 后必须有非空、可渲染的正文 |

需要双语结构化文案的字段使用严格的 `{ "zh": "...", "en": "..." }` 对象，不得缺少语言或增加键。

### 3.2 Article 字段

| 字段 | 规则 |
| --- | --- |
| `category` | 必填；`architecture | reliability | developer-tooling | ai-systems | frontend | platform` |
| `readingMinutes` | 必填；正整数 |
| `technologies` | 必填；至少一个非空技术名称，且不得重复 |
| `technicalContext` | 必填；`{ "zh": "...", "en": "..." }` |

### 3.3 Research 字段

| 字段 | 规则 |
| --- | --- |
| `stage` | 必填；`planned | active | paused | completed` |
| `timeline` | 必填；至少一项，`timeline[].id` 在本条目内唯一 |
| `timeline[].id` | 必填；小写 ASCII kebab-case 局部 ID |
| `timeline[].date` | 必填；严格 `YYYY-MM-DD` |
| `timeline[].title` | 必填；`{ "zh": "...", "en": "..." }` |
| `timeline[].summary` | 必填；`{ "zh": "...", "en": "..." }` |
| `experiments` | 必填；至少一项，`experiments[].id` 在本条目内唯一 |
| `experiments[].id` | 必填；小写 ASCII kebab-case 局部 ID |
| `experiments[].status` | 必填；`planned | running | succeeded | failed | inconclusive` |
| `experiments[].startedAt` | 必填；严格 `YYYY-MM-DD` |
| `experiments[].endedAt` | 可选；严格 `YYYY-MM-DD`，不得早于 `experiments[].startedAt` |
| `experiments[].title` | 必填；`{ "zh": "...", "en": "..." }` |
| `experiments[].method` | 必填；`{ "zh": "...", "en": "..." }` |
| `experiments[].result` | 必填；`{ "zh": "...", "en": "..." }` |
| `references` | 必填；至少一项，`references[].id` 在本条目内唯一 |
| `references[].id` | 必填；小写 ASCII kebab-case 局部 ID |
| `references[].url` | 必填；HTTPS URL |
| `references[].title` | 必填；`{ "zh": "...", "en": "..." }` |
| `conclusions.zh` | 必填；至少一条非空中文结论 |
| `conclusions.en` | 必填；至少一条非空英文结论 |

`failed` 与 `inconclusive` 是合法实验结果，必须如实记录，不应为通过校验而改写。

### 3.4 Product 字段

| 字段 | 规则 |
| --- | --- |
| `stage` | 必填；`concept | alpha | beta | stable | maintenance | retired` |
| `demoUrl` | 可选；存在时必须是 HTTPS URL |
| `architecture` | 必填；`{ "zh": "...", "en": "..." }` |
| `versions` | 必填；至少一项，`versions[].version` 在本条目内唯一 |
| `versions[].version` | 必填；非空版本标识，不强制 SemVer |
| `versions[].releasedAt` | 必填；严格 `YYYY-MM-DD` |
| `versions[].notes` | 必填；`{ "zh": "...", "en": "..." }` |
| `capabilities` | 必填；至少一项，`capabilities[].id` 在本条目内唯一 |
| `capabilities[].id` | 必填；小写 ASCII kebab-case 局部 ID |
| `capabilities[].title` | 必填；`{ "zh": "...", "en": "..." }` |
| `capabilities[].description` | 必填；`{ "zh": "...", "en": "..." }` |
| `limitations` | 必填；至少一项，`limitations[].id` 在本条目内唯一 |
| `limitations[].id` | 必填；小写 ASCII kebab-case 局部 ID |
| `limitations[].title` | 必填；`{ "zh": "...", "en": "..." }` |
| `limitations[].description` | 必填；`{ "zh": "...", "en": "..." }` |

## 4. 发布状态与领域阶段

`status` 是三类内容共享的公开生命周期：

- `draft`：不进入公开查询、静态参数、路由、sitemap 或 JSON-LD。
- `published`：公开并可索引。
- `archived`：仍然公开并可索引，但页面会明确显示归档状态。

Research 的 `stage` 描述研究进展，Product 的 `stage` 描述产品成熟度；它们不决定公开性，也不替代 `status`。例如，一个公开的进行中研究可以使用 `status: published` 与 `stage: active`；一个不公开的成熟产品记录可以使用 `status: draft` 与 `stage: stable`。Article 没有领域 `stage`。

## 5. 标签注册

`tags.json` 是标签 ID 与双语显示名的唯一注册表。使用现有标签时，把其 `id` 加入 `meta.json` 的 `tags`。新增标签时，在同一变更中向 `tags.json` 添加唯一的小写 ASCII kebab-case `id` 和完整的 `{ "zh": "...", "en": "..." }` `label`，再在内容中引用该 ID。不要直接把显示名称写入 `tags`，也不要为绕过 `CONTENT_TAG_UNKNOWN` 删除有意义的分类。

## 6. 关联、循环与草稿隔离

`relatedIds` 使用稳定 `id`，可以跨 Article、Research 与 Product 指向任意已存在实体。关联是有向的，不要求反向关系；多个实体形成的有向循环是允许的。单个实体不得关联自身，数组不得重复，也不得指向不存在的 ID。

`published` 或 `archived` 内容引用 `draft` 会触发 `CONTENT_RELATION_NOT_PUBLIC`，必须移除该关联或先让目标内容达到可公开状态。`draft` 可以引用任意已存在实体。平台不会静默删除无效关联。

## 7. MDX frontmatter 示例

下面是一个完整且可校验的 `en.mdx` 示例；`zh.mdx` 使用完全相同的字段结构并填写中文文案：

```mdx
---
title: Building a Validated Content Graph
description: A repository example used only to demonstrate stable IDs, locale pairing, and build-time relation validation.
seo:
  title: Building a Validated Content Graph
  description: Preserve version-controlled content relations with stable IDs and build-time validation.
---

## Content note

This is repository reference content. It does not describe an online service or a personal project result.
```

frontmatter 只能包含 `title`、`description` 和 `seo`（其中只有 `title`、`description`）；正文标题从二级开始，因为页面路由拥有唯一的一级标题。

## 8. Markdown、HTML 与 MDX 安全边界

正文可以使用普通 Markdown 的段落、二至六级标题、强调、加粗、链接、根相对图片、引用、列表、行内代码、代码块和分隔线。链接 URL 只能是 HTTPS、根相对路径或片段；Markdown 图片 URL 必须是根相对路径。

允许的内联 HTML/JSX 元素为：

```text
a blockquote br code details div em figcaption figure h2 h3 h4 hr img kbd li mark ol p pre section span strong sub summary sup table tbody td th thead tr ul
```

除以下允许列表外，元素不得带属性：

| 元素 | 允许属性 |
| --- | --- |
| `a` | `href`, `title` |
| `details` | `open` |
| `img` | `alt`, `decoding`, `height`, `loading`, `src`, `srcset`, `title`, `width` |
| `li` | `value` |
| `ol` | `reversed`, `start`, `type` |
| `td` | `colspan`, `headers`, `rowspan` |
| `th` | `abbr`, `colspan`, `headers`, `rowspan`, `scope` |

HTML/JSX 的 `img` `src` 与 `srcset` 也必须全部使用根相对路径。禁止所有自定义组件、`import`、`export`、MDX 表达式、表达式属性、一级标题、`script`、`style`、`iframe`、事件处理属性、`className`、`dangerouslySetInnerHTML` 与任何其他未列出的元素或属性。内容构建不得发起网络请求，也不得从 CMS、API、用户输入或其他远程来源获取或执行 MDX。

## 9. RAG 与 Sales Agent 保留规则

以下真实产品的稳定 ID 与 slug 仅在 `reserved-ids.json` 中保留：

```text
product:enterprise-rag-assistant
product:sales-agent
```

保留项不是内容实体，没有 MDX，也不会进入查询、路由、sitemap 或 JSON-LD。不得用这些 ID 或 slug 创建占位 Product，也不得虚构能力、客户、指标、演示 URL 或集成行为。真实资料齐备后，必须在同一个变更中删除对应保留项，并新增完整、可校验的双语 Product；外部 API 集成仍不属于内容创作。

## 10. 作者工作流与本地验证

1. 从同一类型复制一个有效示例目录。
2. 将目录名改为新的 `slug`，并更新 `meta.json` 的 `id`、`slug`、状态、日期、标签、关联及全部领域字段。
3. 完成 `zh.mdx` 与 `en.mdx` 的 frontmatter 和非空正文，核对两种语言表达同一组事实。
4. 如需新标签，先按第 5 节更新 `tags.json`。
5. 如需认领第 9 节保留的 Product ID 或 slug，必须在同一变更中从 `content/reserved-ids.json` 删除对应保留项。
6. 运行 `pnpm content:check`；预期输出内容条目数与公开条目数，且没有校验问题。
7. 运行 `pnpm check`；它会再次执行内容校验，并完成 lint、格式、类型、测试、E2E、构建与生产依赖审计。
8. 提交新的 `meta.json`、`zh.mdx`、`en.mdx`，以及确有需要时同步修改的 `tags.json`；认领保留 Product 时还必须提交 `content/reserved-ids.json`。不要提交生成文件。

## 11. 错误码与具体修正

| 错误码 | 具体修正 |
| --- | --- |
| `CONTENT_SCHEMA_INVALID` | 打开问题中的文件与字段路径；修复 JSON/YAML 语法，补齐第 3 节字段，删除额外键，并让值满足对应类型、格式、唯一性和枚举。 |
| `CONTENT_LOCALE_MISSING` | 在同一内容目录补上缺失的 `zh.mdx` 或 `en.mdx`，并填写完整 frontmatter 与非空正文。 |
| `CONTENT_FRONTMATTER_INVALID` | 把 frontmatter 改为第 7 节的严格结构：仅保留 `title`、`description`、`seo.title`、`seo.description`，并让四个值都非空。 |
| `CONTENT_BODY_EMPTY` | 在结束 frontmatter 的 `---` 后添加非空、可渲染正文，并从二级标题开始。 |
| `CONTENT_ID_DUPLICATE` | 为冲突实体选择新的全站唯一 `id`，并同步更新所有指向旧值的 `relatedIds`。 |
| `CONTENT_SLUG_DUPLICATE` | 为同一内容类型中的冲突实体选择新的唯一 `slug`，并把目录名与 `meta.json` 的 `slug` 同步改为该值。 |
| `CONTENT_TAG_UNKNOWN` | 把 `tags` 中的值改为已有标签 ID，或先在 `tags.json` 注册唯一 ID 与完整双语 `label`。 |
| `CONTENT_DATE_ORDER_INVALID` | 把 `updatedAt` 改为不早于 `createdAt` 的有效 `YYYY-MM-DD` 日期。 |
| `CONTENT_RELATION_MISSING` | 修正拼错的 `relatedIds` 值，使其指向现有稳定 ID；若目标不应存在，则删除该关联。 |
| `CONTENT_RELATION_SELF` | 从 `relatedIds` 删除与当前实体自身 `id` 相同的值。 |
| `CONTENT_RELATION_NOT_PUBLIC` | 从公开实体删除对 `draft` 的关联，或在目标内容实际达到公开条件后把目标 `status` 改为 `published` 或 `archived`。 |
| `CONTENT_MDX_INVALID` | 修复报告文件中的 MDX/Markdown 语法错误，例如未闭合标签或损坏的 frontmatter 分隔符，然后重新编译检查。 |
| `CONTENT_MDX_POLICY` | 删除报告指出的禁止节点、元素、属性、表达式或 URL，并只使用第 8 节的允许子集。 |
| `CONTENT_RESERVED_CONFLICT` | 为普通内容选择未保留的 `id` 与 `slug`；只有真实保留产品资料完整时，才按第 9 节在同一变更中删除保留并新增完整双语 Product。 |
| `SITE_URL_INVALID` | 把 `NEXT_PUBLIC_SITE_URL` 设为不含凭据、路径、查询或片段的完整 HTTP(S) origin；`VERCEL_ENV=production` 时必须使用 HTTPS。 |

修正后必须重新运行 `pnpm content:check` 与 `pnpm check`。不要通过放宽 schema、删除有意义的数据或绕过校验来消除错误。
