"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { LifePhoto } from "@/data/desk-photos";
import { useMotionPreference } from "./use-reduced-motion";
import { ImageShutter } from "./image-shutter";

export function PhotoStory({
  photos,
  onOpen,
}: {
  photos: LifePhoto[];
  onOpen: (id: string) => void;
}) {
  const root = useRef<HTMLDivElement>(null),
    reduced = useMotionPreference();
  const [ready, setReady] = useState(false),
    [active, setActive] = useState(0);
  useEffect(() => {
    setReady(true);
  }, []);
  const enhanced = ready && !reduced;
  useEffect(() => {
    if (!enhanced || !root.current) return;
    const host = root.current,
      stage = host.querySelector<HTMLElement>(".photo-story-stage")!;
    const cards = [...host.querySelectorAll<HTMLElement>(".story-photo")];
    let frame = 0;
    const update = () => {
      frame = 0;
      const inset = parseFloat(getComputedStyle(stage).top) || 0;
      const range = Math.max(1, host.offsetHeight - stage.offsetHeight);
      const progress = Math.max(
        0,
        Math.min(
          photos.length - 1,
          ((inset - host.getBoundingClientRect().top) / range) * (photos.length - 1),
        ),
      );
      const nearest = Math.round(progress);
      host.dataset.position = progress.toFixed(3);
      setActive((value) => (value === nearest ? value : nearest));
      cards.forEach((card, index) => {
        const distance = index - progress,
          normalized = Math.max(-1.4, Math.min(1.4, distance));
        const current = index === nearest;
        if (!current && card.contains(document.activeElement)) stage.focus({ preventScroll: true });
        card.inert = !current;
        card.setAttribute("aria-hidden", String(!current));
        card.dataset.active = String(current);
        card.style.setProperty("--story-x", `${normalized * (index % 2 ? 100 : -100)}px`);
        card.style.setProperty("--story-y", `${normalized * 72}px`);
        card.style.setProperty("--story-angle", `${normalized * 9}deg`);
        card.style.setProperty("--story-scale", String(1 - Math.abs(normalized) * 0.07));
        // Keep the foreground photograph opaque while the surrounding stack recedes.
        card.style.opacity = String(Math.max(0, 1 - Math.max(0, Math.abs(distance) - 0.55) * 2));
        card.style.zIndex = String(10 - Math.round(Math.abs(distance) * 3));
      });
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      cards.forEach((card) => {
        card.inert = false;
        card.removeAttribute("aria-hidden");
        card.removeAttribute("style");
        delete card.dataset.active;
      });
    };
  }, [enhanced, photos]);
  function move(index: number) {
    const host = root.current!,
      stage = host.querySelector<HTMLElement>(".photo-story-stage")!;
    const step = Math.max(0, Math.min(photos.length - 1, index));
    scrollTo({
      top:
        scrollY +
        host.getBoundingClientRect().top -
        parseFloat(getComputedStyle(stage).top) +
        ((host.offsetHeight - stage.offsetHeight) * step) / Math.max(1, photos.length - 1),
      behavior: "smooth",
    });
  }
  return (
    <div
      className="photo-story"
      ref={root}
      data-enhanced={enhanced}
      role="region"
      aria-label="Life photograph sequence"
      style={{ "--story-count": photos.length } as CSSProperties}
    >
      <div
        className="photo-story-stage"
        tabIndex={-1}
        onKeyDown={(event) => {
          if (!enhanced || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
          event.preventDefault();
          move(active + (event.key === "ArrowRight" ? 1 : -1));
        }}
      >
        <div className="photo-story-stack">
          {photos.map((photo) => (
            <button
              className="story-photo"
              key={photo.id}
              aria-label={"View photograph: " + photo.caption}
              onClick={() => onOpen(photo.id)}
            >
              <div className="story-image">
                <img
                  src={photo.src}
                  width={photo.width}
                  height={photo.height}
                  alt={photo.alt}
                  loading="lazy"
                />
                <ImageShutter />
              </div>
              <span>
                {photo.caption}
                <small>{photo.theme}</small>
              </span>
            </button>
          ))}
        </div>
        {enhanced && (
          <div className="photo-story-controls">
            <button onClick={() => move(active - 1)} disabled={active === 0}>
              Previous photograph
            </button>
            <span aria-live="polite">{photos[active].caption}</span>
            <button onClick={() => move(active + 1)} disabled={active === photos.length - 1}>
              Next photograph
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
