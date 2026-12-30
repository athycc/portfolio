"use client";
import { RevealWords, RevealCopy } from "./reveal-words";
import { MotionToggle, useAmbientPaused } from "./ambient-motion";
import { useMotionPreference } from "./use-reduced-motion";
import { useRef, useState, useEffect } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useInView,
  type MotionValue,
} from "framer-motion";
import { lifePhotos, type LifePhoto } from "@/data/desk-photos";
import { deskCopy } from "@/data/desk-content";
import Link from "next/link";
import { SectionWipe } from "./section-wipe";
import { captureImageOrigin, animateDialogImage } from "./dialog-image-motion";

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

function ClusterPhoto({
  photo,
  index,
  progress,
  orbit,
  onOpen,
  compact,
  radii,
  onPreview,
}: {
  photo: LifePhoto;
  index: number;
  progress: MotionValue<number>;
  orbit: MotionValue<number>;
  compact: boolean;
  radii: { x: number; y: number };
  onOpen: (id: string) => void;
  onPreview: (photo: LifePhoto | null) => void;
}) {
  const reduced = useMotionPreference();
  const base = (index / (compact ? 8 : 12)) * Math.PI * 2;
  const angle = useTransform(() => base + progress.get() * Math.PI * 1.5 + orbit.get());
  const x = useTransform(angle, (a) => Math.sin(a) * radii.x);
  const y = useTransform(angle, (a) => Math.cos(a) * radii.y);
  const scale = useTransform(angle, (a) => 0.8 + Math.cos(a) * 0.17);
  const opacity = useTransform(angle, (a) => 0.76 + Math.cos(a) * 0.24);
  const rotate = useTransform(angle, (a) => Math.sin(a * 2) * 5);
  const rotateY = useTransform(angle, (a) => Math.sin(a) * -16);
  const layer = useTransform(angle, (a) => Math.round(10 + Math.cos(a) * 4));
  return (
    <motion.button
      className={"cluster-photo cluster-photo-" + index}
      style={{
        x: reduced ? Math.sin(base) * radii.x : x,
        y: reduced ? Math.cos(base) * radii.y : y,
        scale: reduced ? 0.9 : scale,
        opacity: reduced ? 1 : opacity,
        rotate: reduced ? 0 : rotate,
        rotateY: reduced ? 0 : rotateY,
        zIndex: reduced ? 10 + index : layer,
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

export function DeskLife({
  homePreview = false,
  albumHref,
  standalone = false,
}: {
  homePreview?: boolean;
  albumHref?: string;
  standalone?: boolean;
}) {
  const ambientPaused = useAmbientPaused();
  const section = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    album = useRef<HTMLDetailsElement>(null);
  const [index, setIndex] = useState(0),
    [filter, setFilter] = useState("All");
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<LifePhoto | null>(null);
  const [compact, setCompact] = useState(false);
  const [radii, setRadii] = useState({ x: 480, y: 210 });
  const [focused, setFocused] = useState(false);
  const imageOrigin = useRef<DOMRect | undefined>(undefined);
  useEffect(() => {
    if (!standalone) return;
    let frame = 0;
    const openAlbum = () => {
      if (location.hash !== "#photo-album" || !album.current) return;
      album.current.open = true;
      frame = requestAnimationFrame(() =>
        album.current?.scrollIntoView({ behavior: "instant", block: "start" }),
      );
    };
    openAlbum();
    window.addEventListener("hashchange", openAlbum);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", openAlbum);
    };
  }, [standalone]);
  useEffect(() => {
    if (!open || !dialog.current) return;
    const cleanup = animateDialogImage(dialog.current, imageOrigin.current);
    imageOrigin.current = undefined;
    return cleanup;
  }, [open, index]);
  useEffect(() => {
    if (!open) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, [open]);
  const orbit = useMotionValue(0);
  const visible = useInView(section);
  useEffect(() => {
    const media = matchMedia("(max-width:799px)");
    const update = () => {
      setCompact(media.matches);
      const stage = section.current?.firstElementChild as HTMLElement | null;
      const width = stage?.clientWidth || innerWidth,
        height = stage?.clientHeight || innerHeight;
      setRadii({
        x: media.matches ? Math.min(112, width * 0.3) : Math.min(510, width * 0.39),
        y: media.matches ? 138 : Math.min(220, height * 0.25),
      });
    };
    update();
    media.addEventListener("change", update);
    const resize = new ResizeObserver(update);
    if (section.current?.firstElementChild) resize.observe(section.current.firstElementChild);
    return () => {
      media.removeEventListener("change", update);
      resize.disconnect();
    };
  }, []);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const reduced = useMotionPreference();
  useEffect(() => {
    if (reduced || ambientPaused || !visible || preview || open || focused) return;
    let frame = 0,
      previous = 0;
    const tick = (now: number) => {
      if (
        previous &&
        !document.hidden &&
        !section.current?.firstElementChild?.contains(document.activeElement)
      )
        orbit.set(orbit.get() + Math.min((now - previous) / 1000, 0.05) * 0.16);
      previous = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduced, ambientPaused, visible, preview, open, focused, orbit]);
  const photo = lifePhotos[index];
  const gallery = lifePhotos.filter((p) => filter === "All" || p.theme === filter);
  function show(id: string) {
    imageOrigin.current = captureImageOrigin();
    setIndex(lifePhotos.findIndex((p) => p.id === id));
    setPreview(null);
    setOpen(true);
    dialog.current?.showModal();
  }
  function shift(amount: number) {
    setIndex((i) => (i + amount + lifePhotos.length) % lifePhotos.length);
  }
  return (
    <section
      className={
        "desk-life" +
        (homePreview || standalone ? " life-home-preview" : "") +
        (albumHref || standalone ? " life-gallery-intro" : "")
      }
      id="life"
      aria-labelledby="life-title"
    >
      <div className="life-intro section-wrap motion-scene">
        <SectionWipe />
        <p className="life-paragraph">
          <RevealCopy text={deskCopy.life} />
        </p>
      </div>
      <div
        id={standalone ? "photo-gallery" : undefined}
        className={"life-scroll" + (reduced ? " is-still" : "")}
        ref={section}
      >
        <div
          className="life-stage"
          onFocusCapture={() => setFocused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
          }}
        >
          <div className="life-title">
            <h2 id="life-title">
              <RevealWords text="A life beyond" />
              <br />
              <em>
                <RevealWords text="the tabs." />
              </em>
            </h2>
          </div>
          {homePreview ? (
            <Link href={albumHref || "/life#photo-album"} className="life-album-open">
              Open photo album
            </Link>
          ) : (
            <button className="life-album-open" onClick={() => show(featured[0])}>
              Open photo album
            </button>
          )}
          <MotionToggle className="life-motion-toggle" />
          {featured.slice(0, compact ? 8 : 12).map((id, i) => (
            <ClusterPhoto
              key={id}
              photo={lifePhotos.find((p) => p.id === id)!}
              index={i}
              progress={scrollYProgress}
              orbit={orbit}
              radii={radii}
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
      {!homePreview && (
        <div className="life-archive section-wrap">
          <details id="photo-album" ref={album}>
            <summary>
              Photo album <span>Explore all {lifePhotos.length} photographs</span>
            </summary>
            <div className="desk-filters" role="group" aria-label="Filter photographs">
              {["All", "Life", "Org & events", "Volunteering"].map((theme) => (
                <button
                  key={theme}
                  aria-pressed={filter === theme}
                  onClick={() => setFilter(theme)}
                >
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
      )}
      {standalone && (
        <noscript>
          <div className="life-noscript-album">
            {lifePhotos.map((photo) => (
              <a className="noscript-life-photo" key={photo.id} href={photo.src}>
                <img
                  src={photo.thumb}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                />
                <span>{photo.caption}</span>
              </a>
            ))}
          </div>
        </noscript>
      )}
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
          <figure key={photo.id}>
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
