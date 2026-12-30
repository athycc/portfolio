# Portfolio name-search audit and fixes

Branch: `fix/portfolio-name-search`, based on production commit `16a384fc8c94f8c159e864a130785c961db28dde`. Production deployment is **not authorized** for this task. The attached skill was copied byte-for-byte to `.agents/skills/portfolio-seo/SKILL.md` (SHA256 `F7F5D282E02BE0AFEC0C4D5CFCB54F7FAE17DBE01047B129B8E1F6D037B38563`).

Three subagents audited indexing/crawling, content/schema and UI QA read-only in parallel; root audited performance/accessibility. Root owns all source edits. A fresh subagent then reviewed the diff and independently executed the skill's Verify section without writing any source changes.

## Combined findings, ordered by severity

| Priority | Finding | Resolution / status |
| --- | --- | --- |
| P1 | Full name absent from visible Home text; Home title/description omit the requested full-name identity and school. | Added the factual line “Catherine Notado · Quezon City, Philippines” beside the existing hero copy. Existing headline, intro and bio remain verbatim. Exact requested title, factual description, author and consistent social titles now identify Catherine/Cath. |
| P2 | JSON-LD lacks a WebSite and several requested Person facts. | Added linked WebSite, ProfilePage and Person entities with stable production IDs, full name/alias, visible ID portrait, current-student affiliation, city/country only, existing focus areas and supplied profile links. No `alumniOf`, employment claims, phone or street address added. |
| P2 | InternHub's secondary repository CTA returns a public 404. | Removed only `https://github.com/athycc/internhub-frontend` and its secondary CTA label. The live app and project remain. Owner must provide a working public repository URL if that link should return. The repository may be private or missing; no replacement was guessed. |
| P2 | Three 11px fallback technology labels are below 4.5:1 contrast. | Cobalt/ink 3.21:1, crimson/ink 4.04:1 and violet/ink 3.62:1 were corroborated by computed styles. Use white labels on cobalt/violet and black on crimson; retain the other colors, geometry, layout and logo assets. Shared ink also improves the printed 3D labels; physical lighting contrast is not guaranteed by CSS ratios. |
| P2, owner input | Exist Software Labs exposes only “Marketing internship at Exist Software Labs Inc.” | Left unchanged. The richer dormant source claims are deliberately masked and have not been treated as verified facts. Owner must supply real responsibilities, tools and outcomes; do not fabricate detail. |
| P2, performance risk | Current motion/WebGL may delay rendering on slow devices. | Existing prior 4×-CPU emulation recorded mobile Home LCP 5.27s and expensive software-rendered Work frames. These are historical local profiles, not current field Core Web Vitals or a new Lighthouse score. Current image files are modest (largest displayed WebP about 187 KB; life photo up to 158 KB), offscreen photos/footer are lazy, WebGL is desktop-only/lazy, and reduced-motion/ambient controls exist. Preserve the requested motion; monitor field data and profile physical devices before larger performance changes. |
| Resolved before this task | Historical global `noindex, nofollow` came from layout metadata and a Vercel header. | Already removed in prior commit `4933d45`. Current production returns `index, follow` and no X-Robots-Tag. No new removal was necessary. Preview and prototype exclusions stay intentional. |

## Read-only audit evidence

- Live Home, representative content pages, robots, sitemap and social image return 200 without login. All 18 sitemap URLs individually return 200; no fragment URLs or deployment-host canonicals.
- Googlebot, Bingbot, OAI-SearchBot, Claude-SearchBot and PerplexityBot User-Agent requests return 200 without observed challenges. These are not requests from the real crawler IP networks.
- Vercel active firewall has no custom configuration. Password, SSO and trusted-IP protection are disabled. No settings changed.
- Production `robots.txt` allows `*` with only `/prototype/` disallowed and links the sitemap. This already permits the named search crawlers; redundant bot groups are unnecessary.
- Ten desktop/mobile interaction tests pass for desk controls, mailto draft validation, 22 photos, navigation/focus/history/reduced motion and photo viewer dismissal. A supplementary 390px project modal decodes its image, fits the viewport, traps Tab and restores focus on Escape.
- Twenty-four layout/theme observations (360/390/1280px, Home/Work/Life/Contact, light/dark) each have one h1. No horizontal overflow, broken loaded images or console/page errors were observed.
- All 107 unique local route/asset targets across 18 sitemap pages return 200. Of 20 external destinations, 18 return 200, LinkedIn returns 999 (bot protection, not classified as broken), and InternHub's repository returns 404 on repeated requests. HEAD alone does not prove Drive permissions or third-party content.
- Native education/experience disclosures and source text are readable without JavaScript. Decorative pixel copies are aria-hidden; no hidden name keywords were added. Ordinary muted text contrast is 6.02:1 in light mode and 7.76:1 in dark mode.

