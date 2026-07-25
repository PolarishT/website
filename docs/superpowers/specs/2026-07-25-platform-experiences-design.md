# Phase 4 平台体验设计

> **规范语言：中文。** 中英文发生歧义时，以本文件为准。
>
> [English companion](./2026-07-25-platform-experiences-design.en.md)

**状态：** Accepted

**日期：** 2026-07-25

## 1. 背景与已确认基线

Phase 3 已完成基于版本控制文件的双语内容平台、构建期校验、公开内容索引、详情路由和 SEO 基础。Phase 4 在此基础上完成 Landing、Home、Engineering、Research、Products 及详情体验，使站点从内容能力证明演进为可导航、可理解、可分享的平台。

本设计同时落实：

- [Implementation Roadmap](../../roadmap/implementation-roadmap.md) 的 Phase 4 范围。
- [ADR-004：信息架构](../../adr/004-information-architecture.md) 的 Landing、Home 与三条并列主线。
- [ADR-005：内容模型](../../adr/005-content-model.md) 的双语、发布状态和领域数据约束。
- [ADR-007：Feature First 代码组织](../../adr/007-feature-first-code-organization.md)。
- [ADR-008：Design Token First](../../adr/008-design-token-first.md) 与 [ADR-010：布局系统](../../adr/010-layout-system.md)。
- [架构蓝图](../../architecture/blueprint.md) 的服务端优先、静态生成、SEO、Analytics 和低客户端 JavaScript 要求。
- [Engineering Handbook](../../engineering/handbook.md) 的测试、可访问性、性能和交付规则。

当前公开内容只有三条真实内容，每条主线一条；另有一条完整草稿。Phase 4 必须优雅处理这种稀疏状态，不得复制内容、虚构数量或引入占位项目。

## 2. 已确认产品与视觉规则

以下规则已经确认，不属于实施阶段的可选项：

1. `/` 是独立的双语 Landing；`/zh` 与 `/en` 是完整 Home。
2. Landing 中文主叙事、英文辅助，显式提供“进入中文站 / Enter English Site”，不得自动跳转。
3. 全站内容与导航使用显式 locale 前缀。
4. 语言切换优先保持当前路径和 slug；目标语言页面不可用时回退目标 locale Home。
5. 只展示当前真实内容，不以占位内容填满列表、时间线或精选区域。
6. Product 静态内容始终完整；只有存在通过校验的真实 `demoUrl` 时才显示可操作 Demo CTA。
7. 列表筛选使用可分享查询参数，由服务端渲染，不维护额外客户端筛选状态。
8. 视觉方向采用 **Warm Light First**：暖色明亮底层、清晰结构、克制装饰、胶囊式动作。
9. 品牌表达为约 70% 专业、30% 活跃；中文是主界面语言，英文是完整可用的伴随界面。
10. 页面架构采用“路由优先 + 共享体验组件”：共享稳定能力，同时保留三条主线的叙事差异。

## 3. 目标

Phase 4 必须交付：

1. 独立 Landing 与完整双语 Home。
2. locale-aware 应用外壳、导航和语言切换。
3. Engineering 列表与完整 Article 详情体验。
4. Research 列表、稀疏友好的时间线与完整 Research 详情体验。
5. Products 列表、完整 Product 详情与受控 Demo 状态。
6. 可分享的服务端筛选、标签、相关内容、空状态、无结果状态、错误状态和 404。
7. canonical、`hreflang`、Open Graph、结构化数据与 sitemap 的完整页面覆盖。
8. 必要且克制的 Analytics 事件。
9. 手机与桌面响应式、键盘路径、axe、reduced motion、横向溢出和 Core Web Vitals 验收。
10. 覆盖关键路径与失败边界的 unit、integration、component、E2E 和 production build 验证。

## 4. 明确不包含

Phase 4 不得：

