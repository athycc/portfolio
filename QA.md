# Desk portfolio QA — December 7, 2026

## Scope

Preview branch codex/desk-portfolio, draft PR #21. Production/main is not merged or replaced. The current app is a Next.js static export; the project dashboard's older framework label is overridden by vercel.json.

## Current implementation

- All 14 project records and case routes, all 22 supplied Drive assets, real project links and the phone-free résumé remain available.
- The technology keyboard uses actual Three.js geometry for tapered walls, bevels, concave tops, switch housings and a layered chassis. It retains all 34 technologies in their original category order.
- Local logo textures are printed onto the dished surfaces. The camera uses a controlled orthographic view and slight pointer parallax. PBR materials, procedural plastic grain and shadow maps provide depth.
- Three.js loads only near the keyboard. Geometry is shared, DPR is bounded, and rendering stops when settled or offscreen. Native projected buttons provide pointer, touch, roving keyboard focus and Enter/Space input. Text controls work without WebGL and after context loss. Sound starts muted.
- The enlarged view traps focus, closes with Escape and restores focus. Light/dark themes and live reduced-motion changes remain supported.
- Experience keeps reversible scroll motion and pinned desktop context. Its dashboard image is removed; the original artwork remains in its own project.
- Life uses the supplied recording’s revolving photo cloud with a true elliptical path, depth, autonomous visible rotation, scroll reversal and enlarged hover/focus preview. Click/touch opens a native lightbox. All 22 assets remain in the filterable album.
- Decorative arrow glyphs, emoji, scroll prompts, section ordinals and project ordinals are absent from the active page.

## Build and tests

npm run build passes and exports all 20 static routes. TypeScript strict checking passes. The repository has no separate ESLint configuration; formatting and compiler checks are used, without adding an unrelated lint dependency.

npm run test:geometry passes 2/2 tests. They measure real mesh vertices to verify taper, bevel height, concavity and consistent spacebar thickness.

The expanded Playwright suite has 45 journeys across 1280×900 desktop, 768×1024 tablet and 360×800 touch-mobile. It covers bounded pointer/touch dragging, loaded image dialogs and focus restoration, all project routes and filters, key/tool connections, logo loading, actual mesh press travel, native key navigation, enlarged view, native mobile key taps, forced WebGL-unavailable fallback, Life scroll reversal, gallery navigation, remembered theme, reduced motion, private contact details and encoded mailto draft validation. No email was sent.

An intermediate full run passed 37/39 and identified two hero-overlap regressions after the decorative caption was removed. The spacing was corrected; the focused hero regression then passed at all three sizes. The final complete run is recorded below.

## Lighthouse history

Earlier deployed code b6bec7d measured Performance 93 / Accessibility 92. After label, contrast and obscured-target corrections, code 35d1032 measured Performance 82 / Accessibility 100. Its audit-host CPU benchmark was 938 versus 1819.5 previously, so the performance scores are not directly comparable. These historical scores do not certify the new 3D build; its audit is recorded below.

## Evidence and limits

Rendered screenshots, user recordings, extracted PDF pages, downloaded originals, audit JSON and temporary tools remain outside Git. ASSETS.md records provenance. Tests use emulated Chromium and do not certify physical Android/iOS hardware, GPU frame rate on a low-end device, external mail-client behavior or authenticated InternHub workflows.

Lastik is pending; Georgia is the disclosed fallback. No licensed font download or purchase was completed, and specimen glyphs were not reconstructed.

## Latest requested changes

The hero bio uses Catherine’s exact revised sentence. The footer head is fixed, sunglasses are removed, and only bounded pupil layers track the cursor. The rotating Life path pauses for interaction and reduced motion. The vivid 3D keyboard now filters projects by technology in both directions, has stronger hover lift/tilt, and no category caption row. Native focus is retained when a project-tool button reveals its matching key.

