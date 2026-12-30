# Projects, writing and credentials for name search

This change is staged on `fix/preferred-person-photo`, after the separately approved SEO deployment. Neither the new preferred photo nor this addition has been pushed or deployed. Production approval is still required.

## Existing sources and changes

- The requested [AWS Builder Center article](https://builder.aws.com/content/3JdBMZVAgxteOstpyWiEaevAtxo/building-the-community-we-wanted-to-see-the-story-of-aws-student-community-day-mega-manila-2026) already appears in Writing and as the SCD Mega Manila project resource. Its public page explicitly credits Catherine Notado. Added an Article entity connected to the existing Person identity. No article text was copied or rewritten.
- The requested [South Summit website](https://aws.scd-south.cloud/) already appears as that project's live link; a host-network curl request returned 200. No duplicate project was added.
- Added a CollectionPage / ItemList for all 14 Work projects, ordered from existing typed data, and a CreativeWork entity on each existing case-study page. Names, summaries, tools and exact contribution roles come from the same data as the visible pages. Contributor does not imply software authorship for QA/event roles. External live destinations remain related links of the case-study WebPage.
- Person.hasCredential highlights the existing DataCamp Certified Data Science Associate, DataCamp Certified Data Analyst Associate, and Oracle Fusion AI Foundation Associate entries. Names match visible credential text exactly. No credential verification links, credential IDs, validity periods, new credentials or issuer claims were invented. Training/courses are not promoted to certifications; every other existing credential remains visible unchanged.
- Home mentions only its visible Writing article. Project entities are on the Work and case-study pages, where their content appears. The independent review identified and corrected an initial Home mentions mismatch before release.
- No new pages, dependencies, design/copy changes, domain changes, public phone number or other contact disclosure.

## Verification

- The final production build and TypeScript checks passed after the review correction. Three applicable desktop/mobile checks passed again, with the repeated static-inventory check intentionally skipped on mobile. They verify no-JavaScript identity, article/source/credential correspondence, all 18 canonical URLs and all 14 project roles/links/schema, including visible case-study role text and no false project author claim.
- The independent read-only reviewer found no remaining blocker after the correction; `git diff --check` passed. The reviewer did not edit, build, start servers, push or deploy.
- Curl against the local unpublished production build returned 200 for all 18 sitemap URLs, robots, the 1200×630 website social preview and the selected person photo. Home metadata uses the production canonical origin, index/follow and a parseable WebSite/ProfilePage/Person/Article graph, with no blocking X-Robots-Tag. These are local build observations, not proof of search indexing.
- A final curl check confirmed Home mentions only its visible article, article authorship points to the same Catherine Notado Person ID, the three credentials are present, and the factual description remains unchanged. Failed checks: none. Search-console ownership/settings, actual crawler requests, indexing, ranking and AI Overview inclusion were not verified; no production release was made.

## Owner decisions and manual steps

1. Confirm the attendee count: the supplied AWS article says 381; the portfolio retains the previously supplied 390. No automatic reconciliation or copy revision was made. Consistent accurate facts across sources help avoid conflicting summaries.
2. Approve deployment of the tested photo and structured-data update. Until then, production remains unchanged.
3. After deployment, submit `https://cathportfolio.vercel.app/sitemap.xml` in Google Search Console and Bing Webmaster Tools. Inspect Home and major project URLs and request indexing; review any snippet/indexing restrictions and generative-AI controls available in the account.
4. Add the portfolio URL to your own AWS Builder Center profile/article bio, LinkedIn and GitHub profiles. Keep Catherine Notado / Cath Notado consistent. No external account or article was edited by this task.
5. Provide real responsibilities, tools and outcomes for the Exist Software Labs marketing internship before expanding it. Its sparse existing description is unchanged.

Google controls ranking, image selection, AI Overview wording and supporting links. There is no API here to insert projects/certifications into an Overview, no special schema required for AI search, and no guarantee of first place, indexing or inclusion. See [Google's AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).
