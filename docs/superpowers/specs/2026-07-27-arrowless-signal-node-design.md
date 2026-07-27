# Minimal Hero Locator Design

## Goal

Refine the centered Hero scroll control by removing all internal symbols and presenting it as a minimal geometric locator.

## Interaction

- Keep the existing transparent 48 × 48 click target and four corner brackets.
- Remove both the arrow and the signal point; render no glyph inside the control.
- At rest, the four blue corner brackets provide the only visible affordance.
- On hover or keyboard focus, expand the blue center fill and pull the corner brackets inward.
- Preserve the existing localized accessible name, scroll target, focus outline, and reduced-motion behavior.

## Scope

Only the Hero scroll control markup, styles, and its focused regression test change. Hero layout, content, Signal Flow animation, navigation, and subsequent sections remain unchanged.

## Verification

- Confirm no arrow or signal-point element is rendered inside the scroll control.
- Confirm the geometric locator changes visibly on hover.
- Run lint, type checking, unit tests, and the related Playwright regression suite.
