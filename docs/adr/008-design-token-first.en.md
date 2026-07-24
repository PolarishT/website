# ADR-008: Design Token First

> **Normative language: Chinese.**
>
> [中文主规范](./008-design-token-first.md)

**Status:** Accepted

**Date:** 2026-07-24

**Decision owners:** Repository maintainers

## Context

The platform needs a professional, consistent visual language that can evolve for years. Scattering colors, pixels, shadows, and motion values across pages gives the same meaning different expressions and makes themes, responsiveness, and global change expensive.

## Decision

Color, fonts, type sizes, line heights, spacing, radii, shadows, elevation, container widths, and motion MUST be expressed through semantic Design Tokens.

Components consume meanings such as `surface-canvas`, `text-muted`, `space-section`, `radius-control`, and `motion-fast` rather than raw colors or arbitrary pixels. Raw values are allowed only in the token-definition layer.

Third-party components MUST map to project tokens and cannot make their default visual language the platform standard.

## Decision Drivers

- One language keeps Engineering, Research, and Products under one brand.
- Semantic tokens support themes and global evolution.
- Responsiveness and accessibility need centralized control of typography, spacing, contrast, and motion.
- Open-source contribution needs reviewable visual constraints.

## Considered Options

1. **Page-level arbitrary values:** Flexible but quickly creates drift.
2. **Copy a mature design system:** Reduces initial design cost but does not express project identity.
3. **Use third-party component defaults:** Fast, but multiple sources form inconsistent language.
4. **Semantic tokens (accepted):** Centralize raw values and let components consume meaning.

## Consequences

### Positive Consequences

- Global visual change is centralized and predictable.
- Components remain consistent across domains.
- Themes, responsiveness, and reduced motion share control points.

### Negative Consequences and Costs

- Token naming requires design judgment and governance.
- Initial components take longer than arbitrary styling.
- Token count must avoid meaningless growth.

## Validation

- Arbitrary color, spacing, and motion values exist only in token definitions or documented exceptions.
- Components preserve meaning and contrast across themes.
- Visual regression covers core pages and component states.
- A new token explains its meaning and why existing tokens are insufficient.

## Revisit Triggers

- The token layer consistently cannot express required visual states.
- Design tools and code require a machine-readable shared format.
- Multi-brand or white-label requirements are approved.

## Related Decisions

- [ADR-009: Responsive and Accessible by Default](./009-responsive-and-accessible-by-default.en.md)
- [ADR-010: Layout System](./010-layout-system.en.md)
- [Engineering Handbook](../engineering/handbook.en.md)
