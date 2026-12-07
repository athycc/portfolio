# Cath Notado — the desk portfolio

A single-page portfolio built with Next.js, TypeScript, Tailwind CSS, Motion and Three.js. The current design follows the December 7 Portfolio Design Guide and Catherine's subsequent corrections: top-centered navigation, a colorful 3D technology keyboard, enlarged image dialogs, and scroll-linked experience steps.

## Run locally

Requires Node.js 24 and npm. From this project directory:

```powershell
npm ci
npm run dev
```

Open http://127.0.0.1:4180. The development server refreshes changes automatically.

## Check the production build

```powershell
npm run build
npm test
npm run test:geometry
npm run preview
```

The build exports static files to `out/`. Playwright starts the preview server automatically if none is running. Tests cover Chromium at 1280 × 900, 768 × 1024 and a 360 × 800 touch-mobile profile. They do not certify physical-device compatibility. Historical tests for the previous design remain in the repository; the active suite is `tests/desk.spec.ts` plus `tests/responsive.spec.ts`. The responsive check also covers 390, 430, 844 (landscape), 1024, 1440 and 1920px widths.

## Deploy to a Vercel preview

Push `codex/desk-portfolio` to the connected GitHub repository to trigger its preview deployment, or run:

```powershell
npx vercel
```

Choose the existing cathportfolio project in Catherine's team. This creates a preview. After reviewing it, production publishing is a separate explicit action using `npx vercel --prod`. This task does not merge or replace production.

## Edit the content

- `src/data/portfolio.ts`: all 14 original/current projects, roles, tools, links, experience, credentials and résumé.
- `src/data/desk-content.ts`: approved intro, bio, Life paragraph and keyboard groups.
- `src/data/desk-photos.ts`: all 22 Drive photographs/graphics, captions and themes.
- `src/data/keyboard.ts`: retained technology-logo mappings.
- `src/components/keyboard-3d/model.ts`: vivid key palette, category layout and physical key positions.
- `src/components/keyboard-3d/geometry.ts`: shared beveled, tapered and dished cap geometry.
- `src/components/keyboard-3d/scene.ts`: PBT materials, physical chassis, studio lighting, camera and on-demand WebGL rendering.
- `src/app/desk.css`: responsive tokens, native keyboard fallback, theme and motion styling.
- `src/components/desk-*.tsx`, `skills-keyboard.tsx`, `experience-timeline.tsx`: main site components.
- `public/desk/`: optimized supplied imagery, cutouts and local technology icons.

Home sections: About/desk → work experience → projects and keyboard → Life → contact footer. All 14 projects also retain directly accessible project-note pages. The contact draft form remains at /contact.

Images open in native dialogs with Escape, previous/next controls in the Life gallery, and focus restoration. Desk objects support dragging and arrow-key movement (Shift moves faster). Keyboard click sound is enabled on key gestures, with a mute toggle; it never autoplays on page load. The theme follows the system initially and remembers an explicit choice. Reduced motion disables parallax, scroll-linked transforms and idle character motion.

Lastik remains pending: the official purchase/download action was blocked and the specimen-file download was declined. The preview currently uses Georgia. Once a properly licensed Lastik WOFF2 is provided, place it in `public/fonts/`, add an @font-face to desk.css, and set --display to Lastik with the existing serif fallback. No font specimen has been traced or reconstructed.

See QA.md for observed checks, TODO.md for remaining content gaps, and ASSETS.md for provenance. Temporary downloads, extracted PDF pages, recordings, browser profiles and test results are excluded from commits and deployment output.

The keyboard loads Three.js only near the Work section, shares cap/switch geometry, caps device-pixel ratio and stops rendering when idle or offscreen. Each native button follows its projected mesh so pointer, touch and assistive keyboard input share the same controls. “Use text controls” is always available; unsupported/lost WebGL automatically uses it. The enlarged view traps focus and closes with Escape. All 34 technologies and five existing categories are preserved.

Decorative arrow glyphs, scroll prompts and numbered section kickers are removed. Experience keeps its scroll-linked motion without the dashboard illustration; the original dashboard remains in its project. Life now has a rounded photo cloud with reversible depth-based parallax, hover/focus enlargement and native image dialogs.

Latest requested refinements: keys now filter projects by technology; project-tool buttons focus their matching keys. The category caption row is removed, hover lift/tilt and board parallax are stronger, and colors are more vivid. Life photos revolve in a depth-based ellipse, rotate while visible, reverse with scrolling and pause for hover/focus or open dialogs. The footer has no sunglasses; only the clipped pupils track a mouse. Its head and body stay fixed. The hero bio uses Catherine’s exact revised sentence.

The latest keycaps use brighter studio lighting, a restrained clearcoat and larger contrast-aware printed logos and labels. Selecting a project raises all matching technology keys; selecting a tool chip focuses its key, and capability chips such as P&L analysis reveal the project’s real stack. Writing links to Catherine’s AWS Builder article. Five existing project stacks include additions verified from her public LinkedIn listing; source notes are in ASSETS.md.

The current keyboard finish follows the dark product reference: obsidian #141619 enclosure, slate #434E54 plate, charcoal #2B3036 spacebar, plum-charcoal Escape key, and seven saturated jewel colors. Logo stamps are solid matte black; the control legends stay light gray. The dedicated charcoal scene uses soft overhead lighting, matte PBT grain and no emissive selection glow. Layout, cap positions, camera angle and all technology names are unchanged. To regenerate monochrome stamps from the retained original SVGs, run `node scripts/prepare-keyboard-ink.mjs`.

Latest requested refinements: the outer keyboard UI card and rectangular desk background are removed; the physical obsidian keyboard has a restrained glossy clearcoat. Keys play a short synthesized mechanical click on interaction, with mute support. The hero ID uses Cath and layered laminated-card styling; the note is yellow paper with an adhesive strip and curled corner. Mobile navigation uses a hamburger and hides the large header content after scrolling. The résumé opens through a View résumé button with hover/focus fill. Education, Scholarships and Certifications & credentials are separate disclosures, and all six volunteering roles retain Catherine’s supplied dates and bullets. Horizontal section dividers and footer Contact/Back to top labels are removed. Scroll reveals cover the page, hero words reveal in sequence, and the footer uses cursor-reactive particle typography inspired by the supplied December 7 recording. The Manila clock shows bold digital seconds without a dial icon. Reduced motion uses static readable text.

The latest motion pass removes visible desk instructions and the ID signature, centers Life text using a grid independent of animation transforms, adds hero word hover lifts, and applies reversible depth-based parallax to desk items, section introductions, background disclosures and footer layers. The physical keyboard swivels with page scroll, its projected controls follow the rotated keys, and a restrained blue halo sits beneath the case. Hover clicks respect mute and start only after a browser-authorized click/tap or the Enable hover sound control; passive hovering never queues blocked audio. The two corrected gallery captions identify AWS Student User Group Marketing Director and Speaker · She Who Builds the Cloud.