The 0e4cdaa deployed mobile Lighthouse audit measured Performance 76 / Accessibility 100, FCP 1.5s, LCP 1.5s, TBT 1150ms, CLS 0, Speed Index 2.1s, with audit-host benchmark 571. Three.js was absent from initial network requests; its scene remains deferred. The 90 performance target is not verified.

A later full run reached two browser-startup crashes before the final mobile cases; trace evidence says browserContext.newPage: Target crashed. This was not an application assertion. The renderer now explicitly releases its WebGL context when destroyed. Focused checks cover the subsequently changed features and are recorded below.

## Final focused results

After the requested updates, all 15 changed-feature checks passed across desktop, tablet and mobile (12 in the first focused run; the three scroll-reversal checks passed after replacing brittle serialized-matrix equality with actual travel and return within 4px of native scroll rounding). The checks cover the exact new bio layout, fixed head and pupil movement, revolving photos and focus pause, real image popups, technology filtering and matching-key focus. Build and strict TypeScript pass; mesh tests pass 2/2. The full suite’s last infrastructure crashes are disclosed above, rather than reported as a clean 45/45 run.

The final vivid-keyboard regression also passes: actual key travel, enlarged view, native key navigation, selected-state feedback, text fallback, WebGL reinitialization and page-width containment (desktop, 17.2 seconds). Rendered screenshots were captured. The current application code was pushed at 26e467e8985919badd2b77f1beb1e42402b71e5c.

## Brighter keycaps, raised tools and writing follow-up

The final build and strict TypeScript pass for all 20 routes; changed code passes Prettier and geometry tests pass 2/2. Twelve focused existing journeys passed across desktop, tablet and mobile for hero clearance, physical key travel/enlarged view, technology filtering and unsupported-WebGL controls. The added responsive journey caught and resolved hero centering under reduced motion and a community-photo overlap at 844px. It now passes at 360×800, 390×844, 430×932, 768×1024, 844×390, 1024×768, 1280×900, 1440×900 and 1920×1080: no horizontal page overflow, no resting photo/headline collision and no projected-key clipping. It verifies actual Power BI mesh lift above 0.25 units after selecting P&L analysis, and captures desktop/mobile evidence. A separate article/data journey passes for the Writing link, Mega Manila resource link and verified CapyCademy tools.

The final rendered keyboard was visually checked after adjusting clearcoat, studio reflections, saturated key colors and larger printed logos/labels. Raised selection persists while hovering another key. Existing performance audit limits above remain; no new 90+ performance claim is made. Public LinkedIn indexing was available, while direct profile access required sign-in. Only verified stack additions were applied; provenance is in ASSETS.md.

After the final material/camera refinement, the two new journeys passed again and the full real-3D interaction journey passed on touch-mobile (20.9 seconds), including depressed mesh travel, enlarged view, keyboard focus, fallback recovery and native taps. These are emulated-browser checks, not certification of every physical device.

## Centered school-acknowledgment photo popup

Corrected the desk and Life captions to identify the photo as RTU’s acknowledgment of AWS Student Builder Group Alpha. Desk details now have explicit viewport centering and centered content, a fitted image area, compact mobile height, and a circular close control. The page is scroll-locked only while this dialog is open; Escape, close and backdrop dismissal restore normal scrolling and focus. No scrollbar was simply hidden over inaccessible content.

Build and TypeScript pass (20 static routes). All six focused Playwright cases passed across desktop, tablet and touch-mobile, including 844×390 landscape and 360×480 short-screen checks. The checks verify a loaded photo, centered bounds, no inner overflow, corrected description, Escape dismissal, restored focus and restored page scrolling; the existing draggable-object/image-dialog journey also passes. Desktop and mobile screenshots were visually inspected and saved outside Git.

## Obsidian and jewel-tone keyboard finish

The housing now uses #141619 matte obsidian with a #434E54 slate plate, #2B3036 spacebar and #2A1E26 Escape cap. The 34 technology caps use the requested seven jewel colors. Original local SVG geometry is rendered as solid #181A1D ink stamps; all labels and physical key coordinates remain unchanged. Control legends are #CDD2D8. Clearcoat and emissive selection feedback are removed. A matte charcoal desk and softer overhead/fill lighting replace the transparent scene. Physical lift, press, hover, filtering, camera angle and native accessibility controls remain. The selected tool description now stays stable while filtered-project reflow triggers other pointer hover events.

