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

## Stronger travel, keyboard clarity and album entry

The image field now advances 440 depth units per project instead of 300, with a larger sideways sweep based on each image's lane. Desktop Scroll also has a larger lateral/depth handoff. Neither presentation replaces the keyboard pairing, and reduced motion still uses List.

Key textures are 512px instead of 256px (2048px for the spacebar). Printed names are larger and bolder, with controlled wrapping. Rendering supersamples ordinary desktop displays and supports up to 2x density. The key faces have less glare, and an HTML hover/focus name gives a readable full technology name. The key layout, official logos and technology data are unchanged. Shadow maps update when geometry changes, and springs consume elapsed time in stable substeps to avoid lingering motion on slower GPUs. WebGL initialization waits until the intro finishes.

The About album link goes to `/life#photo-album`. Life opens its native photo-list disclosure and scrolls to all 22 photographs. Header navigation to `/life` keeps the circular presentation first and the list closed. List images open the existing centered viewer.

## Cursor tiles, pixel typography and the gallery finale

The bounded 2D tile field now displaces individual tiles away from the pointer, rotates their faces slightly and eases them back into their original cells. Its existing monochrome lighting, offscreen suspension, cell limits and reduced-motion/ambient-pause behavior remain. Dragging desk objects still uses the same native pointer path.

Original pixel typography uses a masked dither band that crosses each word as its ink resolves to solid text. It extends the existing heading/hover reveals to the intro, experience copy, project titles, writing, community and credential headings, Life introduction and contact links. The font, words and palette remain unchanged; decorative glyph copies are hidden from assistive technology. Without scripts or with reduced motion, the text remains solid and readable.

At the end of either project journey, the same 14 project nodes settle into the full List presentation. Completed gallery travel is reserved above the list so there is no scroll jump. Scrolling back across the boundary restores the original sequence or spatial gallery. The list enters with opacity only: translating the whole list produced an unwanted focus-scroll on touch browsers. Explicit List selection, project expanders, filtering, keyboard pairing and reduced-motion fallback remain available.

## Readability repair and stronger pixels

The writing metadata selector previously matched every descendant `span`, which applied 12px metadata styling and top margins inside the animated title. It now targets only the dedicated `.writing-meta` element. The visible source glyphs remain in normal text flow rather than relying on a hidden sizing copy. Paragraphs use `RevealCopy`, which keeps word boxes stationary while decorative pixels resolve. Letter scrambling was removed; hover, focus and touch replay the dither without changing any wording.

A full-word coarse pixel layer and a 50% traveling dither band make the effect more visible. Shared pixel duration is 900ms. Coverage includes project summaries/notes, experience and volunteering bullets, community and education copy, Life text and form labels. Decorative copies remain hidden from assistive technology, controls retain stable names, and script-free/reduced-motion states retain solid text.

Touch tiles now share the mouse displacement path through passive touch listeners. A 650ms release hold makes quick taps visible before returning to the grid. Touchmove continues updating the field during native page scrolling; no scrolling gesture is captured or cancelled. Grid poses survive same-grid viewport resizes instead of resetting whenever the browser chrome changes size.
