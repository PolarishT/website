# Arrowless Signal Node Design

## Goal

Refine the centered Hero scroll control by removing the arrow and presenting it as a pure signal node.

## Interaction

- Keep the existing transparent 48 × 48 click target and four corner brackets.
- Replace the arrow and bottom-aligned signal point with one point centered in the control.
- At rest, show a restrained blue node so the control remains discoverable without reading as a conventional down arrow.
- On hover or keyboard focus, expand the blue center fill, pull the corner brackets inward, and pulse the node once.
- Preserve the existing localized accessible name, scroll target, focus outline, and reduced-motion behavior.

## Scope

Only the Hero scroll control markup, styles, and its focused regression test change. Hero layout, content, Signal Flow animation, navigation, and subsequent sections remain unchanged.

## Verification

- Confirm no arrow glyph is rendered inside the scroll control.
- Confirm the centered node changes visibly on hover.
- Run lint, type checking, unit tests, and the related Playwright regression suite.
