# ADR-005: Content Model

> **Normative language: Chinese.**
>
> [中文主规范](./005-content-model.md)

**Status:** Accepted

**Date:** 2026-07-24

**Decision owners:** Repository maintainers

## Context

Engineering articles, long-running research, and software products have different lifecycles but share foundational title, status, time, tag, relationship, and SEO information. One untyped model loses domain meaning, while three isolated pipelines duplicate work.

## Decision

The top-level content entities are `Article`, `Research`, and `Product`, sharing:

```text
id
title
description
status
createdAt
updatedAt
tags
relatedIds
seo
```

- `Article` adds `category`, `readingTime`, and technical context.
- `Research` adds `timeline`, `experiments`, `references`, and interim conclusions.
- `Product` adds `demoUrl`, `architecture`, `versions`, capabilities, and constraints.

Relationships MUST use stable IDs rather than mutable titles. Content initially uses one version-controlled pipeline with build-time schema validation. The concrete MDX and schema tools are selected during Phase 3 implementation.

## Decision Drivers

- The three content types have genuinely different lifecycles and reader expectations.
- Shared fields require consistent SEO, indexing, and relationship behavior.
- Build-time validation prevents invalid content from reaching production.
- Stable IDs support title changes and bidirectional relationships.

## Considered Options

1. **One untyped model:** Initially simple, but field meaning becomes ambiguous.
2. **Three isolated pipelines:** Domain-pure, but duplicates parsing, SEO, and indexing.
3. **Adopt a CMS immediately:** Provides an editor but adds external dependency and migration cost today.
4. **Shared base schema with domain extensions (accepted):** Balances consistency and domain semantics.

## Consequences

### Positive Consequences

- Content pipeline, SEO, and relationship resolution can be reused.
- Each entity keeps clear domain fields.
- Invalid content is visible at build time.

### Negative Consequences and Costs

- Schema evolution requires migration of existing content.
- `relatedIds` needs integrity checks and a cycle policy.
- Authors must follow controlled status and field formats.

## Validation

- All content passes schema validation during the build.
- IDs are unique and do not change with titles.
- `relatedIds` point to existing, publishable entities.
- Drafts do not enter sitemaps, public listings, or search indexes.

## Revisit Triggers

- New content cannot be represented reasonably by the three entities.
- Version-controlled editing becomes a measurable bottleneck.
- Content scale or contributor count demonstrates a CMS requirement.

## Related Decisions

- [ADR-004: Information Architecture](./004-information-architecture.en.md)
- [ADR-007: Feature-First Code Organization](./007-feature-first-code-organization.en.md)
- [Engineering Handbook](../engineering/handbook.en.md)
