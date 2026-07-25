# Personal Technology Platform Implementation Roadmap

> **Normative language: Chinese.**
>
> [中文主规范](./implementation-roadmap.md)

This Roadmap advances through verifiable exit criteria rather than unsupported calendar promises. Phase numbers express dependency order; a later phase MUST NOT be declared complete before the preceding phase satisfies its exit criteria.

## Phase 0 — Architecture Baseline

**Status:** Complete

### Goal

Establish a bilingual architecture and engineering baseline that later implementation can cite directly.

### Entry Criteria

- Platform vision, three tracks, and external-product boundaries are approved.
- The current repository and its quality findings have been reviewed without mutation.
- Chinese normative and English companion governance is approved.

### Deliverables

- Bilingual documentation index.
- Bilingual Architecture Blueprint.
- ADR-001 through ADR-010 with bilingual ADR indexes.
- Bilingual Engineering Handbook.
- Bilingual Implementation Roadmap.
- Approved design specification and this implementation plan.

### Verification

```bash
pnpm lint
pnpm build
```

Also verify:

- Every Chinese file has an English companion.
- Every pair links to each other.
- ADR numbers 001–010 are continuous and unique.
- Every internal relative link resolves.
- Documentation has no unresolved markers, empty sections, or conflicting responsibilities.

### Exit Criteria

- Every deliverable is committed.
- Pairing, links, numbering, and formatting checks pass.
- lint and the production build pass.
- Phase 0 status is changed to `Complete` in both Roadmaps.

### Explicit Exclusions

- No page, style, metadata, or route changes.
- No dependency upgrade or security-finding remediation.
- No test framework, CI, MDX, or Monorepo implementation.

## Phase 1 — Repository Foundation

**Status:** Complete

### Goal

Establish deterministic, repeatable, secure repository and quality gates for later feature development.

### Entry Criteria

- Phase 0 is complete.
- Current dependency audit, runtime environment, and build behavior have reproducible records.
- Maintainers approve supported Node.js LTS and pnpm versions.

### Deliverables

- `packageManager`, Node `engines`, and consistent local version files.
- Separate format, typecheck, test, and audit scripts.
- One formatting configuration.
- Minimal runnable Vitest, React Testing Library, Playwright, and axe baselines.
- CI: frozen install → lint → format check → typecheck → tests → build → audit.
- Resolution of current Sharp and PostCSS findings or a Handbook-compliant temporary exception.
- Correct Analytics placement, default metadata, and current runtime warnings.
- Repository dependency-update and security process.

