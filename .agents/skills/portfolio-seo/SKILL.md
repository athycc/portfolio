---
name: portfolio-seo
description: Audit and fix a personal portfolio so it can be found by name in search engines and AI search. Use for SEO, indexing, structured data, link previews or "searching my name shows nothing".
---

# Portfolio SEO and AI search

## Facts
- Site: https://cathportfolio.vercel.app/
- Name: Catherine Notado. Also known as: Cath Notado
- Quezon City, Philippines
- BS Information Technology student, Rizal Technological University
- LinkedIn: https://www.linkedin.com/in/catherine-notado-679a29246/
- GitHub: https://github.com/athycc

Use only facts visible on the site or listed here. Never invent titles, awards, numbers or dates.

## Rules
- No keyword stuffing, hidden text, fake reviews or doorway pages.
- Structured data must match visible text.
- Do not add a phone number or home address.
- Keep the current design and animations.

## Checklist
### 1. Indexing (blocker)
The live page had `noindex, nofollow` on 2026-12-30.
- Find the source: meta tags, framework metadata config, `vercel.json` headers, `X-Robots-Tag`, environment conditions.
- Production must send `index, follow`. Preview deployments stay `noindex`.
- Remove any snippet-blocking directive (`nosnippet`, `max-snippet:0`).

### 2. URLs
- One production base URL: `https://cathportfolio.vercel.app`.
- Canonical, `og:url`, `og:image` and `twitter:image` use it. Do not use `VERCEL_URL`; the live image tags point to a per-deployment hostname.

### 3. Crawling
- `/robots.txt`: allow all, including Googlebot, Bingbot, OAI-SearchBot, Claude-SearchBot and PerplexityBot. Link the sitemap.
- `/sitemap.xml`: only real, canonical, 200-status URLs. `#about` style anchors are not separate pages.
- Check that no Vercel firewall or bot protection rule blocks these crawlers.

### 4. Readable content
- Name, role, location, experience, projects and education must be in the server-rendered HTML, readable with JavaScript off.
- One `h1`. Include the full name "Catherine Notado" in visible text near the top, for example "Hi, I'm Cath" followed by "Catherine Notado".
- Title: `Catherine (Cath) Notado | IT Student, Data & Code`
- Meta description: one or two plain sentences with the full name, school, city and focus.
- Descriptive alt text on meaningful images; empty alt on decorative ones.

### 5. Structured data
Add JSON-LD: `WebSite`, and `ProfilePage` whose `mainEntity` is a `Person` with `name`, `alternateName`, `url`, `image`, `jobTitle` or `description`, `alumniOf` only if accurate (she is a current student, so prefer `affiliation`), `address` (city and country only), `knowsAbout`, and `sameAs` (LinkedIn, GitHub).

### 6. Optional
- `llms.txt`: Google says it is not needed for its AI features. Add only if asked.
- Separate pages for major projects, each with its own title, description and real detail. Propose first; do not create thin pages.

## Verify
Run a production build, then check the HTML and headers with `curl`: robots, canonical, title, description, JSON-LD parses, robots.txt and sitemap return 200, social image returns 200 without login. Report what passed, what failed and what was not tested. Never claim the site is indexed or ranking.

## Manual steps for the owner
1. Google Search Console: verify the site, submit the sitemap, request indexing, and check that generative AI features are not excluded.
2. Bing Webmaster Tools: same.
3. Add the portfolio URL to LinkedIn, GitHub profile, AWS Builder Center profile and article bios.
4. Use "Catherine Notado" consistently on those profiles.