- 实现产品后端、RAG/Sales Agent adapter 或外部 API 集成。
- 默认嵌入完整外部产品。
- 引入账户、身份、权限或用户画像系统。
- 引入 CMS、数据库、远程内容源或内容编辑器。
- 增加站内全文搜索。
- 自动探测浏览器语言并强制跳转。
- 虚构项目、研究、客户、指标、版本、Demo URL 或产品能力。
- 建立完整客户端 i18n 状态库。
- 为装饰效果引入大型动画、图标或 UI 依赖。
- 对第三方 Demo 的持续可用性作出承诺或实施健康监控。

## 5. 信息架构与路由

公开路由为：

```text
/
├── /zh
│   ├── /engineering
│   │   └── /[slug]
│   ├── /research
│   │   └── /[slug]
│   └── /products
│       └── /[slug]
└── /en
    ├── /engineering
    │   └── /[slug]
    ├── /research
    │   └── /[slug]
    └── /products
        └── /[slug]
```

行为要求：

- `/` 只承担品牌定位与语言入口，不复制完整 Home。
- `/zh` 与 `/en` 分别提供完整本地化 Home。
- 三条主线拥有各自列表页和详情页。
- 站内主要导航不得继续依赖首页 hash。
- 未知 locale、未知 slug 和 draft URL 返回正式 404。
- 404、错误和空状态保留当前语言，并提供返回对应 Home 或列表的路径。
- 从 Landing 到任意重要详情最多经过三次交互：`Landing → Home → Track/List → Detail`。

## 6. Landing 与 Home 体验

### 6.1 Landing

Landing 是平台门厅，不是内容目录：

- 使用 Warm Light First 视觉语言：暖白背景、克制暖色强调、清晰网格和胶囊式入口。
- 中文承担主标题与品牌叙事，英文作为辅助说明。
- 首屏提供两个语义明确的入口：`进入中文站` 与 `Enter English Site`。
- 不读取或保存语言偏好，不执行隐式重定向。
- 可以使用轻量、非关键装饰动效；核心信息和操作不得依赖动画。
- `prefers-reduced-motion: reduce` 下移除位移和非必要过渡。

### 6.2 Locale Home

`/zh` 与 `/en` 按以下层级组织：

1. **Identity**：一句清晰的身份和使命表达。
2. **Current Work**：只展示当前真实工作。
3. **Selected Tracks**：Engineering、Research、Products 三条同等主线。
4. **Selected Content**：从公开内容中确定性选取代表内容。
5. **Explore**：进入完整列表和理解内容模型的次级入口。

稀疏内容规则：

- 布局不得假设固定卡片数量。
- 只有一条内容时将其作为重点叙事，不复制或生成占位卡片。
- 没有公开内容时展示领域说明、当前边界和有效返回路径。
- Landing 与 Home 共用 token、排版和动作语言；Landing 更像门厅，Home 更像内容工作台。

## 7. 三条内容主线

### 7.1 Engineering

Engineering 列表突出问题、技术背景、更新日期、分类、技术与标签。Article 详情以“背景 → 方案 → 权衡 → 结果”为主要阅读路径，同时保留作者 MDX 正文的语义顺序。

相关内容优先按共享标签数量匹配，再按同领域、`updatedAt` 降序和稳定 ID 排序。当前内容不足时宁可减少相关项，不得重复当前内容或展示草稿。

### 7.2 Research

Research 列表同时表达阅读列表与时间线语义。时间线只由真实 timeline 数据生成；内容稀疏时不渲染无意义的长轴或空节点。

Research 详情突出研究问题、阶段、方法、实验、证据、时间线和结论。缺失的时间信息不得推断；失败和不确定实验保持可见且使用准确语义。

### 7.3 Products

Products 列表突出产品阶段、能力摘要、限制和 Demo 状态。Product 详情完整呈现定位、架构、版本、能力、限制和相关内容。

Demo 规则：

