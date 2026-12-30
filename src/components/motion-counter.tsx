"use client";
import { useEffect, useRef, useState } from "react";
import { useAmbientPaused } from "./ambient-motion";

export function MotionCounter({ value }: { value: number }) {
  const root = useRef<HTMLSpanElement>(null),
    [number, setNumber] = useState(value),
    paused = useAmbientPaused();
  useEffect(() => {
    if (paused) {
      setNumber(value);
      return;
    }
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / 750);
          setNumber(Math.round(value * (1 - (1 - progress) ** 3)));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    observer.observe(root.current!);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, paused]);
  return (
    <span className="motion-counter" ref={root} style={{ minWidth: `${String(value).length}ch` }}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">{number}</span>
    </span>
  );
}
