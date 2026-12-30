# Asset provenance

## Supplied photographs and artwork

All 22 assets in public/desk/photos were retrieved from Catherine's Drive folder https://drive.google.com/drive/folders/1mdaK7jVq0Nhr9gGexlWzuq6ktgkQgyrb and its LIFE, ORG AND EVENTS and Volunteering folders. Optimized 480/960 WebP variants preserve their source content. Names and metadata live in src/data/desk-photos.ts. No missing dates were inferred.

The ID portrait is a head-and-shoulders crop of Catherine's supplied red-backdrop portrait. The existing 12 project artworks remain in the repository and are used unchanged. InternHub uses the supplied supervisor dashboard screenshot (empty queues); AWS Alpha uses an actual screenshot of its public homepage. Neither image is an invented interface. The hosted résumé retains the previously verified phone-free PDF.

## Prepared cutouts

The four desk objects come from the desk screenshot in PORTFOLIO DESIGN.pdf. The footer head and body come from page 6. The cat comes from Catherine's CATS.jpg. All seven were prepared with the built-in image-editing tool, then inspected on a gray background and converted to transparent WebP for delivery. The generated originals are retained outside the repository; source documents are untouched. Output assets are public/desk/cutouts/*.webp.

Shared extraction prompt: “Use case: background-extraction. Asset type: transparent portfolio cutout. Input image: edit target. [instruction below] Genuinely transparent background with clean fine edges and no white fringe. No extra elements, no added text, no new artwork.”

### laptop

Source: desk-original.png

Extract only the open silver laptop at upper left. Keep its black screen, perspective, proportions, keyboard, colors and original photographic appearance unchanged. Exclude all other items, captions, labels and background. Center the entire laptop with a small transparent margin.

### coffee

Source: desk-original.png

Extract only the brown coffee cup with latte art and saucer in the upper middle. Keep its top view, colors, handle, proportions and photographic appearance unchanged. Exclude spoon, other items, text, labels and background. Center the whole coffee and saucer with a small transparent margin.

### notebook

Source: desk-original.png

Extract only the notebook stack and pen at upper right. Preserve its perspective and the existing 'MAKE IT HAPPEN' text, shape and colors. Exclude all other items, numbered label and background. Center the notebook with a small transparent margin.

### headphones

Source: desk-original.png

Extract only the white over-ear headphones at lower right. Preserve perspective, ear pads, colors, proportions and photographic appearance. Exclude all other items, labels and background. Center the whole headphones with a small transparent margin.

### footer-head

Source: footer-original.png

Extract only the character's head, with the complete black bob hair, sunglasses, ears, face and chin. Preserve its exact identity, original fuzzy texture, lighting, colors and forward pose. Remove the black sweater, shoulders, body and light background. The result must be a clean head layer for cursor-tracking animation; do not redraw or restyle.

### footer-body

Source: footer-original.png

Extract only the character's black sweater torso, shoulders and neck collar at the bottom of the image, removing the head, hair and light background. Preserve the exact original torso and fuzzy texture, forward pose, and lighting. Extend only the top of the black neck collar slightly behind where the chin was, so a separate head layer can overlap the collar without a gap. Do not add arms or other anatomy. Center the torso with transparent space.

### cat

Source: drive/cats.jpg

Extract the tabby cat and the small paper objects resting on its head from this supplied personal photo. Keep its exact identity, existing pose, proportions, fur texture, face and colors. Rotate the extracted photo clockwise to upright if needed. Remove the pavement, people and all other background. Do not invent missing anatomy or transform the cat into a different breed. Center the visible cat cutout with transparent margin.

## Technology icons