- 只有 schema 已接受的 HTTPS `demoUrl` 才显示可操作 CTA。
- 没有 `demoUrl` 时显示明确的“暂不提供在线演示 / Demo unavailable”状态和能力边界。
- 不渲染禁用链接、`#` 链接或推测地址。
- 外部 Demo 在新上下文打开时使用安全的 `rel` 属性。
- 外部 Demo 不可用不得破坏 Product 的静态内容与站内导航。

## 8. 筛选、相关内容与状态

### 8.1 服务端筛选

Phase 4 支持与真实领域数据匹配的最小筛选集合：

- 所有列表：`?tag=<tag-id>`
- Research：可增加 `?stage=<research-stage>`
- Products：可增加 `?stage=<product-stage>`

规则：

- 筛选由服务端解析和渲染，直接访问、刷新和分享结果一致。
- 多参数使用交集语义。
- 未知参数和值安全忽略，不得造成错误或开放动态查询能力。
- 已知且有效但无匹配项时展示无结果状态与“清除筛选”动作。
- 筛选 UI 使用普通链接或表单导航；不维护额外客户端筛选 store。
- 查询参数顺序不得影响结果或 canonical。

### 8.2 相关内容

相关内容只能来自公开索引：

- 排除当前实体与 draft。
- 优先共享标签，再考虑同领域与更新时间。
- 排序必须确定性，构建间不得漂移。
- 目标 locale 内容不可用时不得混入另一语言内容。
- 无相关内容时省略区块或显示简洁说明，不渲染空轮播。

### 8.3 状态语义

- **Empty**：领域当前没有公开内容。
- **No results**：领域有内容，但有效筛选没有匹配项。
- **Unavailable**：例如 Product 当前没有可用 Demo。
- **Error**：页面或数据处理出现可恢复异常。
- **Not Found**：locale、路径或公开实体不存在。

这些状态可以共享布局原语，但必须拥有不同标题、描述和恢复动作；颜色不得成为唯一信号。

## 9. 语言切换与本地化

语言切换器是 locale-aware 应用外壳的一部分：

- `/zh/...` 与 `/en/...` 之间保持等价路由和共享 slug。
- 当前目标详情存在时切换到同一内容；否则回退到目标 locale Home。
- 列表页切换时保留可在目标领域解释的有效筛选参数。
- Landing 使用两个入口，不显示“当前语言”切换状态。
- 页面 `<html lang>`、内容区域语言、metadata 和结构化数据必须匹配当前 locale。
- 中文与英文 UI 文案由类型安全的站内词典提供，不从 URL 或内容文件中拼接。
- 中文为主规范，但两种语言必须功能完整；不得把英文界面降级成中文页面上的零散标签。

## 10. 组件与代码边界

实现采用三层单向组合：

```text
共享体验原语
  └─ 领域展示组件
       └─ 路由组合
```

### 10.1 共享体验原语

共享能力包括：

- locale-aware Header、MobileMenu、Footer 与 LanguageSwitcher。
- ContentCard、Tag、StatusPill、FilterBar。
- Empty、NoResults、Unavailable、Error、NotFound 状态。
- RelatedContent。
- 页面 metadata、canonical、alternate、social metadata 和结构化数据构建器。

共享组件只抽取已有多个消费者的稳定行为，不建立万能页面生成器。

### 10.2 领域展示组件

领域组件位于既有 feature 边界内：

```text
features/engineering/
features/research/
features/products/
```

它们分别拥有：

- Engineering 的问题与技术决策表达。
- Research 的阶段、实验、证据和时间线表达。
- Products 的版本、能力、限制和 Demo 状态表达。

领域组件通过各自 `index.ts` 暴露公共接口，不导入其他 feature 的内部路径。

### 10.3 路由组合

路由负责：

- 校验 locale 与查询参数。
- 调用内容平台公开接口。
- 选择正确的领域 presenter。
- 组合页面结构与 metadata。
- 将不存在的公开资源映射为 404。

