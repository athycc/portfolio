"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { lifePhotos } from "@/data/desk-photos";
import { useMotionPreference } from "./use-reduced-motion";
import { useSpatialGallery, initialSpatialStyle } from "./use-spatial-gallery";

export function PhotoGallery() {
  const [theme, setTheme] = useState("All"),
    [list, setList] = useState(false);
  const [active, setActive] = useState(0),
    [selected, setSelected] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null),
    field = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const reduced = useMotionPreference();
  const photos = lifePhotos.filter((photo) => theme === "All" || photo.theme === theme);
  const signature = photos.map((photo) => photo.id).join("|");
  const spatial = !list && !reduced;
  useSpatialGallery(spatial, root, field, signature, photos.length, setActive);
  useEffect(() => {
    if (selected === null || !dialog.current) return;
    const modal = dialog.current,
      opener = document.activeElement as HTMLElement | null;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    modal.showModal();
    return () => {
      modal.close();
      document.documentElement.style.overflow = previous;
      opener?.focus({ preventScroll: true });
    };
  }, [selected !== null]);
  function show(id: string) {
    setSelected(lifePhotos.findIndex((photo) => photo.id === id));
  }
  function shift(amount: number) {
    setSelected((value) =>
      value === null ? null : (value + amount + lifePhotos.length) % lifePhotos.length,
    );
  }
  function move(index: number) {
    const el = root.current!,
      stage = el.querySelector<HTMLElement>(".project-gallery-stage")!;
    const next = Math.max(0, Math.min(photos.length - 1, index));
    scrollTo({
      top:
        scrollY +
        el.getBoundingClientRect().top -
        parseFloat(getComputedStyle(stage).top) +
        ((el.offsetHeight - stage.offsetHeight) * next) / Math.max(1, photos.length - 1),
      behavior: reduced ? "instant" : "smooth",
    });
  }
  const photo = selected === null ? null : lifePhotos[selected];
  return (
    <section
      id="photo-gallery"
      className="standalone-gallery life-gallery-page"
      aria-label="Life photographs"
    >
      <div
        className="gallery-page-filters desk-filters"
        role="group"
        aria-label="Filter photographs"
      >
        {["All", "Life", "Org & events", "Volunteering"].map((category) => (
          <button
            key={category}
            aria-pressed={category === theme}
            onClick={() => setTheme(category)}
          >
            {category}
          </button>
        ))}
      </div>
      <div
        ref={root}
        className={"project-gallery" + (spatial ? " is-gallery-wall" : " photo-gallery-list")}
        data-gallery-kind={spatial ? "spatial" : "list"}
        style={{ "--print-count": photos.length } as CSSProperties}
      >
        <div
          className="project-gallery-stage"
          role="region"
          aria-label="Life photo gallery"
          onKeyDown={(event) => {
            if (!spatial || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
            event.preventDefault();
            move(active + (event.key === "ArrowRight" ? 1 : -1));
          }}
        >
          <div className="project-view-switch" role="group" aria-label="Photo presentation">
            <button disabled={reduced} aria-pressed={spatial} onClick={() => setList(false)}>
              Gallery
            </button>
            <button
              aria-pressed={!spatial}
              onClick={() => {
                root.current?.scrollIntoView({ behavior: "instant" });
                setList(true);
              }}
            >
              List
            </button>
          </div>
          <div className="project-gallery-camera">
            <div className="project-gallery-wall" ref={field}>
              {photos.map((item, index) => (
                <div
                  className="project-gallery-slot"
                  key={item.id}
                  style={spatial ? initialSpatialStyle(index) : undefined}
                >
                  <button
                    className="project-select gallery-life-photo"
                    aria-label={"Open photo: " + item.caption}
                    onClick={() => show(item.id)}
                  >
                    <img
                      src={item.thumb}
                      alt={item.alt}
                      width={item.width}
                      height={item.height}
                      loading={index < 5 ? "eager" : "lazy"}
                      fetchPriority={index === 0 ? "high" : undefined}
                    />
                    <span className="life-gallery-caption">
                      {item.caption}
                      <small>{item.theme}</small>
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </div>
          {spatial && (
            <div className="gallery-navigation" aria-label="Photo gallery navigation">
              <button onClick={() => move(active - 1)} disabled={active === 0}>
                Previous
              </button>
              <span className="gallery-position" aria-live="polite">
                {active + 1} / {photos.length}
              </span>
              <button onClick={() => move(active + 1)} disabled={active === photos.length - 1}>
                Next
              </button>
            </div>
          )}
        </div>
      </div>
      <dialog
        className="photo-lightbox"
        ref={dialog}
        aria-label="Photo viewer"
        onClose={() => setSelected(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setSelected(null);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            shift(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        <button
          className="dialog-close"
          aria-label="Close photo viewer"
          onClick={() => setSelected(null)}
        >
          ×
        </button>
        {photo && (
          <figure key={photo.id}>
            <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} />
            <figcaption>
              <span>
                {photo.caption}
                <small>{photo.theme}</small>
              </span>
              <span>
                {selected! + 1} / {lifePhotos.length}
              </span>
            </figcaption>
          </figure>
        )}
        <div className="lightbox-controls">
          <button aria-label="Previous photo" onClick={() => shift(-1)}>
            Previous
          </button>
          <p>My camera roll, a little closer.</p>
          <button aria-label="Next photo" onClick={() => shift(1)}>
            Next
          </button>
        </div>
      </dialog>
    </section>
  );
}