The 30 local SVG icon resources were obtained from Devicon v2.17.0 (https://github.com/devicons/devicon/tree/v2.17.0/icons); its MIT license is included at public/desk/icons/DEVICON-LICENSE.txt. Logos identify tools used; they do not imply endorsement. SQL uses an original generic database cylinder symbol instead of an unrelated provider logo. Tools not available in that pinned collection use a short keycap label. Brand images are not invented or generated.

The 1200×630 sharing card is an original text-based composition authored for this project. No moodboard artwork, book/movie imagery or Framer source code was copied.

The mechanical keyboard is original procedural Three.js geometry, not a generated static image or copied model. Its PBT grain and printed key textures are created locally in code. Behance’s Adobe Icons Keyboard was opened and visually studied for tapered caps, recessed construction and studio lighting; no source, artwork or model was copied. Three.js 0.187.0 is MIT licensed.

## Eye-tracking footer edit

Catherine requested removing the sunglasses and moving only the eyes. Built-in image editing used the existing footer-head.webp as the edit target, preserving the black bob, face, expression and transparent silhouette while removing the sunglasses and leaving blank softly shaded sclera. Animated shaded pupil layers are authored in SVG; the head and body remain still. The selected generated layer is public/desk/cutouts/footer-head-eyes.webp; the original cutout remains as a source asset. No additional character pose was invented.

## Writing and project-stack sources

Catherine supplied her AWS Builder Center article. Its public page identifies Catherine Notado as author and September 27, 2026 as publication date: https://builder.aws.com/content/3JdBMZVAgxteOstpyWiEaevAtxo/building-the-community-we-wanted-to-see-the-story-of-aws-student-community-day-mega-manila-2026. Only the title, date and link are shown. Existing résumé event metrics are retained; conflicting article attendance figures were not imported.

The public indexed Projects section of https://ph.linkedin.com/in/catherine-notado-679a29246 supplied stack additions for CapyCademy, GABAY, Credivest, Poro and Arduino Ourman on December 7, 2026. Direct profile access led to a sign-in wall; no authenticated/private content was accessed. Each changed record stores the canonical profile as stackSource. Existing roles, tools and achievements remain intact. No new project, metric or physical keyboard technology was inferred.

## Monochrome keyboard ink

The dark keyboard uses the existing local, MIT-licensed technology SVG geometry. scripts/prepare-keyboard-ink.mjs creates solid #181A1D stamp variants under public/desk/icons/ink with luminance masks, retaining vector coordinates, logo lettering and negative spaces. The original color SVGs remain intact. White detail areas and the JavaScript lettering become transparent knockouts, retaining the original square mark; Python’s decorative drop shadow is omitted from the ink stamp. No reference-image lettering or distorted/generated logo was copied.

## Footer particle-motion reference

Catherine supplied Recording 2026-12-07 151411.mp4 (8.77 seconds). Sampled frames show dotted typography that displaces around the pointer and reforms. The portfolio implements an original Canvas 2D particle field sampled from its own existing footer heading and serif font; no video text, artwork, code or external library was copied. Reduced motion retains the original readable text. Reference frames remain outside the repository.


## Character favicon

Catherine supplied codex-clipboard-44f854d3-b597-4b74-ba72-3c0b96008414.png on December 7, 2026. public/icon.png and public/apple-touch-icon.png are 48px and 180px resizes of that exact transparent artwork. No character design was changed. Both assets are explicitly retained by the static-export allowlist.

## Mobile print-gallery motion reference

Catherine supplied https://motionsites.ai/design/print-gallery and an HTML gallery template (Pasted text.txt). The live gallery was inspected at desktop and phone widths for curved spatial composition, framed prints and camera movement. The portfolio uses original CSS perspective and its existing passive scroll loop to turn its own project cards on phones. No reference source, print artwork, embedded images, embedded fonts or store text was copied. The footer continues to sample the portfolio's own existing heading and serif font; its phone entry and scroll impulses are original code.


## Curved gallery wall follow-up

The supplied MotionSites print-gallery preview was viewed again at desktop and 390px for its curved exhibition wall and camera movement. The mobile portfolio now implements an original segmented CSS 3D wall, scroll-driven camera rotation and native project dialog using its existing 14 project records and local artwork. No reference source, fonts, prints, branding or images were copied.


## Motion curtain direction

Catherine supplied https://motion.dev/ui/page-transitions. The public descriptions and curtain preview were reviewed; the interactive demo at https://examples.motion.dev/ui/sections/page-curtains?chrome=hidden required Motion+ membership. No members-only source or assets were accessed or copied. The portfolio's slanted wipe, route/section handoff and staggered reveals are original code using the existing Framer Motion dependency, portfolio typography and theme colors. The gallery's larger frames and camera path use the same existing project images and data.


## Side-wall corridor gallery

The straight walking corridor, side-wall placements, depth progression and architectural surfaces are original CSS 3D and browser scroll code. All paintings use the same existing portfolio project images. No external room model, gallery artwork, font or source code was introduced.


## Full-screen mobile gallery refinement

The corridor uses the same existing project artwork, data and original CSS perspective scene. The full-viewport framing and image-only detail triggers add no third-party assets or dependencies. The existing keyboard is retained for desktop layouts.


## Desktop project sequence and larger keyboard

The desktop sequence reuses every existing project record and local image. Its per-project scroll poses, expanded keyboard camera framing and shared native scroll controls are original code using the installed Three.js and React stack. No new external assets, models or dependencies were introduced.
