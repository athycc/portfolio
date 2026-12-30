# Scroll pixels, sharing and performance

## Changes

- `PixelScroll` controls visible text groups from viewport position, with a small word stagger. It reverses with scroll and does not run a timed reveal on every word. Hero text resolves while leaving the top and returns to its initial pixel state on return. Hover/tap replay is cancelled as soon as scrolling resumes.
- Source text stays in normal line flow. Prose retains at least 90% ink opacity on desktop and 97% on mobile; decorative pixel layers never replace or scramble words. Reduced-motion, ambient pause and script-free pages retain solid text. About, project notes, writing, volunteering, credentials, Life and contact copy use the same controller.
- Removed a redundant wrapper per word (about 600 fewer Home elements) and per-word client effects. Pixel work is bounded by an IntersectionObserver; only visible groups are painted on scroll. Static offscreen content remains readable.
- Footer particle sampling waits until the footer is visible. Idle background tile painting is reduced and briefly deferred while scrolling; finger-following tiles still respond during native touch scrolling. Mobile canvas density is capped independently of the desktop keyboard.
- Keyboard studio environment uses a 128px reflection map and asynchronous shader compilation where supported. Printed legends remain 512px, spacebar 2048px, renderer DPR 1.5–2. Existing geometry, materials, controls, project highlighting and desktop pairing remain.
- Route curtains use 250ms cover / 400ms reveal. Explicit extra router prefetch was tested, then removed because it caused a failed segmented static-export request in the local Windows build. Native link behavior remains.
- Sharing uses `/og/cath-portfolio-v3.png`: a real 1200×630 browser screenshot of Home, rather than the old typography card. Canonical URLs, Open Graph, Twitter, Home ProfilePage/Person structured data, robots and sitemap are static and use the production origin. No telephone is included. Preview deployments and the prototype stay non-indexable.
- Hashed JS/CSS and the versioned sharing image receive one-year immutable browser caching; desk images use a bounded five-minute cache with stale revalidation. HTML keeps Vercel's default revalidation behavior. Removed the global production `noindex` header.

## Diagnosis and measurements

Public production responses before the change were CDN HITs: a repeated Home HEAD took approximately 113ms from this runner (first request 364ms). A hashed JS chunk still returned `max-age=0, must-revalidate`, which forces browser revalidation on repeat visits. No service worker was present. These samples are not worldwide latency or real-user measurements.

Rendering was a separate bottleneck. The original Work entry had 1,145 active animations at the sampled moment; the updated sample had one. Full-word effects previously competed with tile painting, footer preparation and cold WebGL setup.

Local static-export profiles used Chromium at 1440×900 and touch 390×844 with 4× CPU slowdown. The local server deliberately used `no-cache`; this comparison does **not** measure the benefit of production cache headers. Each condition is a single sample, not a benchmark distribution. Headless WebGL is software-rendered and is not representative of a physical graphics card.

| Profile | Before | After |
| --- | ---: | ---: |
| Mobile Home, cold LCP | 7,728ms | 5,268ms |
| Mobile Home, warm LCP | 5,568ms | 3,580ms |
| Mobile Home, cold long-task total | 5,780ms | 1,915ms |
| Mobile Home, cold scroll-frame p95 | 183ms | 133ms |
| Desktop Home, cold LCP | 4,936ms | 4,296ms |
| Desktop Home DOM elements | 5,887 | 5,287 |
| Desktop Work, cold longest task | 903ms | 703ms |
| Desktop Work, cold scroll-frame p95 | 3,733ms | 550ms |

The intermediate update exposed a 3,703ms cold keyboard task. Asynchronous shader preparation and the smaller environment map reduced it to 703ms in the final targeted run. Software-rendered Work remains expensive (550ms sampled scroll frame); this is **not** a claim of 60fps, Lighthouse 90+, or removal of every pause. Hardware-device and real-user profiling remain useful follow-up work.

Raw profiles and rendered QA captures are in the workspace `tmp/pdfs/desk-review/scroll-pixels-performance/` directory, outside the published site.

## Validation

- Production build and TypeScript checks pass; 23 static routes, including robots and sitemap.
- Desktop/mobile checks cover repeated forward/reverse pixel progress, held-scroll stability, stable wording/layout, theme contrast, readable writing and project copy, contact labels, reduced motion, and real mobile touch tile movement without preventing scroll.
- Regression coverage includes gallery filters/detail navigation, all-project finale and reverse, desktop keyboard pairing and crisp legends, About album navigation, circular Life behavior, navigation focus/history and footer particles.
- Sharing checks read the exported HTML directly and verify canonical/OG/Twitter tags, 1200×630 PNG dimensions, the 18-URL sitemap, robots and private-phone omission.
- Mobile is browser emulation, not a physical Android test. No lint script exists in this repository.
