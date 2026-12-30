"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export function DecodedText({ text }: { text: string }) {
  const [copy, setCopy] = useState(text),
    frame = useRef(0),
    generation = useRef(0),
    root = useRef<HTMLSpanElement>(null);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  useEffect(() => {
    setCopy(text);
  }, [text]);
  const play = useCallback(() => {
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.motionPaused === "true"
    )
      return;
    cancelAnimationFrame(frame.current);
    const start = performance.now(),
      seed = ++generation.current;
    function tick(now: number) {
      const progress = Math.min(1, (now - start) / 420);
      if (
        document.documentElement.dataset.motionPaused === "true" ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        setCopy(text);
        return;
      }
      setCopy(
        [...text]
          .map((char, index) =>
            !/[a-z]/i.test(char) || index / text.length < progress
              ? char
              : String.fromCharCode(
                  (char === char.toUpperCase() ? 65 : 97) +
                    ((index * 7 + Math.floor(now / 46) + seed) % 26),
                ),
          )
          .join(""),
      );
      if (progress < 1) frame.current = requestAnimationFrame(tick);
    }
    frame.current = requestAnimationFrame(tick);
  }, [text]);
  useEffect(() => {
    const control = root.current?.closest("a,button,summary");
    control?.addEventListener("focusin", play);
    return () => control?.removeEventListener("focusin", play);
  }, [play]);
  return (
    <span
      ref={root}
      className="decoded-text pixel-text"
      data-original={text}
      onPointerEnter={play}
      onPointerDown={(event) => {
        if (event.pointerType !== "mouse") play();
      }}
    >
      <span className="pixel-text-ink">{copy}</span>
      <span className="pixel-text-window" aria-hidden="true">
        <span className="pixel-text-grain">{text}</span>
      </span>
    </span>
  );
}
