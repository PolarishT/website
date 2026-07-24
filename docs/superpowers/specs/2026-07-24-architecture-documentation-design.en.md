# Architecture Documentation Baseline Design

> **Normative language: Chinese.**
>
> [中文主规范](./2026-07-24-architecture-documentation-design.md)

**Status:** Approved

**Date:** 2026-07-24

**Scope:** Blueprint, ADRs, engineering standards, implementation roadmap, and bilingual indexes

## 1. Background

The repository is currently a buildable Next.js 16 single-application starter. Its vision is already clear: it is not a conventional blog or a simple portfolio, but a long-lived, maintainable, open-source personal technology platform with three equal tracks—Engineering, Research, and Products.

The repository does not yet contain formal architecture documentation, ADRs, a content model, engineering standards, a roadmap, or documentation governance. This design establishes a coherent structure so future developers, open-source contributors, and AI tools can understand project boundaries and decision rationale before implementation.

## 2. Goals

This phase delivers a maintainable bilingual documentation baseline:

1. Define the platform vision, boundaries, architecture principles, and quality attributes in a Blueprint.
2. Record accepted architecture decisions in 10 ADRs.
3. Define executable engineering rules and quality gates in an Engineering Handbook.
4. Define implementation phases by exit criteria in a Roadmap.
5. Connect all documents through bilingual indexes and establish Chinese as normative with English companion documents.

## 3. Non-goals

This phase does not:

- Modify application pages, components, styles, or metadata.
- Upgrade or add runtime dependencies.
- Resolve existing dependency security findings.
- Move the application to `apps/web` or introduce Turborepo.
- Implement MDX, content schemas, test frameworks, or CI.
- Opportunistically fix Analytics placement or starter-template runtime warnings.

Those changes will be recorded in later Roadmap phases.

## 4. Documentation Architecture

The documentation uses a layered structure:

```text
docs/
├── README.md
├── README.en.md
├── architecture/
│   ├── blueprint.md
│   └── blueprint.en.md
├── adr/
│   ├── README.md
│   ├── README.en.md
│   ├── 001-project-foundation.md
│   ├── 001-project-foundation.en.md
│   └── ...
├── engineering/
│   ├── handbook.md
│   └── handbook.en.md
└── roadmap/
    ├── implementation-roadmap.md
    └── implementation-roadmap.en.md
```

Each layer has one responsibility:

- **Blueprint:** Explains what the platform is, where system boundaries lie, and which principles govern it.
- **ADRs:** Explain why a major decision was accepted and when it should be revisited.
- **Engineering Handbook:** Defines mandatory rules for contributing code.
- **Roadmap:** Defines what comes first, what each phase delivers, and how completion is verified.
- **Indexes:** Provide navigation, status summaries, and language switching.

The Blueprint and ADRs own “why,” the Handbook owns “how work must be done,” and the Roadmap owns “what happens first.” Documents must link to a single authoritative source instead of duplicating large normative sections.

## 5. Bilingual Governance

Chinese is the only normative language and uses filenames without language suffixes. English documents are complete, semantically equivalent companions and use the `.en.md` suffix.

The rules are:

1. Each document pair links to its companion immediately below the title.
2. The Chinese document determines normative meaning; Chinese prevails if ambiguity exists.
3. A change to a normative document must update its English companion in the same commit.
4. Both languages keep identical section numbering, ADR status, dates, and internal identifiers.
5. English companions express the same requirements naturally rather than mirroring Chinese word order.
6. All internal repository links are relative.

## 6. Blueprint Design

The Blueprint is the highest-level architecture contract and includes:

- Platform vision and success definition.
- The Engineering, Research, and Products tracks.
- Information architecture for Landing, Home, domain entries, and content details.
- System boundaries between the website and the independent RAG and Sales Agent products.
- Current technology baseline and explicit exclusions.
- An overview of the Article, Research, and Product content entities.
- Quality attributes for performance, accessibility, security, SEO, maintainability, and observability.
- The principles Official First, Stable over Experimental, API First, Documentation First, Responsive First, Design Token First, Feature First, and Evolution over Perfection.
- Authoritative links to ADRs, the Handbook, and the Roadmap.

The Blueprint does not contain component implementations, unvalidated future features, or exact pixel values.

## 7. ADR Design

The initial ADR set is marked `Accepted`:

1. `ADR-001 Project Foundation`: Official Next.js CLI, App Router, TypeScript strict mode, and the official build path.
2. `ADR-002 Runtime and Package Management`: Node.js LTS, pnpm, lockfile discipline, and environment constraints.
3. `ADR-003 Repository Evolution Strategy`: Keep a single-application repository until a second application or a genuine shared-package requirement justifies pnpm Workspace and Turborepo.
4. `ADR-004 Information Architecture`: The Landing, Home, three platform tracks, and content-detail hierarchy.
5. `ADR-005 Content Model`: Article, Research, and Product entities with shared metadata and content relationships.
6. `ADR-006 External Product Integration Boundary`: Independent repositories and deployments for products, integrated through versioned APIs or controlled embeds.
7. `ADR-007 Feature-First Code Organization`: Organize by business domain and control feature dependencies through public entry points.
8. `ADR-008 Design Token First`: Use semantic tokens for visual and motion values.
9. `ADR-009 Responsive and Accessible by Default`: Mobile First, touch-first interaction, shared breakpoints, reduced motion, and a WCAG 2.2 AA target.
10. `ADR-010 Layout System`: Grid for two-dimensional frames, Flexbox for one-dimensional arrangement, and no page construction through absolute-positioning stacks.

Every ADR uses the same structure:

```text
Status
Date
Decision owners
Context
Decision
Decision drivers
Considered options
Consequences
Validation
Revisit triggers
Related decisions
```

Accepted ADRs are not rewritten to erase historical decisions. A future reversal creates a new ADR and marks the earlier one as `Superseded by`.

## 8. Engineering Handbook Design

The Handbook contains executable rules for:

- Node, pnpm, lockfiles, and dependency admission.
- TypeScript strict mode, justified escape hatches, and explicit public types.
- Next.js Server Components by default and clear client boundaries.
- Feature First organization, public entry points, and cross-feature dependency rules.
- Content schemas, stable IDs, drafts, and related-content rules.
- Design Tokens, Mobile First, keyboard use, focus, contrast, alternative text, and reduced motion.
- The responsibilities of Vitest, React Testing Library, Playwright, axe, and manual keyboard checks.
- Secrets, external APIs, timeouts, error mapping, log redaction, untrusted input, and Analytics privacy.
- Small commits, PR descriptions, UI screenshots, and synchronized architecture documentation.
- The CI sequence `install → lint → typecheck → test → build → audit`.

There is no global coverage threshold that exists only to optimize a number. Critical business rules, failure paths, and public interfaces must be protected by tests.

## 9. Roadmap Design

The Roadmap uses phase exit criteria rather than unsupported calendar promises:

1. **Phase 0 — Architecture Baseline**
2. **Phase 1 — Repository Foundation**
3. **Phase 2 — Design System and Application Shell**
4. **Phase 3 — Content Platform**
5. **Phase 4 — Platform Experiences**
6. **Phase 5 — External Product Integration**
7. **Phase 6 — Open-source Readiness**

Each phase lists its goal, entry criteria, deliverables, verification, exit criteria, and explicit exclusions. The current documentation work completes Phase 0; application and configuration changes begin in Phase 1.

## 10. Validation Strategy

Phase 0 documentation is validated by checking:

1. Every Chinese document has an English companion.
2. Every pair links to each other.
3. ADR numbers are continuous and unique from 001 through 010.
4. ADR status, dates, and sections match across languages.
5. Every relative link points to an existing file.
6. There are no unresolved markers, empty sections, or unexplained placeholder content.
7. The responsibilities of the Blueprint, ADRs, Handbook, and Roadmap do not conflict.
8. `pnpm lint` and `pnpm build` still pass, proving that documentation-only changes did not affect the application.

## 11. Risks and Controls

- **Bilingual drift:** Require paired updates in the same commit and reciprocal links.
- **Duplicated rules:** Keep one authoritative source for each rule category and link from other documents.
- **Over-design:** ADR-003 defers Monorepo adoption, and the Roadmap uses phase exit criteria.
- **Documentation diverging from implementation:** Architecture-boundary changes must update an ADR or the Blueprint.
- **Documents remaining too abstract:** The Handbook uses actionable MUST, SHOULD, and MUST NOT rules; the Roadmap provides verification commands and exit criteria.

## 12. Acceptance Criteria

Implementation of this design is complete when:

- The directory structure and all Chinese and English documents exist.
- The normative Chinese documents and English companions are semantically equivalent.
- All 10 ADRs contain complete context, options, consequences, validation, and revisit triggers.
- The Blueprint clearly defines system boundaries, content tracks, principles, and quality attributes.
- The Handbook can directly guide later implementation and code review.
- The Roadmap breaks later work into verifiable phases.
- Documentation checks, lint, and the production build all pass.