路由不得直接读取内容文件、调用 Zod 或自行实现草稿过滤。默认使用 Server Component；只有 MobileMenu、错误边界等确实需要浏览器状态的组件使用 `"use client"`。

## 11. 数据流与失败处理

正常列表数据流：

```text
locale + searchParams
→ 校验允许的参数
→ 查询公开内容索引
→ 确定性筛选与排序
→ 领域 presenter
→ 服务端 HTML
```

详情数据流：

```text
locale + kind + slug
→ 查询公开内容
→ 不存在则 notFound()
→ 解析相关内容
→ 构建 metadata / JSON-LD
→ 服务端渲染详情
```

失败规则：

- 构建期内容解析失败继续由 `pnpm content:check` 阻断，并给出文件与字段级错误。
- 不支持的 locale、slug 和 draft URL 返回 404，不静默展示其他语言或其他内容。
- 无效筛选参数保留基础可用页面；有效但无匹配项进入 No results。
- 页面错误边界隐藏 stack 和原始异常，保留 locale 导航、重试和返回路径。
- Analytics 加载或发送失败不得影响页面内容、导航、筛选和 Demo 链接。
- 外部 Demo 只校验格式与协议；运行时不可用属于外部边界，不转化为站内内容错误。

## 12. SEO、分享与 Analytics

### 12.1 SEO 与分享

- Landing、两个 Home、六类 locale 列表/详情路径进入 sitemap；draft 永远排除。
- 每个页面生成本地化 title、description、canonical 与 `hreflang`。
- `hreflang` 至少包含 `zh-CN`、`en` 与适用的 `x-default`。
- 筛选结果 canonical 指向不带查询参数的基础列表页，避免重复索引。
- 详情页生成领域适合的 Open Graph、Twitter/social metadata。
- JSON-LD 只表达当前内容源中真实、可验证的信息。
- 404、错误页、设计系统页以及不应公开索引的内部页面设置适当 robots 行为。

### 12.2 Analytics

延续现有 Vercel Analytics，不增加账户关联、用户画像或敏感数据采集。允许的关键事件为：

- Landing 语言入口选择。
- Home 三条主线入口。
- 列表筛选使用。
- 真实有效的 Product Demo CTA。

事件属性只包含稳定、非敏感的 locale、领域、筛选 ID 或内容 ID。不得发送自由文本、完整 URL 查询内容、MDX 正文或异常 stack。

## 13. 视觉、响应式与可访问性

视觉系统延续 Phase 2 token，并以 Warm Light First 为主：

- 暖白背景、深色正文、克制暖色强调。
- 结构和排版承担主要层级，装饰不压过内容。
- 胶囊式按钮和状态只用于明确动作或短状态，不把所有容器胶囊化。
- 不因内容稀疏强制对称或制造空白卡片。

响应式与可访问性要求：

- 320px 到大屏不得出现页面级非预期水平溢出。
- 长标题、标签、代码、URL 和 MDX 表格必须安全换行或在局部容器内滚动。
- 触摸目标至少 `44 × 44px`。
- 保持 SkipLink、语义 landmark、正确标题层级和可见焦点。
- sticky Header 不得遮挡锚点或焦点。
- 导航、语言切换、筛选、Demo 与恢复动作均可完整键盘操作。
- 状态、阶段和选中筛选不得只依赖颜色表达。
- reduced-motion 下取消非必要位移、视差和连续动画。
- DOM、视觉与键盘顺序一致。

## 14. 性能与客户端边界

- 列表与详情优先静态生成；查询参数筛选保持服务端渲染。
- 内容查询和校验结果在单次构建或请求中合理缓存。
- 内容解析模块保持 server-only，不进入客户端 bundle。
- 不为筛选、语言切换或相关内容引入客户端状态库。
- 不加入大型动画、图表或通用 UI 库。
- 图片必须有明确尺寸与响应式策略；首屏只预加载真正关键资源。
- 以 Landing、locale Home、三类列表和三类详情的代表页面检查 Core Web Vitals。
- 性能优化不得牺牲语义 HTML、完整内容或 reduced-motion 行为。

