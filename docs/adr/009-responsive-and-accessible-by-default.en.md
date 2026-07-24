# ADR-009: Responsive and Accessible by Default

> **Normative language: Chinese.**
>
> [中文主规范](./009-responsive-and-accessible-by-default.md)

**Status:** Accepted

**Date:** 2026-07-24

**Decision owners:** Repository maintainers

## Context

The platform must work naturally on phones, tablets, desktops, and large screens. Adapting mobile after desktop commonly leaves structural fixed widths, Hover dependencies, small touch targets, and excessive performance cost. Adding accessibility last also forces component-interface rework.

## Decision

Design and implementation proceed Mobile → Tablet → Desktop → Large Screen, with WCAG 2.2 AA as the accessibility target.

Requirements:

- Interaction supports touch and keyboard by default and MUST NOT depend on Hover.
- Components use one shared breakpoint vocabulary.
- Reading content has a maximum readable line length; large screens add space rather than endlessly stretching text.
- `prefers-reduced-motion` is respected, and nonessential motion can be reduced or removed.
- Focus is visible and ordered; semantics, labels, alternative text, and contrast meet the target.
- Responsive behavior may use different layouts by device and does not require visual sameness.

## Decision Drivers

- Mobile devices are a core access environment, not a secondary compatibility target.
- Touch, keyboard, and assistive technology require correct component interfaces from the beginning.
- Reading quality depends on line length, rhythm, and information priority.
- Motion complexity relates directly to device capability and user preference.

## Considered Options

1. **Desktop first, mobile later:** Faster initial design but expensive structural problems.
2. **Scale the desktop layout:** Preserves appearance but damages content and touch experience.
3. **Separate components per device:** Customizable but duplicates logic and creates state drift.
4. **Mobile First and accessible by default (accepted):** Shared semantics with progressive enhancement.

## Consequences

### Positive Consequences

- Core content and interaction work across devices.
- Component interfaces naturally include keyboard, focus, and touch needs.
- Performance and motion progressively enhance by capability.

### Negative Consequences and Costs

- Design review covers multiple breakpoints and input modes.
- Complex visual effects require fallback behavior.
- Automation cannot replace manual keyboard and screen-reader checks.

## Validation

- Core pages have no horizontal overflow at phone, tablet, and desktop widths.
- Every critical path is completable with keyboard only.
- Automated axe checks have no unexplained serious findings.
- Reduced-motion environments do not run nonessential large motion.
- Focus, contrast, semantic headings, and alternative text pass review.

## Revisit Triggers

- WCAG targets or legal obligations change.
- User research shows that shared breakpoints fail core devices.
- A new input method becomes a core platform requirement.

## Related Decisions

- [ADR-004: Information Architecture](./004-information-architecture.en.md)
- [ADR-008: Design Token First](./008-design-token-first.en.md)
- [ADR-010: Layout System](./010-layout-system.en.md)
