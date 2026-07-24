# ADR-004: Information Architecture

> **Normative language: Chinese.**
>
> [中文主规范](./004-information-architecture.md)

**Status:** Accepted

**Date:** 2026-07-24

**Decision owners:** Repository maintainers

## Context

The platform must communicate representative technical capability, personal identity, engineering knowledge, research process, and product ability. A traditional blog homepage centers an article timeline and diminishes Research and Products. A single page for everything does not scale or provide stable URLs.

## Decision

Adopt a four-level information architecture:

```text
Landing
└── Home
    ├── Engineering
    ├── Research
    └── Products
        └── Content detail or controlled demo entry
```

Landing prioritizes representative capability and visual narrative rather than a full personal introduction. Home explains identity, current work, and the three tracks. Engineering, Research, and Products provide domain navigation, while detail pages own complete content.

## Decision Drivers

- The three tracks must remain peers rather than blog categories.
- Landing and Home serve different narrative purposes.
- Stable URLs and domain entries improve SEO, sharing, and long-term growth.
- Visitors need to reach important content within three interactions.

## Considered Options

1. **Traditional blog homepage:** Simple but overemphasizes chronological articles.
2. **Single-page portfolio:** Concentrated first impression but poor navigation as content grows.
3. **Product iframe collection:** Appears interactive but confuses website and product boundaries.
4. **Layered platform information architecture (accepted):** Balances first impression, identity, and domain depth.

## Consequences

### Positive Consequences

- Each visitor intent has a clear entry point.
- Content growth does not force endless homepage sections.
- The three tracks evolve independently and reference each other.

### Negative Consequences and Costs

- Landing and Home must avoid duplicated content.
- Navigation and active state need cross-device consistency.
- More page types require stronger content and SEO governance.

## Validation

- Every public page maps to one explicit level.
- Representative content is reachable from Landing within three interactions.
- URL, heading, and semantic navigation all express page hierarchy.
- Phone and keyboard users can reach the same core content.

## Revisit Triggers

- User research shows that Landing and Home responsibilities are not understood.
- A new top-level domain cannot fit one of the three tracks.
- Important content cannot consistently remain within three interactions.

## Related Decisions

- [ADR-005: Content Model](./005-content-model.en.md)
- [ADR-009: Responsive and Accessible by Default](./009-responsive-and-accessible-by-default.en.md)
- [Architecture Blueprint](../architecture/blueprint.en.md)
