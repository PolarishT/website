import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { Surface } from "@/components/ui/Surface";
import { getSiteUrl } from "@/lib/content";

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: "Polaris｜工程、研究与产品",
  description: "Polaris 的个人技术平台，记录工程实践、研究探索与产品构建。",
};

const domains = [
  {
    id: "engineering",
    index: "01",
    title: "工程",
    englishTitle: "Engineering",
    description: "架构、可靠性、开发工具与可复用实践。",
  },
  {
    id: "research",
    index: "02",
    title: "研究",
    englishTitle: "Research",
    description: "智能系统的问题、实验、证据与阶段性结论。",
  },
  {
    id: "products",
    index: "03",
    title: "产品",
    englishTitle: "Products",
    description: "将研究与工程判断转化为可使用、可演进的软件。",
  },
] as const;

const products = [
  {
    key: "rag-enterprise-knowledge-assistant",
    name: (
      <>
        <span lang="en">RAG</span> 企业知识助手
      </>
    ),
    supportingName: <span lang="en">Enterprise Knowledge Assistant</span>,
    description: "面向企业知识检索与可信回答的独立产品方向。",
  },
  {
    key: "sales-agent",
    name: <span lang="en">Sales Agent</span>,
    supportingName: "销售智能体",
    description: "面向销售工作流理解与辅助执行的独立产品方向。",
  },
] as const;

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden py-[var(--space-section)]">
        <Container className="relative grid gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)] lg:items-end">
          <div className="space-y-8">
            <p
              lang="en"
              className="font-mono text-xs uppercase tracking-[0.18em] text-accent-text"
            >
              Polaris / Personal Technology Platform
            </p>
            <div className="space-y-4">
              <h1 className="max-w-[12ch] font-display text-[clamp(3.25rem,9vw,7.5rem)] leading-[0.92] tracking-[-0.035em]">
                把复杂想法，
                <span className="text-accent-text">做成可用系统。</span>
              </h1>
              <p
                lang="en"
                className="font-display text-2xl italic text-muted sm:text-3xl"
              >
                Ideas into working form.
              </p>
            </div>
            <p className="max-w-[62ch] text-lg leading-8 text-muted">
              Polaris 围绕工程实践、智能系统研究与产品构建持续演进，
              记录从问题判断到可用软件的过程。
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="#directions">浏览方向</ButtonLink>
              <ButtonLink
                href="https://github.com/PolarishT"
                variant="secondary"
              >
                查看 <span lang="en">GitHub</span>
              </ButtonLink>
            </div>
          </div>
          <Surface shadow className="relative min-h-72 overflow-hidden p-6">
            <div
              aria-hidden="true"
              className="absolute -right-12 -top-12 size-44 rounded-full border-[18px] border-accent"
            />
            <div
              aria-hidden="true"
              className="absolute bottom-10 left-8 h-24 w-40 border border-border bg-canvas shadow-[var(--shadow-offset)]"
            />
            <p
              lang="en"
              className="absolute bottom-6 right-6 max-w-40 text-right font-mono text-xs leading-5 text-muted"
            >
              SYSTEMS / EVIDENCE / WORKING FORM
            </p>
          </Surface>
        </Container>
      </section>

      <section
        id="directions"
        aria-labelledby="directions-title"
        className="border-y border-border py-[var(--space-section)]"
      >
        <Container>
          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p
                lang="en"
                className="font-mono text-xs uppercase tracking-[0.16em] text-accent-text"
              >
                Platform Directions
              </p>
              <h2
                id="directions-title"
                className="mt-3 font-display text-4xl sm:text-5xl"
              >
                三个方向
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-muted">
              不急于堆叠内容，先建立可以长期承载判断、证据和产品的软件基础。
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {domains.map((domain) => (
              <Surface
                key={domain.id}
                as="article"
                shadow
                id={domain.id}
                className="flex min-h-72 flex-col justify-between p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="font-mono text-xs text-muted">
                    {domain.index}
                  </span>
                  <span className="rounded-full border border-border px-3 py-1 font-mono text-[0.68rem] text-muted">
                    基础建设中 / <span lang="en">Foundation</span>
                  </span>
                </div>
                <div>
                  <p lang="en" className="mb-2 font-display italic text-muted">
                    {domain.englishTitle}
                  </p>
                  <h3 className="font-display text-4xl">{domain.title}</h3>
                  <p className="mt-4 leading-7 text-muted">
                    {domain.description}
                  </p>
                </div>
              </Surface>
            ))}
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="building-title"
        className="py-[var(--space-section)]"
      >
        <Container>
          <p
            lang="en"
            className="font-mono text-xs uppercase tracking-[0.16em] text-accent-text"
          >
            In the Workshop
          </p>
          <h2
            id="building-title"
            className="mt-3 font-display text-4xl sm:text-5xl"
          >
            正在构建
          </h2>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {products.map((product) => (
              <Surface key={product.key} as="article" className="p-6 sm:p-8">
                <p className="font-mono text-xs text-muted">
                  {product.supportingName}
                </p>
                <h3 className="mt-4 font-display text-3xl">{product.name}</h3>
                <p className="mt-4 max-w-[52ch] leading-7 text-muted">
                  {product.description}
                </p>
                <p className="mt-8 border-t border-border pt-4 font-mono text-xs text-accent-text">
                  独立产品边界 /{" "}
                  <span lang="en">Independent product boundary</span>
                </p>
              </Surface>
            ))}
          </div>
        </Container>
      </section>

      <section
        id="about"
        aria-labelledby="about-title"
        className="border-t border-border py-[var(--space-section)]"
      >
        <Container className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <p
              lang="en"
              className="font-mono text-xs uppercase tracking-[0.16em] text-accent-text"
            >
              About
            </p>
            <h2
              id="about-title"
              className="mt-3 font-display text-4xl sm:text-5xl"
            >
              关于 <span lang="en">Polaris</span>
            </h2>
          </div>
          <div className="space-y-6">
            <p className="max-w-[68ch] text-xl leading-9">
              Polaris 是一个持续演进的个人技术平台，而不是传统博客。
              它让工程实践、研究证据与产品判断在同一套系统中形成联系。
            </p>
            <ButtonLink href="https://github.com/PolarishT" variant="quiet">
              在 <span lang="en">GitHub</span> 查看公开工作
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