Build/strict TypeScript and changed-code Prettier pass; mesh tests pass 2/2. The nine-case desktop/tablet/mobile interaction run passed eight cases and caught the desktop fallback feedback issue; it was corrected. The final four-case run passes the real 3D interaction journey, desktop WebGL-unavailable fallback, selected mesh lift and page containment at all nine responsive sizes, and article/data preservation. Earlier in this finish update, physical key travel/enlarged view, touch, fallback and technology filtering passed on tablet and mobile. Final rendered screenshots were visually inspected after the lighting refinement and saved outside Git. No new Lighthouse or physical-device claim is made.

## Combined desk, motion, navigation and background refinements

All requested changes are applied in the current source: frameless transparent keyboard stage; glossy jewel-tone cap materials; gesture-only mechanical click audio and mute; Cath-only laminated ID and yellow sticky-note treatment; no footer Contact/Back to top labels; separate Education, Scholarships and Certifications & credentials disclosures; six volunteering entries with Catherine’s supplied dates and exact bullets; View résumé hover/focus button; mobile hamburger navigation with the large header hidden after scrolling; horizontal section rules removed; shared scroll reveals and masked intro words; particle footer typography that repels around the pointer and reforms, based on the supplied 8.77-second December 7 recording; analog/digital Manila clock with live seconds.

Build/strict TypeScript and changed-code Prettier pass. Six new behavior checks passed on desktop/mobile with two expected profile-specific skips: content/disclosure separation, résumé hover, mobile menu/Escape/scroll behavior, actual Web Audio source creation and mute, particle displacement/reformation and reduced-motion fallback. Six additional checks passed for the intro and resting object clearance on desktop/tablet/mobile, the fixed character with moving pupils, real 3D press/enlarged/fallback behavior, and nine responsive widths from 360 to 1920px including landscape. The particle check passed again after matching canvas letter spacing to the source heading. Screenshots and reference-video frames remain outside Git. Prior Lighthouse and physical-device limitations remain unchanged.

## Hover, rotation, glow and centering corrections

Removed the visible desk helper copy, ID signature and clock dial; the remaining time is bold. Hero words have reduced-motion-aware hover lifts. Keyboard hover sounds use the existing mechanical click graph and mute state, with audio primed by the first trusted click/key gesture or the Enable hover sound control. Blocked pre-gesture hovers do not queue audio. The Three.js board now interpolates yaw, pitch and roll from actual project-section scroll progress, with a restrained blue floor halo. Native hit regions are projected from key corners at the current pose/zoom. SectionMotion applies real depth-based scroll translation to page layers, independently of the reveal transition. Life text is centered with grid layout so motion transforms cannot displace its center. Gallery captions/alt text identify the Marketing Director of AWS Student User Group and Speaker · She Who Builds the Cloud, using Catherine’s correction.

Build, strict TypeScript and changed-code Prettier pass. Geometry checks pass 2/2. New desktop checks passed for headline hover, actual scroll parallax, hover-created audio sources and mute, real mesh scroll rotation and working projected controls. Life center and caption checks pass on desktop and mobile after replacing transform-based centering with a layout grid; three pointer-only cases are intentionally skipped on mobile. The nine-width containment and selected-key-lift journey plus article preservation check pass again (2/2). Screenshots were saved outside Git. Physical-device and previous Lighthouse limits remain unchanged.


## Unobscured keycaps, hover-only RGB and favicon

Removed the legacy skill-key class from native 3D hit targets: its higher-specificity dark-theme CSS had painted opaque black button faces over the actual colored cap meshes. Native targets are now transparent in light/dark, hover, focus and selected states; fallback controls retain their own styling. Removed the Life title radial veil and procedural keyboard floor halo. RGB emissive feedback is applied only to the hovered/focused physical cap, and clears on leave/blur. Existing lift, keypress, sound and scroll rotation remain.

