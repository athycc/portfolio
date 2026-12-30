# Approved desk portfolio

Source of truth: Portfolio Design Guide.pdf (December 7, 2026), with original screenshots in PORTFOLIO DESIGN.pdf. Catherine approved the implementation and the intro: “Hi, I’m Cath. I connect the dots between business, data, and code—turning ‘what if?’ into what works.”

## Accepted changes during implementation

- Main pill navigation is centered at the top and stays available while scrolling.
- The keyboard uses real Three.js geometry: tapered, beveled and dished PBT keycaps, a layered ivory enclosure, recessed plate, switch housings, vivid technology colors, surface-printed technology logos and a spacebar. It renders only on demand and falls back to native text controls. This is an explicit user-approved exception to the otherwise monochrome palette.
- Hero images open at full size in image-led dialogs, rather than text-only descriptions.
- The supplied 5.8-second recording shows pinned left context with right-hand entries moving beside a progress line. Experience now uses this reversible scroll pattern with the original résumé roles with text-only entries; the dashboard image was removed from this timeline at Catherine’s request and remains in its project.
- InternHub points to https://internhub-portal.vercel.app/ and uses Catherine's supplied dashboard screenshot; its repository remains available as a secondary resource.
- AWS Alpha points to https://www.awsc-alpha.cloud/ and uses an actual public-homepage screenshot.
- The cat cutout comes from Catherine's own Drive photograph, not the unrelated cat in the desk reference.
- Phone details remain private under Catherine's earlier explicit instruction.

## System

Neutral light/dark surfaces, serif display and neutral sans UI. Lastik is specified but unavailable for embedding; Georgia is the disclosed fallback. The red portrait, photographs, supplied objects and colored keyboard carry the color. Spacing is intentionally spacious; desktop Work uses two columns and mobile places the keyboard below the projects. All 14 projects and all 22 Drive assets remain reachable.

Motion uses transform and opacity, a shared cubic-bezier(.22,1,.36,1) easing, short interaction feedback and 500–800ms section entrances. Hero objects lift and tilt while dragged, carry momentum within their container and return to their resting angles. The native dialog layer always sits above navigation. The footer has no sunglasses. Only the clipped pupils follow a mouse with springs; the head and body remain still. Touch and reduced motion keep the pupils centered.

## Verification targets

1280 desktop, 768 tablet and 360 touch-mobile; keyboard navigation, constraints and focus return; project tools and actual links; image loading and lightboxes; remembered themes; live reduced-motion changes; mobile Lighthouse performance/accessibility. Exact Lastik rendering and physical Android hardware are not claimed.

Later refinements remove all decorative arrow glyphs, scroll prompts and numbered section kickers. The supplied Life recording was inspected: its drifting, overlapping photo cloud and enlarged focused photograph inform the revised Life stage. Photos use reversible depth-based drift and hover/focus enlargement over a static blurred backdrop; clicks and touch open a native lightbox. Reduced motion keeps the collage still.

Latest directions: the user’s exact hero bio is “Leading student tech communities by day; bouldering, exploring museums, and shooting photos on weekends.” Life uses a true revolving ellipse with depth, autonomous visible rotation, scroll-driven reversal and immediate keyboard-focus pausing. The keyboard now uses stronger colors and more prominent lift, tilt and board parallax. Selecting a key filters projects by that technology; selecting a project tool focuses its physical key. The category caption row is removed.
