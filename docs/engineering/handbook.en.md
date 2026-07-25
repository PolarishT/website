# Engineering Handbook

> **Normative language: Chinese.**
>
> [中文主规范](./handbook.md)

**Status:** Accepted

**Date:** 2026-07-24

## 1. Normative Keywords and Scope

This Handbook applies to application code, the content pipeline, tests, builds, deployments, documentation, and external-product integrations.

- **MUST / MUST NOT:** Failure blocks merge or release unless a written, time-limited exception exists.
- **SHOULD / SHOULD NOT:** The default rule; a deviation MUST explain its rationale in the Pull Request.
- **MAY:** Allowed when no higher-priority rule is violated.

When rules conflict, priority is: Accepted ADR → this Handbook → implementation plan → local code convention. A conflict MUST update documentation rather than rely on a long-lived verbal workaround.

## 2. Local Environment and Package Management

1. The repository MUST use the Node.js LTS and pnpm policy in [ADR-002](../adr/002-runtime-and-package-management.en.md).
2. Phase 1 MUST pin verifiable Node and pnpm versions in `package.json` and development-environment files.
3. `pnpm-lock.yaml` MUST be committed; npm, Yarn, and Bun lockfiles MUST NOT be committed.
4. CI MUST run `pnpm install --frozen-lockfile`.
5. Local, CI, and Vercel versions MUST be compatible; a runtime upgrade requires separate lint, typecheck, test, and build validation.
6. Installation scripts and native builds MUST be reviewed through pnpm’s explicit allow mechanism; unknown dependency scripts MUST NOT run by default.

## 3. Dependency Admission and Security Updates

See the [Dependency Maintenance Process](./dependency-maintenance.en.md) for concrete update, override, and vulnerability-response steps.

A Pull Request that adds a production dependency MUST document:

- The current problem and the alternative without a dependency.
- Maintenance status, release cadence, and community adoption.
- Client bundle, server runtime, and build-time impact.
- License compatibility with open-source goals.
- Known vulnerabilities, supply-chain risk, and transitive-dependency impact.
- The boundary for removing or replacing the dependency.

Rules:

1. A dependency SHOULD NOT be added when the platform or standard library can solve the problem clearly.
2. Dependency updates SHOULD be small, reversible, and accompanied by verification.
3. A High or Critical production dependency vulnerability MUST block release.
4. A temporary security exception MUST record scope, exploit prerequisites, mitigation, owner, and an expiry no later than 30 days.
5. An expired exception MUST fail closed; permanent “accepted risk” MUST NOT replace remediation.
6. Build-time findings MUST be evaluated against input trust boundaries and MUST NOT be ignored merely because they do not run in the browser.

## 4. TypeScript and Code Style

1. `strict` MUST remain enabled.
2. Public functions, feature entries, external API adapters, and content schemas MUST have explicit types.
3. Unjustified `any`, `@ts-ignore`, and non-null assertions MUST NOT be used.
4. A necessary escape hatch MUST have the smallest scope and a nearby explanation of why it is unavoidable.
5. Unvalidated external data MUST enter as `unknown` and pass through a schema or type guard.
6. Public types MUST express domain meaning; vague names such as `Data`, `Item`, or `Thing` are not acceptable boundaries.
7. One formatter owns mechanical style; review MUST NOT debate personal whitespace or quote preferences.
8. lint, format, and typecheck MUST remain separate commands for local and CI diagnosis.

## 5. Next.js and React Boundaries

1. Server Components are the default.
2. `"use client"` is allowed only for interaction state, browser APIs, event handling, or client-only libraries.
3. Client boundaries SHOULD stay near leaf components; one button MUST NOT turn an entire page into a Client Component.
4. Server data access SHOULD stay near its use and define caching and revalidation semantics.
5. Presentation components MUST NOT read environment variables or call external product APIs directly.
6. Metadata, images, fonts, error boundaries, loading states, and not-found behavior SHOULD use official Next.js capabilities.
7. Pages MUST provide explicit failure, empty, and slow-response UI rather than only logging errors.
8. Rendering MUST NOT perform non-repeatable side effects.
9. Client state serves interaction that genuinely spans components; server data MUST NOT be copied into global client state without a reason.