Build and strict TypeScript pass for 20 routes; geometry checks pass 2/2. Four focused desktop/touch-mobile checks pass for unobscured controls in both themes, hover emissive isolation, centered Life without its veil, corrected captions, and the served PNG favicon. Desktop/mobile screenshots were captured; the dark desktop keyboard and Life screenshots were visually inspected. These are emulated-browser checks, not physical-device certification.


## Hover glow below the keycaps

Replaced cap-surface RGB emission with a soft additive rim on the switch plate at y=0.535, below the keycaps. Only the hovered/focused key has this rim; tops and printed logos have zero emissive color, and there is no keyboard-floor glow. Shared square/spacebar textures and geometry are disposed with the scene. Build/strict TypeScript pass. The two desktop/touch-mobile rendering checks pass, including both themes, unchanged transparent hit targets, hover leave clearing, favicon delivery, and actual underglow height below the cap with zero face emission. The dark hover screenshot was visually inspected.


## Scroll-idle header and cleaner keyboard controls

The native page scrollbar is hidden with scrollbar-width and WebKit scrollbar styling; wheel, touch and keyboard scrolling remain enabled. The header hides during scroll events and reappears 220ms after the final event, retaining the mobile hamburger and Escape behavior. Hiding changes visibility and opacity without shifting the focus target or closing an open menu. The visible keyboard help/status footer is removed. Keyboard instructions and project/tool announcements remain screen-reader-only; the mute control is now a compact speaker icon beside the view controls.

Build and strict TypeScript pass. The final desktop/mobile navigation and scroll-idle run passed 3 cases, with the desktop-only exclusion of the mobile hamburger case. Both mechanical-click/mute journeys also passed during the focused validation. Tests check repeated wheel scrolling, the hidden header during motion, its return at idle, working mobile menu, hidden native scrollbar, removed footer and compact sound control. Screenshots are outside Git. No physical-device certification is claimed.


## Mobile scroll and touch animation corrections

On phone layouts the keyboard now rotates over its own viewport crossing, rather than the preceding desktop project-list range. Loading reserves the same scene height as the finished 3D keyboard, preventing the taller text fallback from shifting later scroll sections. The headline has a touch-press response, footer particles respond to native touch impulses and settle after release, and the character pupils follow touch as well as a mouse. Decorative headline words stay out of the Tab sequence. Reduced motion still disables the motion paths and particle canvas.

The build and strict TypeScript pass for all 20 static routes. Phone-profile checks pass for visible keyboard rotation/reduced motion, real touch headline press/release, native touch particle displacement/reformation, delayed keyboard loading without changing later section offsets, experience motion, and Life scroll travel/reversal/photo opening. The Life reversal test now focuses its pause control with preventScroll so browser focus scrolling cannot change the first sampled scroll position; the existing less-than-4px reversal assertion is retained. Mobile keyboard screenshot was visually inspected. These are emulated Android-browser checks, not physical-device certification.


## Centered Life album without a side scrollbar

The native Life photo dialog now has explicit viewport centering and a bounded flex/grid layout. Its full image uses contain sizing within the remaining space above the caption and navigation, so removing the scrollbar does not clip the controls. The background page is scroll-locked only while the album is open; Escape restores the opener focus and original scrolling. The same viewer serves the orbit and all 22 album images.

Build and strict TypeScript pass for 20 routes. Desktop/mobile checks verify centering, loaded photos, no inner overflow, reachable Previous/Next controls, navigation, Escape/focus restoration and page scroll restoration at 1280x900, 844x390, 360x480 and 360x800. The desktop viewer screenshot was visually inspected. Evidence is outside Git.

## Mobile project gallery and automatic footer motion

