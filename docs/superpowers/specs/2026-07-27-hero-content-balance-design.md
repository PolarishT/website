# Hero Content Balance Design

## Goal

Reduce the perceived empty space above the Hero content without shortening the full-screen Hero or adding decorative content.

## Layout

- Preserve the current `calc(100svh - 5rem)` Hero layout height.
- On tablet and desktop viewports, move both Hero columns upward as one aligned composition.
- Use a responsive offset of approximately 32–48px so the adjustment remains subtle across viewport heights.
- Keep the current mobile position because vertical space is already constrained.
- Do not change copy, typography, Signal Flow dimensions, navigation, or the work-index action.

## Verification

- Confirm both columns receive the same vertical offset at tablet and desktop widths.
- Confirm the Hero still ends at the first viewport boundary.
- Confirm mobile layout has no upward transform.
- Run lint, type checking, unit tests, and the related Playwright regression suite.
