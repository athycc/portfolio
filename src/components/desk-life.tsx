"use client";
import { useMotionPreference } from "./use-reduced-motion";
import { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { lifePhotos, type LifePhoto } from "@/data/desk-photos";
import { deskCopy } from "@/data/desk-content";

const featured = [
  "bouldering",
  "aws-rtu-org",
  "photography",
  "unleash-philippines",
  "aws-scd",
  "art",
  "devcon-manila",
  "cats",
  "photo",
  "gdg-build-with-ai",
  "designing",
  "samsung-event",
];
// A loose photo cloud: depth changes the scroll speed, and scrolling back reverses it.
const positions = [
  [-2.55, -0.65, -4],
  [-1.7, -1.95, 3],
  [-0.35, -2.6, -3],
  [1.15, -2.1, 4],
  [2.5, -1.05, -3],
  [2.7, 0.85, 4],
  [1.55, 2.05, -3],
  [0.1, 2.65, 3],
  [-1.45, 2.05, -4],
  [-2.6, 1, 3],
  [-2.85, -2.15, 2],
  [2.8, 2.2, -2],
];
const mobilePositions = [
  [-1.2, -2.35, -4],
  [0.1, -2.7, 3],
  [1.25, -2.15, -3],
  [1.2, 2.35, 4],
  [-0.1, 2.7, -3],
  [-1.25, 2.15, 3],
  [-1.1, -3.55, -2],
  [1.1, 3.55, 2],
];
function ClusterPhoto({
  photo,
  index,
  progress,
  onOpen,
  compact,
  onPreview,
}: {
  photo: LifePhoto;
  index: number;
  progress: MotionValue<number>;
  compact: boolean;
  onOpen: (id: string) => void;
  onPreview: (photo: LifePhoto | null) => void;
}) {
  const reduced = useMotionPreference();
  const [x, y, r] = compact ? mobilePositions[index % mobilePositions.length] : positions[index];
  const depth = 0.55 + (index % 3) * 0.25;
  const spreadX = compact ? 82 : 174;
  const spreadY = compact ? 91 : 103;
  const drift = compact ? 16 : 56;
  const tx = useTransform(
    progress,
    [0, 1],
    [x * spreadX - drift * depth, x * spreadX + drift * depth],
  );
  const ty = useTransform(progress, [0, 1], [y * spreadY + 20 * depth, y * spreadY - 20 * depth]);
  const rotate = useTransform(progress, [0, 1], [r - 2, r + 2]);
  return (
    <motion.button
      className={"cluster-photo cluster-photo-" + index}
      style={{
        x: reduced ? x * spreadX : tx,
        y: reduced ? y * spreadY : ty,
        rotate: reduced ? r : rotate,
      }}
      onClick={() => onOpen(photo.id)}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") onPreview(photo);
      }}
      onPointerLeave={() => onPreview(null)}
      onFocus={() => onPreview(photo)}
      onBlur={() => onPreview(null)}
      aria-label={"Open photo: " + photo.caption}
    >
      <img
        src={photo.thumb}
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        loading="lazy"
      />
    </motion.button>
  );
}

export function DeskLife() {
  const section = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0),
    [filter, setFilter] = useState("All");
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<LifePhoto | null>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const media = matchMedia("(max-width:799px)");
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const reduced = useMotionPreference();
  const photo = lifePhotos[index];
  const gallery = lifePhotos.filter((p) => filter === "All" || p.theme === filter);
  function show(id: string) {
    setIndex(lifePhotos.findIndex((p) => p.id === id));
    setPreview(null);
    setOpen(true);
    dialog.current?.showModal();
  }
  function shift(amount: number) {
    setIndex((i) => (i + amount + lifePhotos.length) % lifePhotos.length);
  }
  return (
    <section className="desk-life" id="life" aria-labelledby="life-title">
      <div className="life-intro section-wrap">
        <p className="life-paragraph">{deskCopy.life}</p>
      </div>
      <div className={"life-scroll" + (reduced ? " is-still" : "")} ref={section}>
        <div className="life-stage">
          <div className="life-title">
            <h2 id="life-title">
              A life beyond
              <br />
              <em>the tabs.</em>
            </h2>
            <button className="life-album-open" onClick={() => show(featured[0])}>
              Open photo album
            </button>
            <p>People. Places. Small discoveries.</p>
          </div>
          {featured.map((id, i) => (
            <ClusterPhoto
              key={id}
              photo={lifePhotos.find((p) => p.id === id)!}
              index={i}
              progress={scrollYProgress}
              onOpen={show}
              compact={compact}
              onPreview={setPreview}
            />
          ))}
          <div
            className={"life-focus-backdrop" + (preview && !open ? " is-visible" : "")}
            aria-hidden="true"
          />
          {preview && !open && (
            <motion.figure
              className="life-focus-preview"
              aria-hidden="true"
              initial={reduced ? false : { opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <figcaption>{preview.caption}</figcaption>
              <img src={preview.src} alt="" width={preview.width} height={preview.height} />
            </motion.figure>
          )}
        </div>
      </div>
      <div className="life-archive section-wrap">
        <details>
          <summary>
            More moments, fewer words. <span>Explore all {lifePhotos.length} photographs</span>
          </summary>
          <div className="desk-filters" role="group" aria-label="Filter photographs">
            {["All", "Life", "Org & events", "Volunteering"].map((theme) => (
              <button key={theme} aria-pressed={filter === theme} onClick={() => setFilter(theme)}>
                {theme}
              </button>
            ))}
          </div>
          <div className="photo-grid">
            {gallery.map((p) => (
              <button
                key={p.id}
                className="gallery-photo"
                onClick={() => show(p.id)}
                aria-label={"Open photo: " + p.caption}
              >
                <img src={p.thumb} alt={p.alt} width={p.width} height={p.height} loading="lazy" />
                <span>{p.caption}</span>
              </button>
            ))}
          </div>
        </details>
      </div>
      <dialog
        ref={dialog}
        className="photo-lightbox"
        aria-label="Photo viewer"
        onClose={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            shift(-1);
          }
          if (e.key === "ArrowRight") {
            e.preventDefault();
            shift(1);
          }
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <button
          className="dialog-close"
          onClick={() => dialog.current?.close()}
          aria-label="Close photo viewer"
        >
          ×
        </button>
        {open && (
          <figure>
            <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} />
            <figcaption>
              <span>
                {photo.caption}
                <small>{photo.theme}</small>
              </span>
              <span>
                {index + 1} / {lifePhotos.length}
              </span>
            </figcaption>
          </figure>
        )}
        <div className="lightbox-controls">
          <button onClick={() => shift(-1)} aria-label="Previous photo">
            Previous
          </button>
          <p>My camera roll, a little closer.</p>
          <button onClick={() => shift(1)} aria-label="Next photo">
            Next
          </button>
        </div>
      </dialog>
    </section>
  );
}