Phone project cards now use larger framed previews and alternating shallow 3D turns driven by native scroll position. All 14 projects, original images, links, filters and tool-to-keyboard selection remain. Open details stay level; reduced motion removes the perspective animation. Desktop layout is unchanged. The existing passive scroll/requestAnimationFrame loop measures stable wrapper slots to avoid transform feedback.

The mobile footer assembles its existing particle heading on entry and ripples with actual scrolling, without requiring hover or a tap. Touch and desktop pointer interaction remain. Rendering settles and pauses offscreen; reduced motion keeps readable static text. Mobile typography fits on two lines.

Build and strict TypeScript pass for all 20 static routes. Both new mobile journeys pass: automatic particle displacement/reformation and scroll response; gallery turns, 14 projects, filtering, Financial Dashboard tool selection, no page overflow and reduced motion. Desktop particle-pointer and all-14-project/link regression journeys pass. The existing sound expectation was corrected to the approved enabled default and still verifies muting. Final phone screenshots were visually inspected and remain outside Git. These are browser-emulation checks, not physical-device or new Lighthouse certification.


## Curved mobile gallery wall and footer touch recheck

Replaced the phone's stacked turning cards with an original CSS 3D gallery room: framed landscape artwork is mounted around a curved wall, while native vertical scrolling rotates the shared view through all 14 projects. Each project advances the camera by 28 degrees; reversing the scroll reverses the pose. Multiple neighboring prints remain visible. Persistent Gallery/List controls, Previous/Next and arrow-key navigation provide alternate routes. Opening a print presents its full image, existing description, links and tools in a centered native dialog. Tool selection closes the dialog and focuses the matching physical keyboard key. Desktop retains its original list. Reduced motion uses the readable List presentation. No new rendering dependency was added.

The mobile footer now starts its assembly when most of the heading is visible, sustains a longer ripple during scrolling and clears synthetic hover coordinates during phone scrolling. Its existing touch impulses, settling and reduced-motion text fallback remain.

Build and strict TypeScript pass for 20 static routes. The final four-case phone run passes native-touch wall rotation, greater-than-25-degree camera movement per project and exact reversal; three or more visible neighboring prints; all 14 projects including the final Sumobot; dialogs, filters and Financial Dashboard tool-to-keyboard focus; no page overflow; native-touch footer animation/settling under 4x CPU throttling; and responsive controls/dialogs at 390x844, 360x480, 430x932 and 768x1024 with the desktop list retained at 844x390 and 1280x900. The all-project keyboard journey explicitly scrolls the lazily loaded keyboard into view before checking its lit keys. Desktop all-project routes and mouse-particle regressions also passed in the preceding run. Final wall and footer screenshots were visually inspected and are outside Git. No physical-device or new Lighthouse score claim is made.


## Larger walkthrough artwork and curtain navigation

Phone gallery frames are now 300x194 world-space pixels, with a tested projected center width greater than 220px at 360px. The room is capped at 680px and centers in taller viewports; captions sit closer to the artwork. Native scroll now drives a 36-degree turn per project plus reversible forward/back and lateral camera travel. The existing full images remain contained inside their frames. All 14 projects, filters, List mode, full-image dialogs, links and keyboard tool selection remain. Room layers stay behind the caption surface.

An original transform-only slanted curtain wipe, implemented with the installed Framer Motion, covers internal page navigation and home section links. It waits for the incoming section to mount, then restores focus and reveals it. Downloads, external links, modified clicks and the skip link retain their normal behavior. Reduced motion bypasses curtains and uses the static List presentation. Section headings and text have coordinated, staggered reveals on the home page and case-study pages. Native project dialogs close cleanly when opening project notes, restoring page scrolling.

Build and strict TypeScript pass for all 20 static routes. The final five-case mobile run passes larger artwork and reduced empty space, real touch rotation and reversible dolly/strafe movement, all projects and filters, responsive frame/control containment from short phones through tablet and desktop widths, native-touch footer motion under 4x CPU throttling, page/section navigation and browser Back, reduced motion, and gallery-dialog-to-project-note navigation without a scroll lock. Desktop page/section transition navigation also passed in the preceding two-profile run. The original section-position assertion now compares against the existing 105px/86px scroll padding instead of assuming a zero-offset anchor. Final gallery screenshots were visually inspected and are outside Git. The caption background received a final cosmetic layer correction after that run. No new Lighthouse or physical-device certification is claimed.


