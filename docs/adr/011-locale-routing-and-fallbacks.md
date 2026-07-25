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

即使保持动态参数回退，Next.js 16 对动态 App Route 中抛出的 `notFound()`
也会先返回依赖 Flight 脚本恢复的 `html#__next_error__`。启用 JavaScript
后页面正确，但原始响应和禁用 JavaScript 的浏览器没有完整的文档语言、标题与
恢复链接。因此局部 `not-found` 不能单独承担公开 HTTP 404 契约。

平台同时存在 Landing 与 locale 两个根布局，因此完全未匹配的 URL 仍需要
独立的全局 404 文档。

## 决策

- `siteLocales` 是受支持 locale 的唯一注册表；`[locale]` 布局必须使用
  `parseSiteLocale()` 校验输入。
- 完整内容校验成功后，Next 配置从已校验 metadata 派生公开详情 URL 清单，并
  将它作为构建常量提供给 Proxy；Proxy 运行时不得读取内容文件或查询内容仓库。
- Proxy 允许 Landing、设计系统、locale Home、三条列表入口和清单中的公开详情
  继续进入 App Router。
- 受支持 locale 下不在允许集合中的路径必须以 404 状态重写到
  `/locale-fallback/<locale>`。该内部页面是普通静态页面，必须在无
  JavaScript 时输出正确的 `html lang`、本地化文案与 locale 首页恢复链接。
- 不受支持的 locale 前缀必须在文件系统路由匹配前以 404 状态重写到静态
  `/global-fallback` 页面；`app/global-not-found.tsx` 保留为框架级纵深防御。
- fallback 重写必须附带构建期生成、同一构建内稳定的私有请求令牌。仅当令牌
  匹配且路径是三个精确内部 fallback 之一时，Proxy 才直接放行并保留 404
  状态；外部请求不得通过伪造固定标记绕过分类。
- 重写目标必须使用服务端配置并校验为 `127.0.0.1` 的 HTTP loopback origin；
  客户端可控的 `Host` 不得参与构造目标。未显式配置时只允许从服务端端口派生
  loopback 默认值。
- 内部 fallback URL 不得成为公开入口；直接访问时按全局未知路径处理。
- locale 布局和内容详情路由不得通过 `dynamicParams = false` 阻止运行时回退。
- `generateStaticParams()` 继续只预渲染公开内容；它是构建优化，不是授权边界。
- 详情路由必须通过服务端内容仓库查询公开条目；未知 slug、draft URL 和无效
  locale 必须调用 `notFound()`。
- `app/[locale]/not-found.tsx` 与详情页中的仓库查询保留为纵深防御，但公开 HTTP
  404 的首要路径是 Proxy 的显式状态重写。
- 生产验证必须覆盖 404 状态、本地化 DOM、恢复链接，并确认服务器输出不包含
  `NoFallbackError`；生产服务器必须显式绑定 `127.0.0.1`，以覆盖非
  `localhost` 主机。

## 决策驱动因素

- 404 必须保留访问者当前语言和导航上下文。
- 预渲染优化不得承担内容授权或公开状态校验。
- 正常的缺失内容不应污染生产错误日志。
- 路由行为必须在开发与生产模式保持一致。

## 备选方案

1. **所有动态 segment 禁止回退：** 构建输出边界直观，但会绕过本地化
   `not-found`，并触发框架内部回退异常。
2. **在 Proxy 中运行内容仓库查询：** 可以控制目标路由，但会在请求期重复文件
   读取、schema 校验与公开状态规则，增加延迟和边界漂移。
3. **为中文和英文复制静态路由树：** 能在服务端固定语言，但造成组件、metadata
   与错误状态重复。
4. **构建期派生公开 URL 清单并显式重写 404（接受）：** 保持静态公开页面，
   运行时只做集合匹配，并让缺失路径获得完整服务端 HTML。

## 后果

### 正面后果

- 公开详情仍然静态生成。
- 受支持 locale 的未知路径获得一致的双语恢复体验。
- draft 与未知 slug 继续由同一公开内容仓库拒绝。
- 正常 404 不再记录 `NoFallbackError`。
- 禁用 JavaScript 时仍有完整的 404 语义和恢复路径。

### 负面后果与代价

- 非静态资源页面请求会经过一次轻量的路径集合匹配。
- Next 配置需要在启动和构建时读取已校验 metadata 以生成公开 URL 清单。
- 内部 locale/global fallback、Proxy 分类和局部 `not-found` 必须由生产烟测
  持续覆盖。
- 升级 Next.js 时需要重新核对动态参数与流式 404 的行为。

## 验证方式

- 构建清单显示公开详情为 SSG 路由。
- 禁用 JavaScript 时，`/en/unknown` 与英文未知详情返回 404，并渲染
  `lang="en"`、英文标题和 `/en` 恢复链接。
- `/fr`、`/fr/unknown` 和带已知详情结构的 `/fr/...` 均使用全局 404。
- 直接访问 `/locale-fallback/...` 或 `/global-fallback` 不会暴露内部页面，
  而是使用全局 404。
- 伪造内部标记或恶意 `Host` 不会改变本地化 404 分类，也不会触发外部代理。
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