Raw UI audit report, JSON, link inventories and screenshots are in the workspace `tmp/pdfs/desk-review/seo-audit/` directory, outside the published site.

## Release and verification boundary

No production deployment, firewall change, domain change, new page, dependency or `llms.txt` is part of this fix. The Vercel connector does not expose the configured Git production branch, so this branch is retained locally rather than pushed into an unverified auto-deployment rule. Review the local diff/build first; confirm the release target after owner approval.

Passing these checks establishes technical crawl eligibility, not that Google/Bing/AI search has indexed or ranked the site.

## Final verification

- Root: production build passed; 13 applicable desktop/mobile SEO and regression checks passed, with three expected desktop-only inventory/keyboard exclusions on mobile.
- Fresh independent reviewer: no blocking issue found in commit `0a946cc81c726c74ae53820c334014e143543d35` against base `16a384fc8c94f8c159e864a130785c961db28dde`. See [the independent report](portfolio-seo-independent-review.md).
- A separate preview build passed: all 18 canonical pages have `noindex, nofollow`, robots disallows `/`, and canonical/social URLs retain the production origin.
- The subsequent production build and TypeScript check passed, leaving `out/` in production mode. Curl verified all 18 sitemap pages, robots, sitemap, portrait and 1200×630 social PNG return 200 without login. Exact title, factual description, one h1, linked three-entity graph, stable canonical/social URLs and intentional prototype exclusion passed.
- New identity text is visible without JavaScript at 360px and 390px in both themes. Settled hero copy remains readable after its existing short CSS reveal. All 36 fallback key controls meet 4.5:1 label contrast in the new regression check.
- Final failed checks: none. Actual crawler IP access, indexing/ranking, private owner-console settings, physical-device/field Core Web Vitals and live preview edge headers remain unverified. No live preview deployment was created.
- Production alias still points to the original approved commit `16a384f`. No source was pushed and no production deployment/settings changes were made. A loopback-only owner review server is available at `http://127.0.0.1:4185/`; its HTTP 200 response, new title and visible identity line were checked from the host.

## Owner steps after approved production deployment

1. Add the URL-prefix property `https://cathportfolio.vercel.app/` in Google Search Console. Use a supported HTML tag/file verification method; supply its exact token/file for implementation if needed. Submit `https://cathportfolio.vercel.app/sitemap.xml`, inspect Home and major project URLs, then request indexing. Check indexing/preview restrictions and any search generative-AI exclusions exposed by the account.
2. Verify the site in Bing Webmaster Tools (or import the verified Search Console property), submit the sitemap and use URL Inspection/submission.
3. Add the portfolio URL to LinkedIn, GitHub, AWS Builder Center profile and article bios. Use “Catherine Notado” consistently, with “Cath Notado” as the familiar alias where appropriate.
4. Provide verified Exist responsibilities, tools and outcomes, plus a correct public InternHub repository URL if desired. Body-copy revisions remain subject to owner approval.
5. Review Search Console's indexing and Core Web Vitals reports when data becomes available. No date or ranking improvement is promised.

Primary guidance: [Google AI search controls](https://developers.google.com/search/docs/fundamentals/gen-ai-controls), [Google robots directives](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag), [OpenAI crawler documentation](https://developers.openai.com/api/docs/bots), [Bing sitemap submission](https://www2.bing.com/webmasters/help/sitemaps-3b5cf6ed).
