"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion, useInView, useScroll, useTransform, type MotionValue } from "framer-motion";
import { lifePhotos } from "@/data/desk-photos";
import { deskCopy } from "@/data/desk-content";
import { MotionToggle, useAmbientPaused } from "./ambient-motion";
import { useMotionPreference } from "./use-reduced-motion";
import { PixelField } from "./pixel-field";
import { ImageShutter } from "./image-shutter";

const reel = ["aws-scd", "designing", "bouldering", "art"].map(
  (id) => lifePhotos.find((photo) => photo.id === id)!,
);
function PhotoReel() {
  const root = useRef<HTMLElement>(null),
    visible = useInView(root),
    paused = useAmbientPaused();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (paused || !visible) return;
    const interval = setInterval(() => {
      if (!document.hidden) setIndex((value) => (value + 1) % reel.length);
    }, 3800);
    return () => clearInterval(interval);
  }, [paused, visible]);
  const photo = reel[index];
  return (
    <figure className="motion-photo-reel" ref={root} aria-hidden="true" data-photo-id={photo.id}>
      <div className="reel-photo">
        <img
          key={photo.id}
          src={photo.thumb}
          alt=""
          width={photo.width}
          height={photo.height}
          loading="lazy"
        />
        <ImageShutter trigger={index} />
      </div>
      <figcaption>{photo.caption}</figcaption>
    </figure>
  );
}
function FoldBand({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const reduced = useMotionPreference();
  const rotateX = useTransform(progress, [0, 0.42 + index * 0.025, 1], [72, 0, -42]);
  const x = useTransform(
    progress,
    [0, 0.5, 1],
    [(index % 2 ? -1 : 1) * 90, 0, (index % 2 ? 1 : -1) * 30],
  );
  const scaleX = useTransform(progress, [0, 0.5, 1], [0.82, 1, 0.96]);
  return (
    <motion.i
      className="fold-band"
      style={
        {
          "--band-index": index,
          rotateX: reduced ? 0 : rotateX,
          x: reduced ? 0 : x,
          scaleX: reduced ? 1 : scaleX,
        } as CSSProperties
      }
    />
  );
}
function NestedFrame({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const reduced = useMotionPreference();
  const scale = useTransform(progress, [0, 0.3 + index * 0.035, 0.8, 1], [0.15, 1, 1.3, 1.65]);
  const x = useTransform(
    progress,
    [0, 0.5, 1],
    [(index % 2 ? 1 : -1) * 80, 0, (index % 2 ? -1 : 1) * 60],
  );
  const opacity = useTransform(progress, [0, 0.18, 0.68, 1], [0, 1, 1, 0]);
  return (
    <motion.i
      className="nested-frame"
      style={
        {
          "--layer": index,
          scale: reduced ? 1 : scale,
          x: reduced ? 0 : x,
          opacity: reduced ? 0 : opacity,
        } as CSSProperties
      }
    />
  );
}
export function MotionRibbon({ words = false }: { words?: boolean }) {
  const labels = deskCopy.disciplines.split(" · ");
  return (
    <div className={"motion-ribbon pixel-region" + (words ? " has-words" : "")}>
      <div className="ribbon-pixels" aria-hidden="true">
        <PixelField mode="ribbon" />
      </div>
      <div className="ribbon-run" aria-hidden="true">
        <div className="ribbon-track ref-ambient">
          {Array.from({ length: 4 }, (_, repeat) => (
            <span className="ribbon-repeat" key={repeat}>
              {words
                ? labels.map((label) => (
                    <span className="ribbon-keyword" key={label}>
                      {label}
                    </span>
                  ))
                : Array.from({ length: 8 }, (_, index) => (
                    <i key={index} style={{ "--shape-index": index } as CSSProperties} />
                  ))}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
export function MotionDivider() {
  const root = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: root, offset: ["start end", "end start"] });
  return (
    <div className="motion-divider" ref={root}>
      <PhotoReel />
      <div className="fold-bands" aria-hidden="true">
        {Array.from({ length: 7 }, (_, index) => (
          <FoldBand key={index} index={index} progress={scrollYProgress} />
        ))}
        <div className="nested-frames">
          {Array.from({ length: 4 }, (_, index) => (
            <NestedFrame key={index} index={index} progress={scrollYProgress} />
          ))}
        </div>
      </div>
      <MotionToggle className="divider-pause" />
      <MotionRibbon />
    </div>
  );
}
