# Homepage font and dial refinement

## Proposed changes
- Restore **Inter Tight**, the sans-serif font used immediately before the serif change, for the homepage title and supporting headline. Keep existing wording and silver-blue brand colours.
- Remove all outside connector lines, travelling line segments, and tiny labels surrounding the dial.
- Rebuild the dial as a compact, self-contained instrument: a stationary outer measurement ring, one smoothly rotating silver-blue arc, and a quiet inner boundary. Remove counter-rotating clutter and the moving crosshair.
- Keep the engineered **S** recognisable and perfectly centred. Give it a restrained draw-in and subtle travelling highlight rather than rotating the letter or adding toy-like objects. Preserve the header logo and browser icon.
- Balance the dial, title, supporting text, and buttons with clear spacing on narrow and wide screens.
- Preserve the existing pause setting and device reduced-motion support; the complete S and dial remain visible when animations are disabled.

## Scope and technical details
- Update the homepage and its decorative `DataDial` only, using existing semantic colour tokens and the shared `BrandMark`.
- Remove the homepage-only Instrument Serif stylesheet injection and serif overrides; reuse the existing Inter Tight font.
- Use CSS/SVG animation without extra services, requests, libraries, or cloud usage. This is decorative motion, not a live analysis or progress indicator.
- Leave account access, billing, credit deductions, analytics calculations, navigation, and backend behaviour unchanged.

## Verification
- Check the current 604 × 577 view, a wide desktop view, and a narrow phone view for fit, centring, and text overlap.
- Verify Inter Tight is the rendered headline font and that no external connector lines remain.
- Check rotation over time, pause/resume, persisted pause after reload, and device reduced-motion behaviour.
- Confirm the sample-data button still opens the existing workflow and that the preview has no new runtime or compilation errors.