## 15. 测试与视觉验证

### 15.1 Unit、integration 与 component

覆盖：

- locale、路由与语言切换目标解析。
- 筛选参数白名单、交集语义、无效参数和确定性排序。
- 相关内容的 draft 排除、自身排除、标签优先和稳定排序。
- Demo CTA 可用与不可用状态。
- metadata、canonical、`hreflang`、social metadata 和 JSON-LD 映射。
- Empty、No results、Unavailable、Error 和 Not Found 的不同语义。
- Header、MobileMenu、Footer 和 LanguageSwitcher 的一致导航。

测试公开行为和可访问语义，不以 class 名或内部组件树作为主要断言。

### 15.2 Playwright 与 axe

至少验证：

- `Landing → /zh Home → 三条主线 → 详情`。
- `Landing → /en Home → 三条主线 → 详情`。
- 详情语言切换与目标缺失时的 Home 回退。
- 标签和 stage 筛选可直接访问、刷新、分享与清除。
- Product Demo 可用与不可用状态。
- 404、无内容、无结果和错误恢复路径。
- 390px、768px 与 1440px 关键页面无非预期水平溢出。
- 键盘可访问 SkipLink、导航、语言切换、筛选、详情和 Demo。
- 关键页面无 serious 或 critical axe violation。
- reduced-motion 下不存在非必要位移。

保存 Landing、Home、三类列表和代表详情的手机与桌面截图供人工评审，不使用脆弱的全页像素差异作为唯一门禁。

### 15.3 Production 与性能

- `pnpm content:check`、lint、format、typecheck、Vitest、Playwright、production build 和 audit 全部通过。
- 构建产物只包含公开 locale 页面，draft 不进入静态路径、sitemap 或 metadata。
- 检查代表页面客户端 bundle，确认内容和筛选没有意外客户端化。
- 记录 Landing 与至少一个内容详情的 Core Web Vitals/Lighthouse 基线。
- 验收结束后确认无遗留开发服务器，工作区干净。

## 16. 实施分段与退出条件

建议按以下可独立验证的边界实施：

1. locale 路由、词典、导航与语言切换。
2. Landing 与两个 locale Home。
3. 共享列表、筛选、状态与相关内容能力。
4. Engineering 列表和 Article 详情增强。
5. Research 列表、时间线和 Research 详情增强。
6. Products 列表、Product 详情与 Demo 状态。
7. SEO、Analytics、响应式、可访问性、视觉证据和性能收口。

Phase 4 只有同时满足以下条件才能标记为 `Complete`：

- `/`、`/zh`、`/en` 与三条主线的列表、详情均按本规范工作。
- 重要内容从 Landing 出发在三次交互内可达。
- 当前真实内容在稀疏布局中完整、准确呈现，没有占位或虚构事实。
- 语言切换、服务端筛选、相关内容和五类状态行为确定且可测试。
- Product 没有真实 Demo 时静态内容仍完整，有真实 Demo 时入口安全有效。
- canonical、`hreflang`、social metadata、JSON-LD 与 sitemap 正确，draft 持续隔离。
- 320px 至大屏无非预期水平溢出，键盘、axe 和 reduced-motion 验收通过。
- Core Web Vitals 基线无明显回归，客户端 JavaScript 保持必要最小值。
- unit/component、integration、E2E、lint、format、typecheck、build 和 audit 全部通过。
- 手机与桌面截图已记录并完成人工检查。
- 中英文规范与 Roadmap 状态在同一提交中同步，中文继续作为规范来源。
- 所有变更已在维护者指定的 `main` 分支提交，工作区干净。
