# Wonder prototype — 3 December 2026

The current redesign branch exports an isolated motion study, not the finished portfolio. Production export and TypeScript checks pass. Playwright passed 8/8 in Chromium at 1280×900 and 360×800, covering forward/reverse movement, all seven stop clearances, click-through behavior, image loading, email action, keyboard skip link and reduced motion. The mobile seven-stop test uses 6× CPU slowdown; it is not physical Android verification. Desktop/mobile screenshots are kept outside committed source. cua_repl inspected the paper-background character and scroll displacement. No full-portfolio Lighthouse, filters or contact-form result is claimed for this prototype. See PROTOTYPE.md.

The checks below refer to the previous static PM layout and remain historical.

---

# Requested card/case-study revision

- Removed the extra Edukasyon.ph featured card and case-study record; retained its existing internship experience.
- Kept all 12 original projects and their links/media. Featured work now contains Mega Manila, South Summit, and SYNC.
- Filled every Goal from existing summaries and contribution notes, without adding new achievements, metrics, or tools.
- Removed Team & stakeholders, Timeline, and What I’d do differently from every case study and its data.
- Current case-study sections: Goal, My role, Tools, How I ran it, Risks & fixes, Result.
- Placeholder inventory now covers internship availability/arrangement, the hosted PDF path, and unresolved risks/fixes only.

Current revision checks: npm test passed 9/9 (including the static build), diff checks passed, and all 12 project views were exercised through cua_repl. Each displayed a filled Goal and exactly Goal, My role, Tools, How I ran it, Risks & fixes, Result. Featured IDs were mega/south/sync; no Edukasyon card was present.

---

# Historical Part A verification

The following results describe the earlier four-featured-card/nine-section layout and are retained for provenance.

# Part A verification — 26 October 2026 (Asia/Manila)

Scope: approved PM internship layout on feature/pm-layout-and-motion. Part B motion requires a separate approval. This report supersedes the old carousel QA; historical evidence remains in Git at 37dcc42.

## Automated checks — passed

- npm test: 9/9 passed.
- npm run build: passed, static output in dist/.
- Every maintained native JavaScript module parses.
- All 12 projects, unique IDs, HTTPS links, archived folders, contribution boundaries, and existing factual résumé corrections remain.
- The initial generated HTML contains every project before JavaScript runs.
- Filter mapping/order preserves all projects and supports multi-category event/web entries.
- Power BI uses the Power BI image, without the Financial demo. Financial retains its own artwork/demo. Original website inset artwork remains.
- Every case-study record supplies facts or explicit placeholders for the required sections. Edukasyon remains a separate experience case; 280K remains a target, not an achieved result.
- Local image/video paths exist. The OG PNG is 1200×630.
- The built page has no phone link, old text résumé, or unresolved build tokens. The original PDF fallback works; hosted PDF configuration rejects missing or out-of-tree files.
- No runtime dependencies were added; restricted script/frame/object policies remain.

## In-app browser checks — passed

Browser: managed in-app browser via cua_repl, on Windows. Exact CSS viewport harnesses were used to avoid the desktop capture surface's DPI scaling. These are browser viewport checks, not physical-device tests.

| Viewport | All work columns | Projects | Horizontal overflow |
| --- | --- | --- | --- |
| 360px | 1 | 12 | None |
| 768px | 2 | 12 | None |
| 1280px | 3 | 12 | None |

- All six filters: All 12, Projects & Events 3, Web & QA 4, Data & Analytics 2, Automation & AI 2, Other 4. Selected state and live counts update.
- All 13 case-study views (12 projects + Edukasyon experience) open with all nine requested sections.
- Power BI shows the correct dashboard image. Financial shows /videos/financial-looker.mp4 with /projects/archive/financial.webp as its poster.
- Escape closes dialogs and returns focus to the opening project. Exact scroll restoration was reproduced and fixed, then verified with identical before/after scroll positions.
- Mobile navigation opens, closes, updates the anchor, and focuses the destination heading. Browse all 12 projects moves directly to the grid heading beneath the sticky header.
- About photos advance 1→2→3 and reverse 3→2, with one visible image and a matching announced status.
- Required contact fields and email type reject invalid input; the invalid form keeps focus on the first missing field. Copy email reports success. No email was sent.
- Résumé dialog opens, contains all 12 project summaries and the original PDF link, and has no phone/text-download link.
- The desktop hero video was observed playing with duration 67.55 seconds, muted=true, paused=false, and the correct Mega Manila poster.
- No broken loaded images were observed.

## Lighthouse

Lighthouse 13.5.0 / Headless Chrome 155. Mobile uses the default simulated mobile/network/CPU profile; desktop uses --preset=desktop. Local runs use the same preview server and cold-run conditions. Performance varies with host load.

| Local preview | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| Previous layout baseline | 67 | 100 | 100 | 100 |
| Completed Part A, mobile | 86 | 100 | 100 | 100 |
| Completed Part A, desktop | 100 | 100 | 100 | 100 |

Mobile final measured FCP 1.7s, LCP 3.9s, TBT 60ms, speed index 3.3s. Performance exceeds the baseline; mobile remains below the 90+ target. Self-hosting the existing font, trimming CSS, removing repeated forced-layout reads and obsolete scenes, rendering project cards at build time, and lazy-rendering the hidden résumé improved startup without adding dependencies.

Raw Lighthouse JSON and desktop/mobile screenshots are stored outside the repository in the task evidence directory. Temporary QA files are not committed or deployed.

## Hosted Vercel preview audit

At code revision 5735c6f, the public Vercel preview measured mobile performance 91, accessibility 100, best practices 92, and SEO 69. The SEO deduction is Vercel's preview-only x-robots-tag: noindex. The best-practices deduction is the injected Vercel feedback toolbar blocked by the site's existing script-src self policy. These are preview-platform conditions; the portfolio's CSP was not weakened and preview indexing was not enabled. The local production-equivalent page scored 100 for accessibility, best practices, and SEO.

The subsequent nav correction uses a height-based observation band rooted in the portfolio document, refreshes tracking on resize, and updates the current link immediately on internal anchor activation. It corrects the stuck active-link state seen at desktop sizes. Native keyboard navigation and live media were checked on the hosted preview.

## Release boundaries

- Vercel preview is built from the feature branch; production remains the approved main branch while Part A is reviewed.
- Availability, work arrangement, hosted PDF path, and missing case-study facts are listed in PLACEHOLDERS.md.
- The mailto workflow still requires a configured email application; no server sends messages. Valid-draft handoff was reviewed in the existing code; no outgoing email was sent.
- Reduced-motion branches and CSS were reviewed in source. An OS-level preference toggle and physical mobile devices were not tested in this run.
- Lighthouse and these targeted checks are not a full accessibility certification or a claim of real-device coverage.
