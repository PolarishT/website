# ADR-010: Layout System

> **Normative language: Chinese.**
>
> [中文主规范](./010-layout-system.md)

**Status:** Accepted

**Date:** 2026-07-24

**Decision owners:** Repository maintainers

## Context

The platform needs stable information hierarchy across breakpoints. Stacking pages with absolute positioning, using a fixed desktop canvas, or copying components per device breaks document flow, accessibility, and maintainability. Flexbox and Grid solve different dimensions and are not alternatives to each other.

## Decision

- CSS Grid owns two-dimensional page frames, columns, and region relationships.
- Flexbox owns one-dimensional content arrangement, alignment, and distribution.
- Containers own breakpoint and layout changes; domain components MUST NOT read device models.
- Content widths use fluid sizes with maxima, and spacing comes only from Design Tokens.
- Absolute positioning is allowed only for decoration, layers, or explicit overlays outside the main document flow; it MUST NOT construct the primary page structure.
- Grid and Flexbox may be combined: Grid frames the page, and Flexbox arranges content inside regions.

## Decision Drivers

- Native layout preserves semantic document flow and responsive capability.
- Clear responsibilities reduce brittle positioning and media queries.
- Container-owned layout improves domain component reuse.
- Token spacing preserves rhythm across pages.

## Considered Options

1. **Fixed desktop canvas:** Easy to match one mockup but cannot respond naturally.
2. **Absolute-positioning stack:** Achieves a specific visual but breaks flow and maintainability.
3. **Duplicate components by device:** Locally simple but prone to logic and accessibility drift.
4. **Grid and Flexbox composition (accepted):** Express layout responsibilities through native browser capabilities.

## Consequences

### Positive Consequences

- Layout adapts naturally to content and available space.
- DOM order can match semantic and keyboard order.
- Components do not depend on specific device models.

### Negative Consequences and Costs

- Complex artistic layouts require careful coordination of flow and visual composition.
- Container and Grid naming need consistent conventions.
- Decorative absolute positioning still needs responsive-boundary tests.

## Validation

- Primary page structure does not depend on absolute positioning.
- DOM reading order agrees with visual and keyboard order.
- Phone, tablet, desktop, and large-screen widths have no accidental overflow.
- Containers or shared breakpoints control component layout changes.
- Spacing and container dimensions come from tokens.

## Revisit Triggers

- New CSS layout capabilities materially simplify the rules.
- An artistic narrative page needs an explicitly reviewed exception.
- Container queries become part of the platform-wide layout contract.

## Related Decisions

- [ADR-008: Design Token First](./008-design-token-first.en.md)
- [ADR-009: Responsive and Accessible by Default](./009-responsive-and-accessible-by-default.en.md)
- [Engineering Handbook](../engineering/handbook.en.md)