### Verification

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm audit --prod
```

### Exit Criteria

- A clean checkout can install and validate using documented commands only.
- Every quality command exits 0.
- No unexcepted High or Critical production dependency vulnerability exists.
- CI runs the same commands on Pull Requests.

### Explicit Exclusions

- No complete design system.
- No content model or production page implementation.
- No Monorepo created for test tooling.

## Phase 2 — Design System and Application Shell

**Status:** Complete

### Goal

Establish a unified visual language, responsive layout, and accessible shell for all platform experiences.

### Entry Criteria

- Phase 1 is complete.
- Design direction, font strategy, and representative references are approved.
- ADR-008, ADR-009, and ADR-010 remain applicable.

### Deliverables

- Color, typography, spacing, radius, shadow, elevation, container, and motion tokens.
- Global fonts, themes, backgrounds, and focus styles.
- Responsive containers and Grid/Flexbox layout primitives.
- Header, Navigation, Footer, and skip link.
- Loading, Error, Empty, and Not Found foundations.
- Reduced-motion and touch/keyboard interaction foundations.
- Representative component states and a visual validation page.

### Verification

- Phone, tablet, desktop, and large-screen widths have no horizontal overflow.
- Header, Navigation, and core shell operate by keyboard only.
- Automated axe has no unexplained serious findings.
- Reduced-motion disables nonessential large motion.
- A production performance baseline is recorded.

### Exit Criteria

- The application shell can host all three tracks.
- Core tokens and layout primitives have tests and documentation.
- Desktop and phone visual evidence is approved.
- Accessibility, responsive, and performance baselines pass.

### Explicit Exclusions

- No complete Engineering, Research, or Products content.
- No external product API integration.
- No CMS.

## Phase 3 — Content Platform

**Status:** Complete

**Completion note:** Delivered the bilingual MDX pipeline, schema and global validation, stable-ID relations, draft isolation, SEO, sitemap, JSON-LD, bilingual examples for all three domains, automated tests, and Chinese and English author guides.

### Goal

Implement a validated, related, indexable Article, Research, and Product content platform.

### Entry Criteria

- Phase 2 is complete.
- ADR-005 fields and status models pass implementation review.
- Example Article, Research, and Product content is available.

### Deliverables

- MDX or equivalent version-controlled content pipeline.
- Shared base schema with three domain extensions.
- Stable ID, slug, date, status, tag, and `relatedIds` validation.
- Content indexes, relationship resolution, and sorting.
- Draft filtering.
- Metadata, canonical URLs, sitemap, and structured data.
- Valid examples and invalid fixtures for all three types.

### Verification

- Valid content of all three types builds and renders.
- Missing fields, duplicate IDs, invalid relationships, and bad dates fail the build.
- Drafts do not enter public listings, sitemap, or structured data.
- Related content uses stable IDs and generates correct links.

### Exit Criteria

- Content schemas and pipelines have complete success and failure tests.
- All three types produce detail-page data.
- SEO and draft rules pass automated verification.
- Authors can add content using documentation only.

### Explicit Exclusions

- No online editor or CMS.
- No complete visual page implementation.
- No database.

## Phase 4 — Platform Experiences

**Status:** Not started

### Goal

Implement Landing, Home, Engineering, Research, Products, and detail experiences.

### Entry Criteria

- Phase 3 is complete.
- Content priority and representative material are approved for every page type.
- The design system covers required components and layouts.

### Deliverables

- Landing with representative technical capability and a clear Home path.
- Home with identity, current work, and selected content from all three tracks.
- Engineering listing and Article details.
- Research listing, timeline, and Research details.
- Products listing, Product details, and controlled demo entry.
- Related content, tags, empty/error states, and social metadata.
- Site navigation, SEO, and Analytics events.

### Verification

- Playwright covers Landing → Home → each track → detail.
- Important content is reachable within three interactions.
- Phone and desktop screenshots pass review.
- Keyboard paths, axe, reduced motion, and Core Web Vitals targets pass.

### Exit Criteria

- All three tracks have real usable content and details.
- Critical journeys, SEO, responsiveness, and accessibility pass acceptance.
- Static Product content remains complete when external products fail.

### Explicit Exclusions

- No product backend implementation.
- No default embedding of complete external products.
- No account system.

## Phase 5 — External Product Integration

**Status:** Not started

### Goal

Provide secure, degradable, observable experience entry points for RAG and Sales Agent.

### Entry Criteria

- Phase 4 is complete.
- Both products provide approved versioned APIs or controlled integration contracts.
- Security, privacy, and data-retention boundaries are explicit.

### Deliverables

- RAG adapter and stable website model.
- Sales Agent adapter and stable website model.
- Server credentials and environment configuration.
- Timeout, cancellation, error mapping, response validation, and bounded retry.
- Success, empty, unavailable, and fallback UI.
- Local mocks/fixtures and integration tests.
- Redacted logs, health signals, and minimum Analytics events.

### Verification

- Both adapters pass success, timeout, invalid-response, and unavailable tests.
- Browser bundles contain no server credentials.
- External product failure does not affect core content pages.
- Demo entries operate on phones, by keyboard, and with reduced motion.

### Exit Criteria

- Both integrations pass success and failure drills in preview.
- Error, log, and data boundaries pass security review.
- Fallback experiences are understandable and not misleading.

### Explicit Exclusions

- No product source migration into the website.
- No website storage of product user data.
- No copied business logic to simulate the complete product.

## Phase 6 — Open-source Readiness

**Status:** Not started

### Goal

Allow external contributors to understand, run, and improve the project safely, clearly, and repeatably.

### Entry Criteria

- Phase 5 is complete, or maintainers approve an open-source scope that does not depend on external product integration.
- Architecture, engineering rules, and quality gates match implementation.

### Deliverables

- Contributor-oriented root README and local setup.
- `CONTRIBUTING.md`, `SECURITY.md`, code of conduct, and license decision.
- Issue, Pull Request, and security-reporting processes.
- Release, changelog, versioning, and rollback processes.
- Performance budget, browser support, and accessibility support statements.
- Documentation governance and bilingual contribution workflow.

### Verification

- A new contributor completes install, tests, and build from a clean checkout using documentation.
- Security reporting has a private channel and response owner.
- Licensing covers source, content, and third-party assets.
- Release flow is fully rehearsed with a preview or test version.

### Exit Criteria

- Contribution, governance, security, license, and release documents are complete.
- CI and release gates are repeatable.
- An external contributor can complete a small change without undocumented knowledge.

### Explicit Exclusions

- No promise of community features without maintenance capacity.
- No exposure of product credentials or data without completed security review.
- No change to independent external-product repositories for open-source appearance.