## 6. Feature First and Module Interfaces

Application code follows [ADR-007](../adr/007-feature-first-code-organization.en.md).

1. A feature SHOULD own its models, components, queries, transforms, and tests.
2. A feature MUST expose allowed use through one public entry point.
3. Other features MUST NOT import internal paths.
4. The routing layer owns page composition, parameter parsing, and framework boundaries—not reusable domain rules.
5. Code enters a shared layer only after two real consumers and a stable interface exist.
6. UI primitives MAY be shared; components with Engineering, Research, or Product meaning SHOULD remain in that feature.
7. Cycles MUST be removed by reassigning responsibility, not hidden with dynamic imports.

## 7. Data, Content, and Schemas

1. Article, Research, and Product MUST follow [ADR-005](../adr/005-content-model.en.md).
2. All content frontmatter MUST pass build-time schema validation.
3. Content IDs MUST be unique and stable across title, slug, and file moves.
4. Dates MUST use an explicit timezone and machine-readable format; display formatting belongs to the UI.
5. `relatedIds` MUST reference existing entities; public content MUST NOT link to internal-only content.
6. Drafts MUST NOT enter sitemaps, public listings, site search, or structured data.
7. HTML, MDX components, remote images, and embeds are untrusted by default and require an allowlist or safe transformation.
8. Schema changes MUST include existing-content migration and failing-example validation.
9. The content layer MUST NOT depend on React component internals.

## 8. Design System and Styling

1. Color, typography, spacing, radii, shadows, elevation, containers, and motion MUST come from Design Tokens.
2. Raw values are allowed only in the token-definition layer; an exception MUST be local, explained, and reviewed.
3. A token MUST express meaning, such as `text-muted`, not page position, such as `homepage-gray`.
4. Third-party components MUST map to project tokens.
5. Domain components MAY compose UI primitives but MUST NOT copy their internal styling.
6. Theme changes MUST NOT alter content meaning, focus visibility, or minimum contrast.
7. Style changes MUST verify applicable Default, Hover, Focus, Active, Disabled, Loading, and Error states.

## 9. Responsiveness and Accessibility

1. Design and implementation MUST proceed Mobile → Tablet → Desktop → Large Screen.
2. Interaction MUST NOT depend on Hover; Hover only enhances existing capability.
3. The site MUST use one breakpoint vocabulary; components MUST NOT branch on device brand or model.
4. Reading content MUST have a maximum readable line length.
5. Critical paths MUST support keyboard use with visible focus and semantically correct order.
6. Heading levels, landmarks, form labels, errors, and dynamic status MUST be understandable to assistive technology.
7. Informative images and diagrams MUST have equivalent text; decorative images MUST be marked accordingly.
8. Color MUST NOT be the only carrier of information.
9. The target is WCAG 2.2 AA; automation does not replace manual keyboard and necessary screen-reader testing.

## 10. Motion and Performance

1. Motion MUST explain state, hierarchy, or causality and MUST NOT exist only to demand continuous attention.
2. `prefers-reduced-motion` MUST be respected; nonessential large movement and parallax SHOULD be removed.
3. Motion MUST NOT block navigation, reading, or input.
4. Client JavaScript is minimized by default, with the smallest viable Client Component boundary.
5. Images MUST use correct dimensions and responsive behavior to avoid layout shift and excess transfer.
6. Font loading MUST limit variants and provide a reasonable fallback.
7. Core pages target LCP ≤ 2.5 seconds, INP ≤ 200 milliseconds, and CLS ≤ 0.1 at the 75th percentile.
8. Performance regression MUST be tested with a production build and target-device conditions, not only development perception.

