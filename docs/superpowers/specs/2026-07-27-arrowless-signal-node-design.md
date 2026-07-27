# Hero Scroll Control Removal

## Goal

Remove the centered Hero scroll control completely so the Hero ends cleanly without a bottom-edge affordance.

## Interaction

- Remove the scroll-control link and all of its internal visual elements.
- Remove the associated corner, fill, arrow, signal-point, hover, focus, pulse, and reduced-motion styles.
- Do not leave an invisible click target or empty interactive element.
- Preserve the full-height Hero, primary Hero action, Signal Flow animation, and the work-index anchor target.

## Scope

Only the Hero scroll control markup, styles, localized control labels, and its focused regression tests change. Hero layout, content, primary action, Signal Flow animation, navigation, and subsequent sections remain unchanged.

## Verification

- Confirm no Hero scroll-control link or invisible click target is rendered.
- Confirm the Hero still fills the first viewport and the primary action still targets the work index.
- Run lint, type checking, unit tests, and the related Playwright regression suite.
