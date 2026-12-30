# Preferred person photo correction

Branch: `fix/preferred-person-photo`, based on approved production commit `5964856`. This separate photo change is prepared locally; no push or production deployment has been made.

## Source and change

The user identified the AI Overview thumbnail as a different person and supplied [this closing-remarks post](https://www.facebook.com/AWSCloudClubsPhilippines/posts/closing-remarks-catherine-notado-as-we-officially-close-aws-student-community-da/883611668165649/) as the preferred image. The public post was opened in a browser; its selected image explicitly names Catherine Notado. The unchanged 1080×1080 JPEG was exported from Facebook's public photo viewer and saved as `/desk/photos/catherine-notado-aws-closing-remarks.jpg` (181,414 bytes; SHA256 `8BF3D92E6D9D0DDEF47DDA1F1B0066CFFFE5D8C64E566FF5CB466BA08EB00F89`).

The preferred photo has one editable data record. `Person.image` uses its stable, self-hosted URL. The same image appears with a factual caption and source link inside the existing Community/leadership disclosure, so the metadata corresponds to visible content. The original red-backdrop ID portrait, website sharing screenshot, 14 projects and 22-photo Life album remain unchanged. The source post is an attribution link, not a `sameAs` profile.

The current live site's person-image metadata already points to the user's real red-backdrop portrait. This does not prove where Google obtained its incorrect AI Overview thumbnail. Changing a portfolio image signal cannot directly replace or guarantee Google's thumbnail selection.

## Validation

- Production build and TypeScript pass; the image survives static export unchanged.
- Five applicable desktop/mobile checks passed, with one expected repeated static-inventory skip on mobile. They cover no-JavaScript visibility of the preferred photo and its source, schema-image correspondence, canonical/indexability metadata and the complete 22-photo album.
- An independent reviewer found no correctness or scope blocker. No indexing rules, organizational identity links or unrelated artwork were changed.
- Production has not been changed. The new public photo URL must be checked after an approved deployment; current validation uses the local export.

## Correct the search result

Google's [AI Overview feedback instructions](https://support.google.com/websearch/answer/14901683) provide a thumbs-down / Report a problem flow (or the overview's More menu). The owner can report the wrong thumbnail with this text and the supplied source URL:

> The thumbnail shows a different person. I am Catherine Notado, also known as Cath Notado. Please review the image association. My correct photo is in this AWS Student User Group Philippines closing-remarks post.

Paste the source URL from above into the feedback. No feedback was submitted on the user's behalf.

After an approved photo deployment, inspect the portfolio Home URL in Search Console and request reindexing. Keep professional profile photos/names consistent where the owner controls them. Google's [Person image guidance](https://developers.google.com/search/docs/appearance/structured-data/profile-page) requires a representative, crawlable image; it does not provide a way to force a specific AI Overview thumbnail or a timetable for replacement.
