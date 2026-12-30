# Ponytail cleanup

Applied the full Ponytail workflow to the current Next app: traced route imports and callers, checked package usage, inspected the keyboard lifecycle, header and shared motion code, and ran TypeScript with unused-local/parameter checks. This was a maintainability and focused correctness pass.

## Findings and fixes

| Finding | Evidence and change |
| --- | --- |
| Superseded UI implementations | No app route imported `HomePage`, `HeroVideo`, `ProjectCollection`, `PhotoGallery`, `MotionStudy` or `ScrollCompanion`. The old prototype route already renders its replacement notice. Removed these six components and the two unimported `globals.css` / `site.css` files. |
| Unused dependency | GSAP's only imports were in the superseded components. Removed its package and lockfile entry. This reduces installed dependencies; those modules were already absent from the live route graph, so no runtime speedup is claimed. |
| Delegation-only wrappers | `SiteHeader` and `SiteFooter` were called only by the superseded Home. Removed these exports; `PageShell` continues to render the existing desk header/footer directly. |
| Stale asynchronous keyboard setup | The dynamic import dereferenced `host.current` after awaiting; setup could continue against an unmounted view. The effect now captures its element and uses one AbortSignal for cancellation. Pending logo loads settle on abort, partial GPU resources are released, shader-preparation failures release their resources, and normal destruction is guarded against repeated calls. |
| Duplicated keyboard cleanup | Initialization cancellation and active-view destruction now share `disposeResources`. The unused `compact` lighting parameter and its caller-only calculation were removed. |
| Derived navigation state | The selected tab now derives directly from the pathname. Scrolling no longer updates route state or recreates that listener on route changes. The Manila clock reuses its Intl formatter. |
| Repeated easing and unnecessary layers | Native animation calls share `motionTiming.cssEase`, derived from the existing easing tuple. Removed the selector alias and wrapper objects around case images; detached images are safely skipped during parallax cleanup. Renamed a local pixel-band variable that shadowed `window`. |

All current project, experience, credential and photo data and assets remain. Existing monochrome styling, mobile gallery, desktop keyboard pairing, circular Life presentation, reduced motion and accessibility behavior remain the acceptance criteria.

## Validation

- Production export and TypeScript checks, including `--noUnusedLocals --noUnusedParameters`.
- Both existing keyboard geometry tests passed.
- A browser regression holds artwork downloads, switches to text controls, verifies the old WebGL context is released before downloads finish, reloads the 3D view, and checks cleanup on navigation away.
- 25 targeted browser checks passed, covering navigation, hero/media, gallery/detail routes, circular Life, project highlighting, text pixels, dialog image transitions, contact validation, reduced motion and keyboard lifecycle.
- Updated older navigation assertions to use accessible names instead of decorative text copies, and routed keyboard assertions to the existing Work page.

The WebGL initialization test is browser based; physical GPU/device behavior has not been separately profiled during this cleanup. Native shader compilation already in progress is allowed to settle before its cancelled scene is disposed. There is no lint script in this repository.
