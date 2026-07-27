import type { Metadata } from "next";
import { SignalFlow } from "@/components/home/SignalFlow";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { StatusPanel } from "@/components/ui/StatusPanel";
import { Surface } from "@/components/ui/Surface";

export const metadata: Metadata = {
  title: "设计系统检查页｜Polaris",
  robots: { index: false, follow: false },
};

const colorTokens = [
  "canvas",
  "surface",
  "text",
  "muted",
  "border",
  "accent",
  "accent-text",
  "signal-secondary",
  "focus",
] as const;

const tokenClass = {
  canvas: "bg-canvas",
  surface: "bg-surface",
  text: "bg-foreground",
  muted: "bg-muted",
  border: "bg-border",
  accent: "bg-accent",
  "accent-text": "bg-accent-text",
  "signal-secondary": "bg-signal-secondary",
  focus: "bg-focus",
} as const;

export default function DesignSystemPage() {
  return (
    <Container className="space-y-[var(--space-section)] py-[var(--space-section)]">
      <header className="max-w-3xl space-y-5">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent-text">
          Internal Reference / No Index
        </p>
        <h1 className="font-display text-[clamp(3rem,8vw,6rem)] leading-none">
          设计系统检查页
        </h1>
        <p className="text-lg leading-8 text-muted">
          用于检查 Polaris 的语义 token、排版、组件状态与应用外壳语言。
        </p>
      </header>

      <section aria-labelledby="themes-title" className="space-y-6">
        <h2 id="themes-title" className="font-display text-4xl">
          颜色与主题
        </h2>
        <div className="grid gap-5 lg:grid-cols-2">
          {[
            ["theme-preview--light", "Light / Signal Frost"],
            ["theme-preview--dark", "Dark / Deep Navy"],
          ].map(([themeClass, label]) => (
            <div
              key={label}
              className={`${themeClass} rounded-[var(--radius-surface)] border border-border bg-canvas p-6 text-foreground`}
            >
              <p className="mb-5 font-mono text-xs">{label}</p>
              <div className="grid grid-cols-4 gap-3">
                {colorTokens.map((token) => (
                  <div key={token} className="space-y-2">
                    <div
                      aria-hidden="true"
                      className={`aspect-square rounded-xl border border-border ${tokenClass[token]}`}
                    />
                    <p className="break-all font-mono text-[0.68rem] text-muted">
                      {token}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="motion-title" className="space-y-6">
        <h2 id="motion-title" className="font-display text-4xl">
          信号流与动效
        </h2>
        <Surface className="grid gap-8 p-6 lg:grid-cols-[1.2fr_0.8fr] lg:p-8">
          <div className="signal-stage min-h-72">
            <p className="signal-stage__label">证据 → 工作形态</p>
            <SignalFlow />
          </div>
          <div className="space-y-4 self-center">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent-text">
              Motion / Signal Flow
            </p>
            <p className="leading-7 text-muted">
              路径只表达实践、证据与系统之间的方向关系；网格保持静态，扫描与数据包保持低频。
            </p>
            <p className="font-mono text-xs leading-6 text-muted">
              prefers-reduced-motion:
              路径停止偏移，移动数据包隐藏，信息层级保持完整。
            </p>
          </div>
        </Surface>
      </section>

      <section aria-labelledby="type-title" className="space-y-6">
        <h2 id="type-title" className="font-display text-4xl">
          排版
        </h2>
        <Surface className="space-y-8 p-6 sm:p-8">
          <div>
            <p className="font-mono text-xs text-muted">Display / Geist Sans</p>
            <p className="mt-2 font-display text-5xl">复杂想法，可用系统。</p>
          </div>
          <div>
            <p className="font-mono text-xs text-muted">Body / Geist Sans</p>
            <p className="mt-2 max-w-[68ch] leading-7">
              正文优先保证中文阅读密度、清晰层级和稳定行长。
            </p>
          </div>
          <div>
            <p className="font-mono text-xs text-muted">Mono / Geist Mono</p>
            <p className="mt-2 font-mono">STATUS-02 / FOUNDATION / 160MS</p>
          </div>
        </Surface>
      </section>

      <section aria-labelledby="components-title" className="space-y-6">
        <h2 id="components-title" className="font-display text-4xl">
          控件与表面
        </h2>
        <Surface className="space-y-8 p-6 sm:p-8">
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="#components-title">主要操作</ButtonLink>
            <ButtonLink href="#components-title" variant="secondary">
              次要操作
            </ButtonLink>
            <ButtonLink href="#components-title" variant="quiet">
              安静操作
            </ButtonLink>
            <ButtonLink href="#components-title" disabled>
              不可用
            </ButtonLink>
          </div>
          <div className="border border-border bg-surface p-3">
            <div className="flex min-h-11 items-center justify-between gap-4 px-2">
              <span className="font-mono text-sm tracking-[0.14em]">
                POLARIS
              </span>
              <span className="text-sm text-muted">
                Signal Header / Brand + Locale
              </span>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Surface className="p-6">标准 Surface</Surface>
            <Surface className="p-6">Signal Surface</Surface>
          </div>
          <dl className="grid gap-4 font-mono text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-muted">Spacing</dt>
              <dd>4px base</dd>
            </div>
            <div>
              <dt className="text-muted">Radius</dt>
              <dd>0–8px / compact</dd>
            </div>
            <div>
              <dt className="text-muted">Shadow</dt>
              <dd>subtle elevation</dd>
            </div>
            <div>
              <dt className="text-muted">Motion</dt>
              <dd>160ms / 5.5s signal</dd>
            </div>
          </dl>
        </Surface>
      </section>

      <section aria-labelledby="states-title" className="space-y-6">
        <h2 id="states-title" className="font-display text-4xl">
          基础状态
        </h2>
        <div className="grid gap-6">
          <StatusPanel
            kind="loading"
            eyebrow="Loading"
            title="正在整理页面"
            description="内容正在准备，请稍候。"
            headingLevel={3}
          />
          <StatusPanel
            kind="empty"
            eyebrow="Empty"
            title="这里还没有内容"
            description="结构已经准备好，内容会在有真实材料时进入。"
            headingLevel={3}
          />
          <StatusPanel
            kind="error"
            eyebrow="Error"
            title="页面暂时无法完成"
            description="提供安全说明、重试和返回路径，不暴露异常细节。"
            headingLevel={3}
            actions={<ButtonLink href="#states-title">重试示例</ButtonLink>}
          />
          <StatusPanel
            kind="not-found"
            eyebrow="404 / Not Found"
            title="没有找到这个页面"
            description="未知地址应明确说明状态，并提供可靠返回路径。"
            headingLevel={3}
            actions={<ButtonLink href="/">返回首页</ButtonLink>}
          />
        </div>
      </section>
    </Container>
  );
}
