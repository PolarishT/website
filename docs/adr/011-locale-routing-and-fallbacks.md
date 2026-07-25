# ADR-011：Locale 路由与回退

> **规范语言：中文。**
>
> [English companion](./011-locale-routing-and-fallbacks.en.md)

**状态：** Accepted

**日期：** 2026-07-25

**决策所有者：** Repository maintainers

## 背景

平台使用 `/zh` 与 `/en` 两个顶层 locale，并通过
`generateStaticParams()` 预渲染公开详情。Next.js 16 在任一路由 segment
导出 `dynamicParams = false` 时，会在未预生成参数到达页面或局部
`not-found` 边界前直接执行无回退处理。这样虽然能返回 404，却会绕过当前
locale 的文档语言、文案与恢复链接；生产服务还可能记录内部
`NoFallbackError`。

平台同时存在 Landing 与 locale 两个根布局，因此完全未匹配的 URL 仍需要
独立的全局 404 文档。

## 决策

- `siteLocales` 是受支持 locale 的唯一注册表；`[locale]` 布局必须使用
  `parseSiteLocale()` 校验输入。
- locale 布局和内容详情路由不得通过 `dynamicParams = false` 阻止运行时回退。
- `generateStaticParams()` 继续只预渲染公开内容；它是构建优化，不是授权边界。
- 详情路由必须通过服务端内容仓库查询公开条目；未知 slug、draft URL 和无效
  locale 必须调用 `notFound()`。
- 受支持 locale 下的未匹配路径由 locale catch-all 进入
  `app/[locale]/not-found.tsx`，保留正确的 `html lang`、本地化文案与 locale
  首页恢复链接。
- 不受支持的 locale 和完全未匹配的 URL 使用 `app/global-not-found.tsx`。
- 生产验证必须覆盖 404 状态、本地化 DOM、恢复链接，并确认服务器输出不包含
  `NoFallbackError`。

## 决策驱动因素

- 404 必须保留访问者当前语言和导航上下文。
- 预渲染优化不得承担内容授权或公开状态校验。
- 正常的缺失内容不应污染生产错误日志。
- 路由行为必须在开发与生产模式保持一致。

## 备选方案

1. **所有动态 segment 禁止回退：** 构建输出边界直观，但会绕过本地化
   `not-found`，并触发框架内部回退异常。
2. **在 Proxy 中重写所有缺失路径：** 可以控制目标路由，但复制了内容查询与
   locale 规则，增加每次请求成本和边界漂移。
3. **为中文和英文复制静态路由树：** 能在服务端固定语言，但造成组件、metadata
   与错误状态重复。
4. **预渲染公开内容并由仓库执行运行时白名单校验（接受）：** 保持静态公开页面，
   同时让缺失路径进入正确边界。

## 后果

### 正面后果

- 公开详情仍然静态生成。
- 受支持 locale 的未知路径获得一致的双语恢复体验。
- draft 与未知 slug 继续由同一公开内容仓库拒绝。
- 正常 404 不再记录 `NoFallbackError`。

### 负面后果与代价

- 受支持 locale 下的未知参数会进入一次服务端路由执行后再返回 404。
- locale catch-all 与局部 `not-found` 必须由生产烟测持续覆盖。
- 升级 Next.js 时需要重新核对动态参数与流式 404 的行为。

## 验证方式

- 构建清单显示公开详情为 SSG 路由。
- `/en/unknown` 与英文未知详情返回 404，并渲染 `lang="en"`、英文标题和
  `/en` 恢复链接。
- 未知 locale 使用全局 404。
- 生产 404 烟测不包含 `NoFallbackError`。
- sitemap 不包含未知、draft 或运行时回退 URL。

## 重新审视触发条件

- Next.js 提供能在保留局部 `not-found` 的同时安全禁止未知参数的新契约。
- locale 数量或路由树增长到需要 middleware、subdomain 或独立应用。
- 内容来源不再能在服务端低成本执行公开白名单查询。

## 相关决策

- [ADR-004：信息架构](./004-information-architecture.md)
- [ADR-005：内容模型](./005-content-model.md)
- [架构蓝图](../architecture/blueprint.md)
