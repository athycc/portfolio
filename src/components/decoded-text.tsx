"use client";
import { useEffect, useRef, useState } from "react";

export function DecodedText({ text }: { text: string }) {
  const [copy, setCopy] = useState(text),
    frame = useRef(0),
    generation = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  useEffect(() => {
    setCopy(text);
  }, [text]);
  function play() {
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
  }
  return (
    <span
      className="decoded-text"
      data-original={text}
      onPointerEnter={play}
      onPointerDown={(event) => {
        if (event.pointerType !== "mouse") play();
      }}
    >
      <span>{copy}</span>
    </span>
  );
}
