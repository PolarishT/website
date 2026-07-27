# Home Section Snap Design

## Goal

Create a gentle sectional rhythm between the Home work index and selected content while removing the redundant current-work block.

## Behavior

- Remove the complete `当前工作` / `Current work` section and its localized copy.
- Mark only the `三条主线` / `Three tracks` and `精选内容` / `Selected content` sections as snap targets.
- Use vertical `proximity` snapping so ordinary wheel, trackpad, touch, and keyboard scrolling remain free until a target is approached.
- Align each target to the viewport start while accounting for the persistent site header.
- Do not make the Hero or any later footer content a snap target.
- Disable scroll snapping when `prefers-reduced-motion: reduce` is active.

## Scope

The change is limited to Home section markup, Home copy, global scroll-snap styles, and focused component and browser regressions. Card layouts, content ordering, anchors, Signal Flow, and other routes remain unchanged.

## Verification

- Confirm the current-work heading and section are absent in both locales.
- Confirm exactly two Home sections expose snap alignment.
- Confirm the document uses `y proximity` snapping by default and disables it for reduced motion.
- Confirm the work-index anchor still reaches `#home-tracks-title`.
- Run lint, type checking, unit tests, and the related Playwright suite.