## Walking corridor with clickable side-wall projects

The mobile gallery now places alternating projects on fixed left and right walls around a central aisle. The camera translates forward with native scroll; the paintings keep their wall angles and depth positions. Floor, ceiling and the distant end of the room establish the corridor. Upcoming projects appear farther along the walls, while passed paintings leave the view. Every framed image opens its own full-image project dialog. Closing a dialog explicitly restores the walking scroll position and focus without scrolling a transformed painting into a new position. The List fallback, all 14 projects, filters, tool selection, page curtains and desktop presentation remain.

Build and strict TypeScript pass. The final three-case mobile run passes actual touch taps on the right-wall InternHub image and left-wall SYNC image, the correct full-image dialogs, return position within 2px, fixed wall transforms during forward camera movement, native touch scrolling, exact travel reversal, all 14 projects and filtering, tool-to-keyboard focus, responsive frame/control containment at 390x844, 360x480, 430x932 and 768x1024, desktop list preservation at 844x390 and 1280x900, and gallery-dialog-to-project-page navigation with scroll restoration. The rendered corridor screenshot was inspected and remains outside Git. Native touch coordinates are used for the transformed paintings so the test follows a visitor tap rather than an automation scroll-into-view operation. Prior device and Lighthouse limits remain unchanged.


## Full-screen mobile walking gallery and desktop-only keyboard

The mobile corridor now fills 100dvh with its sticky camera at the viewport top. The former title, role, summary and View project panel has been removed; visitors open details by tapping either wall image. Compact Previous/Next and collection position controls remain over the room for accessible navigation. All 14 artworks, filters, image dialogs, reduced-motion List fallback and route curtains remain.

The 3D skills keyboard mounts only at widths of 1024px and above. Smaller layouts use the full work column, request no keyboard logo textures, and keep project tool filtering without attempting to focus an absent key. Breakpoint changes unmount the scene through its existing cleanup.

Production build (20 routes), strict TypeScript and formatting pass. Mobile checks cover native taps on left/right wall images, touch-scroll forward/reverse movement, modal close scroll restoration, technology filters, route transitions and reduced-motion fallback. Full-screen geometry, modal access and no horizontal overflow pass at 390x844, 360x480, 430x932, 768x1024, 844x390 and 1280x900; keyboard absence below 1024px and presence on desktop are checked. Desktop all-project links and both directions of keyboard/project filtering pass. These are browser emulation checks; no new physical-device or Lighthouse claim.


## Desktop single-project scroll sequence

At 1024px and above, Work presents one project at a time in a pinned sequence beside the larger 3D keyboard. Native forward/reverse scroll changes the current project and highlights its tools. Previous/Next and the List presentation provide alternate navigation. Inactive exhibits are inert and hidden from assistive technology; reduced motion restores the complete static list. The existing full-screen phone corridor and desktop-only keyboard breakpoint remain.

The keyboard uses a wider column, a taller scene and camera framing that accounts for its motion range. It rotates, tilts and gently lifts over each project step; projected DOM key controls continue to follow the rendered meshes. All 14 projects, case-study links, data, artwork and filters are retained. Production build and strict TypeScript pass for all 20 routes, and mobile gallery tap/filter and six-viewport regression journeys pass. Evidence remains outside Git.

Desktop sequence verification passes for native wheel and Previous/Next navigation, all 14 projects, one visible exhibit, automatic matching-key highlights, project expansion, two-way TypeScript filtering, scroll reversal, enlarged rendered key width, projected hit targets throughout the movement range, and the reduced-motion static list. The final desktop screenshot was visually reviewed. The software WebGL profile requires up to 15 seconds for settled-position checks; these results are browser emulation, not physical-device or Lighthouse certification.
