# Cath Notado — the desk portfolio

A single-page portfolio built with Next.js, TypeScript, Tailwind CSS and Motion. The current design follows the December 7 Portfolio Design Guide and Catherine's subsequent corrections: top-centered navigation, a colored 3D technology keyboard, enlarged image dialogs, and scroll-linked experience steps.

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
npm run preview
```

The build exports static files to `out/`. Playwright starts the preview server automatically if none is running. Tests cover Chromium at 1280 × 900, 768 × 1024 and a 360 × 800 touch-mobile profile. They do not certify physical-device compatibility. Historical tests for the previous design remain in the repository; the active suite is `tests/desk.spec.ts`.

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
- `src/data/keyboard.ts`: technology-logo mappings and keycap colors.
- `src/app/desk.css`: responsive tokens, 3D keycaps, theme and motion styling.
- `src/components/desk-*.tsx`, `skills-keyboard.tsx`, `experience-timeline.tsx`: main site components.
- `public/desk/`: optimized supplied imagery, cutouts and local technology icons.

Home sections: About/desk → work experience → projects and keyboard → Life → contact footer. All 14 projects also retain directly accessible project-note pages. The contact draft form remains at /contact.

Images open in native dialogs with Escape, previous/next controls in the Life gallery, and focus restoration. Desk objects support dragging and arrow-key movement (Shift moves faster). Keyboard sound is off by default. The theme follows the system initially and remembers an explicit choice. Reduced motion disables parallax, scroll-linked transforms and idle character motion.

Lastik remains pending: the official purchase/download action was blocked and the specimen-file download was declined. The preview currently uses Georgia. Once a properly licensed Lastik WOFF2 is provided, place it in `public/fonts/`, add an @font-face to desk.css, and set --display to Lastik with the existing serif fallback. No font specimen has been traced or reconstructed.

See QA.md for observed checks, TODO.md for remaining content gaps, and ASSETS.md for provenance. Temporary downloads, extracted PDF pages, recordings, browser profiles and test results are excluded from commits and deployment output.