## 11. External APIs, Error Handling, and Logs

External product integration MUST use website-owned adapters under [ADR-006](../adr/006-external-product-integration-boundary.en.md).

1. The browser MUST NOT receive server credentials.
2. Every adapter MUST define input, output, timeout, cancellation, response validation, and error mapping.
3. External errors MUST become a finite website-owned set such as `timeout`, `unavailable`, `invalid-response`, and `unauthorized`.
4. UI MUST provide explicit success, empty, loading, timeout, unavailable, and fallback states.
5. Logs MUST include correlation and actionable context but MUST NOT contain credentials, tokens, complete personal data, or raw sensitive responses.
6. Retries MUST be bounded and use backoff; non-idempotent operations MUST NOT retry automatically.
7. External service failure MUST NOT block core static content.
8. Analytics events MUST have an explicit purpose, minimum fields, and privacy review.

## 12. Testing Strategy

Test responsibilities:

- **Vitest:** Pure functions, content schemas, transforms, adapter error mapping, and domain rules.
- **React Testing Library:** Component interaction, keyboard behavior, focus, state, and accessible names.
- **Playwright:** Landing-to-content journeys, cross-route behavior, responsiveness, and external integration fallbacks.
- **axe:** Automated accessibility checks.
- **Manual verification:** Keyboard order, critical screen-reader journeys, visual hierarchy, motion, and real-device experience.

Rules:

1. A defect fix MUST first establish a test that reproduces the failure.
2. A new domain rule MUST cover success and failure paths.
3. An adapter MUST cover success, timeout, unavailable, and invalid-response behavior.
4. A global coverage threshold MUST NOT exist only to optimize a number.
5. Untested public interfaces and critical business rules MUST NOT merge.
6. Tests MUST observe behavior and contracts rather than irrelevant implementation details.

## 13. Git, Commits, and Pull Requests

1. A commit MUST be small, single-purpose, and describe its outcome clearly.
2. Unrelated formatting, refactors, or user-local files MUST NOT be mixed in.
3. A Pull Request MUST explain purpose, scope, verification commands, risks, and rollback.
4. UI changes MUST provide desktop and phone evidence; interaction changes SHOULD include keyboard or motion notes.
5. Architecture-boundary changes MUST link and update relevant ADRs or the Blueprint.
6. Dependency changes MUST commit both manifest and lockfile.
7. Review feedback SHOULD be resolved in new commits; repository maintainers choose the merge strategy.
8. If a secret or sensitive value is found, submission MUST stop and the value MUST be rotated; deleting only the latest occurrence is insufficient.

## 14. CI, Release, and Definition of Done

CI MUST execute:

```text
install
→ lint
→ format check
→ typecheck
→ unit/component tests
→ end-to-end tests (when applicable)
→ build
→ dependency audit
```

Release requirements:

- Frozen-lockfile installation succeeds.
- Every required quality command exits 0.
- No unexcepted High or Critical production dependency vulnerability exists.
- Data, content, and external contract migrations have rollback or compatibility strategies.
- Critical paths are verified in preview.

Work is complete only when code, tests, documentation, accessibility, responsiveness, security, and verification evidence are complete. “Works locally” alone does not meet the definition of done.

## 15. Documentation and ADR Governance

1. Chinese files without a language suffix are normative; `.en.md` files are complete English companions.
2. Both languages MUST change in the same commit.
3. Chinese prevails if ambiguity exists.
4. An Accepted ADR MUST NOT rewrite history; a direction change creates a new ADR and supersession relationship.
5. The Blueprint records stable direction rather than accumulating implementation detail.
6. The Handbook contains executable rules; the Roadmap contains sequencing and exit criteria.
7. Relative links MUST be validated before merge.
8. Documentation MUST NOT contain unresolved markers, empty sections, or vague promises without validation.
