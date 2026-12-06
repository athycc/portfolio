"use client";
import { useMotionPreference } from "./use-reduced-motion";
import { useRef, useState, useEffect } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  type MotionValue,
} from "framer-motion";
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
const positions = [
  [-2.2, -1.1, -9],
  [-0.9, -1.8, 5],
  [1, -1.8, -6],
  [2.1, -0.9, 8],
  [2.35, 0.55, -5],
  [1.2, 1.65, 9],
  [-0.5, 1.85, -7],
  [-2, 1.1, 6],
  [-2.6, 0.1, -10],
  [2.65, -1.8, 4],
  [-2.6, -2, 8],
  [2.7, 1.9, -7],
];
function ClusterPhoto({
  photo,
  index,
  progress,
  onOpen,
  compact,
  enabled,
}: {
  photo: LifePhoto;
  index: number;
  progress: MotionValue<number>;
  compact: boolean;
  enabled: boolean;
  onOpen: (id: string) => void;
}) {
  const reduced = useMotionPreference();
  const [x, y, r] = positions[index];
  const tx = useTransform(
    progress,
    [0, 0.7, 1],
    [x * 10, x * (compact ? 47 : 150), x * (compact ? 50 : 165)],
  );
  const ty = useTransform(
    progress,
    [0, 0.7, 1],
    [y * 8, y * (compact ? 115 : 125), y * (compact ? 125 : 135)],
  );
  const rotate = useTransform(progress, [0, 1], [r * 1.5, r]);
  const scale = useTransform(progress, [0, 0.7], [0.76, 1]);
  return (
    <motion.button
      className={"cluster-photo cluster-photo-" + index}
      style={{
        x: reduced ? x * (compact ? 50 : 155) : tx,
        y: reduced ? y * (compact ? 125 : 130) : ty,
        rotate: reduced ? r : rotate,
        scale: reduced ? 1 : scale,
      }}
      onClick={() => onOpen(photo.id)}
      disabled={!enabled && !reduced}
      aria-label={"Open photo: " + photo.caption}
    >
      <img
        src={photo.thumb}
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        loading="lazy"
      />
      <span>{photo.caption}</span>
    </motion.button>
  );
}

export function DeskLife() {
  const section = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0),
    [filter, setFilter] = useState("All");
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const media = matchMedia("(max-width:799px)");
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const [expanded, setExpanded] = useState(false);
  useMotionValueEvent(scrollYProgress, "change", (value) => setExpanded(value >= 0.7));
  const reduced = useMotionPreference();
  const photo = lifePhotos[index];
  const gallery = lifePhotos.filter((p) => filter === "All" || p.theme === filter);
  function show(id: string) {
    setIndex(lifePhotos.findIndex((p) => p.id === id));
    setOpen(true);
    dialog.current?.showModal();
  }
  function shift(amount: number) {
    setIndex((i) => (i + amount + lifePhotos.length) % lifePhotos.length);
  }
  return (
    <section className="desk-life" id="life" aria-labelledby="life-title">
      <div className="life-intro section-wrap">
        <div className="section-kicker">
          <span>02 / LIFE</span>
          <span>THE REST OF THE PICTURE</span>
        </div>
        <p className="life-paragraph">{deskCopy.life}</p>
      </div>
      <div className={"life-scroll" + (reduced ? " is-still" : "")} ref={section}>
        <div className="life-stage">
          <div className="life-title">
            <p className="eyebrow">GOOD THINGS HAPPEN OFFLINE, TOO.</p>
            <h2 id="life-title">
              A life beyond
              <br />
              <em>the tabs.</em>
            </h2>
            <button className="life-album-open" onClick={() => show(featured[0])}>
              Open photo album ↗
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
              enabled={expanded || reduced}
            />
          ))}
          <p className="cluster-hint">SCROLL TO UNFOLD · TAP TO LOOK CLOSER</p>
        </div>
      </div>
      <div className="life-archive section-wrap">
        <details>
          <summary>
            More moments, fewer words. <span>Explore all {lifePhotos.length} photographs ↗</span>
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
            ←
          </button>
          <p>My camera roll, a little closer.</p>
          <button onClick={() => shift(1)} aria-label="Next photo">
            →
          </button>
        </div>
      </dialog>
    </section>
  );
}
