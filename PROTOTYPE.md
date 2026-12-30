# Wonder, in the margins — initial scroll study

Historical prototype notes: the default route now contains the complete photo-led review preview. The study is retained separately; its earlier integration gate has been superseded by the user’s request to apply original content and follow the reference more closely.

Approved direction: 3 December 2026. Branch: `codex/wonder-in-the-margins`.

This is the isolated character-motion review, before applying the path to the full portfolio. Production is unchanged. The original 12-project dataset, links, and media remain in `site/` and `public/`. The new typed study data lives in `src/data/motion-study.ts`; it is not the final project migration.

## Run

`npm ci` → `npm run build` → `npm run preview` → http://127.0.0.1:4180/prototype/scroll-companion

`npm test` runs the prototype's Playwright tests. `npm run typecheck` checks TypeScript. The old static tests are retained as `test:legacy`, but their build expectations do not apply to the new Next export and were not rerun as redesign verification.

Next.js 16.5 / React 19.3 / TypeScript / Tailwind 4 / Framer Motion / GSAP ScrollTrigger / Playwright. Versions are pinned. Webpack is used because the local Turbopack child-process TCP connection is blocked on this host; the experimental worker-thread alternative is disabled by Next on this Node version. The successful build uses the supported webpack option.

## Motion contract

Seven stops: Hero → Introduction → Notice → Question → Make → Recent projects → Footer. Position, scale, rotation and the Make hop follow scroll progress and reverse when scrolling upward. Gentle bobbing is decorative. Mobile uses smaller scale and less tilt. Protected copy bounds are checked before the companion is painted; it is projected into a free margin when needed. At extremely short heights with no free area it becomes hidden so content remains readable. It never receives pointer events.

Reduced motion disables the travelling layer, bob, smooth scrolling and transitions, and displays a still character in each section's reserved slot. GSAP is loaded only for motion-enabled users. Framer Motion owns other component transitions; it does not compete for the companion's transforms.

This prototype deliberately omits the full loader, project routes/filters, contact form and About/Field notes. Those belong to the approved full-site plan after this motion review. The email button opens a draft only.

## Character

Saved project asset: `public/character/cath-cutout.png`. Built-in image editing was used for background extraction. It has genuine RGBA transparency; corner alpha is zero. The supplied seated pose, blue beret and yellow book remain. No new poses were generated. A distinct waving action needs a supplied waving pose. Inspect the cutout on paper, cobalt, sunflower and forest backgrounds in the study before approving it.

Final image-edit prompt:

> Use case: background-extraction. Edit target: supplied Cath character illustration. Remove ONLY the plain white background to genuine transparent alpha. Keep the exact same character design, silhouette, pose, blue beret, yellow book, pale cream body, ink outlines, facial features, detached black surprise marks, original colors and paper texture unchanged. Preserve white eye highlights and cream interior areas. No redrawing, reinterpretation, extra poses, shadows or added objects. Clean precise antialiased edges without white fringe. Maintain entire artwork with a little transparent padding.

The moodboard is not cropped into the site. Grain and underlines are original SVG/CSS marks. This study uses Georgia roman/italic plus system mono, with no external font requests. Final typography can be refined during the full layout pass.

## Preview privacy and security

The static export includes only the character and the two event photographs used in the study. Other original public media, including company dashboards and videos, is excluded from this isolated export but retained in source. The résumé is not uploaded. No phone number is published. Indexing is disabled. Exported inline hydration scripts receive per-page CSP hashes; no unsafe-inline script allowance is used.

## Verification

- Production export and strict TypeScript: passed.
- Playwright: 8/8, Chromium at 1280×900 and 360×800.
- Forward/reverse scroll, no copy overlap at seven stops, images, mailto link, keyboard skip link and reduced motion: passed.
- Mobile seven-stop test used 6× CPU slowdown. This is desktop Chromium emulation, not a physical low-end Android result.
- cua_repl: rendered cutout inspected on paper and companion displacement observed on scroll. Preview screenshots captured separately from source.
- Final portfolio Lighthouse, filters, contact form, project links, screen-reader and physical-device checks remain for the full implementation; prototype checks do not establish those results.

## Content migration next

Keep all 12 original projects. Add Community Platform (October 2026–present; development, deployment and QA) and InternHub (September 2026–present; full-stack development) from the supplied résumé. Confirmed links: https://www.awsc-alpha.cloud/ and https://github.com/athycc/internhub-frontend. Existing Exist internship dates match August 2026–present; the résumé does not include detailed Exist responsibilities, so retain only separately supplied supported facts.

TODO: new project screenshots and any missing outcomes; public-safe dashboard review; Field notes photos/writing (Almond, manga/manhwa, kalimba, photography); optional extra character poses; phone-free résumé derivative. Do not invent any of these inputs.
