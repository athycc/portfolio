"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useAmbientPaused } from "./ambient-motion";

export function ImageShutter({
  trigger = 0,
  kind = "tiles",
}: {
  trigger?: number;
  kind?: "tiles" | "bands";
}) {
  const root = useRef<HTMLSpanElement>(null),
    [run, setRun] = useState(0),
    paused = useAmbientPaused();
  useEffect(() => {
    if (paused || !root.current) return;
    const parent = root.current.parentElement!;
    const play = () => setRun((value) => value + 1);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          play();
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    if (kind === "tiles") observer.observe(parent);
    parent.addEventListener("pointerenter", play);
    parent.addEventListener("focusin", play);
    parent.addEventListener("touchstart", play, { passive: true });
    return () => {
      observer.disconnect();
      parent.removeEventListener("pointerenter", play);
      parent.removeEventListener("focusin", play);
      parent.removeEventListener("touchstart", play);
    };
  }, [paused, trigger, kind]);
  return (
    <span
      ref={root}
      key={`${trigger}-${run}`}
      className="image-shutter"
      aria-hidden="true"
      data-kind={kind}
      data-running={!paused && run > 0}
    >
      {Array.from({ length: kind === "bands" ? 7 : 40 }, (_, index) => (
        <i
          key={index}
          style={
            {
              "--band-index": index,
              "--tile-delay": `${kind === "bands" ? index * 36 : ((index % 8) + Math.floor(index / 8)) * 24}ms`,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}
