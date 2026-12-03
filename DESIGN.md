# Wonder, in the margins

Approved 3 December 2026. Audience: people reviewing Cath Notado's development, data, automation, QA and community work. The primary journey is Home → a relevant project → exact contribution/outcome → contact or résumé.

## Information architecture

Home: skippable session loader → Curiosity, put to work → introduction → Notice / Question / Make → six featured projects → skills → contact footer.

Projects: All / Web & QA / Data & Analytics / Automation & AI / Other. Preserve all 12 original projects; add the two résumé-confirmed projects. Individual project routes show problem, role, tools, outcome, links. Do not restore the removed Edukasyon.ph project card or Team/stakeholders/Timeline/reflection case sections. The original Edukasyon.ph internship remains in Experience.

Contact: email, LinkedIn, GitHub, draft-opening form → About (photos, experience, leadership, volunteering, education, credentials, skills) → Field notes. Add character empty/404/confirmation states. Never claim a mailto draft was delivered.

## Visual system

| Token | Value | Role |
|---|---|---|
| Paper | #F4EBDD | Main background |
| Ink | #242621 | Text, outlines |
| Cobalt | #3155A4 | Links and focus on paper; large colored section |
| Sunflower | #E5B83B | Highlights with ink text |
| Vermilion | #C7523D | Drawn margin marks, not small low-contrast text |
| Forest | #344C43 | Dark closing section with paper text |

Expressive serif headlines with italics, readable roman serif body, mono labels. Prototype uses Georgia and system mono without external font requests. Proposed full-site display scale 48–144px, body 18–20px; regular interactive labels should remain readable at narrow widths. Generous editorial space with compact navigation. A twelve-column planning grid collapses to one column; use real media proportions and preserve image readability. Landscape photographs can fill frames; dashboard screens should be fully readable rather than cropped. Original SVG/CSS grain, lines, brush-like marks and torn edges; no moodboard artworks used as assets.

## Motion

Reference observations inform composition and pacing only. The reference desktop has dimensional posters/projects, large typography, long pinned transitions, and an always-visible centered three-link menu. The mobile reference simplifies to a vertical image sequence. No source, text, photographs, logos, fonts or illustrations are copied. Exact reference hover behavior was not verified.

GSAP ScrollTrigger owns the reversible companion path. Framer Motion owns other transitions. Animate transforms and opacity only. Easing cubic-bezier(.22,1,.36,1); usual transitions 300–900ms, 60–100ms staggering. Mobile path is simpler. Reduced motion gives still section illustrations and immediate navigation. Decorative graphics never intercept pointers or obscure text/actions. Do not invent extra character poses; obtain a supplied pose for a separate wave.

## Component contracts

Compact navigation; skippable loader; editorial hero; introduction; numbered principle section with original user media; persistent companion; dimensional featured sequence with stacked mobile fallback; filter grid with native pressed-state buttons and live result count; project detail page; timeline; credentials; field-note placeholders; draft contact form and copy-email control; large footer; empty/404/confirmation states.

## Delivery sequence and limits

The isolated companion prototype is the first review gate. Apply its movement to the full page only after review. Then migrate factual content to typed files, finish routes/layout, add remaining motion, run navigation/filter/link/form Playwright checks and Lighthouse, inspect 360/768/1280+ in cua_repl, and deploy only a preview. Keep the production domain unchanged. User facts come from the supplied résumé and existing supported portfolio content. Mark missing facts/assets as TODO; exclude unreviewed dashboard/company media from preview. Create a phone-free résumé derivative before hosting it.
