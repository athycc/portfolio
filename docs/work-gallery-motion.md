# Work gallery motion refinement

Reviewed the user-provided `Recording 2026-12-30 185114.mp4`, especially 1:34–1:48. The gallery introduces small images at different depths, drifts them laterally, changes their apparent size as the camera travels, and expands a selected image into a centered viewer. Exact source timing and internal libraries cannot be established from the recording.

## Applied with original code

- Preserved the existing site-wide text, page, section and footer motion, fonts, colors, original content and assets.
- Desktop still defaults to the one-project scroll sequence beside the interactive keyboard. Its handoff now eases through horizontal, vertical and depth movement, with separate text timing so titles do not overlap.
- Added an optional Gallery presentation beside Scroll and List on desktop. It uses the same layered image field as mobile, keeping the keyboard alongside it.
- Mobile remains a fullscreen image gallery without the keyboard. Native vertical scrolling drives forward/reverse depth; horizontal dragging pans the field without taking over page scrolling. Images remain unframed and clickable.
- Distributed distant images vertically and laterally instead of placing them on one vertical track. Pointer parallax is subtle and limited to a mouse; touch does not require hover.
- A selected original image expands into its detail viewer. Closing returns it toward its current position in the gallery and restores focus and scroll. The background field dims only while the viewer is open.
- Reduced motion uses the existing fully readable List presentation. Life's circular presentation and all 22 album images are unchanged. All 14 projects, filters, project links and technology connections remain.

## Differences from the reference

The reference fills its gallery with many photographs. This implementation uses Cath's 14 original project images without duplicating them or importing reference artwork. The default desktop layout remains paired with the skills keyboard, and the site's monochrome design is preserved. No reference source code, stamps, butterfly graphic or textures were copied.

## Validation

Build, targeted browser-test results, rendered captures and release details are recorded in the accompanying verification artifacts. Tests cover reverse scrolling, native touch panning, clicks and keyboard dismissal, image loading, focus/scroll restoration, category filters, project notes navigation, desktop keyboard pairing, viewport fit and reduced motion.
