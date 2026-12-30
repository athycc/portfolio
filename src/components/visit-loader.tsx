"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useMotionPreference } from "./use-reduced-motion";
import { motionTiming } from "@/lib/motion";

export function VisitLoader() {
  const [progress, setProgress] = useState(100);
  const frame = useRef(0);
  const reduced = useMotionPreference();
  useEffect(() => {
    if (reduced || performance.now() > 1700) return;
    try {
      if (sessionStorage.getItem("cath-motion-visit")) return;
      sessionStorage.setItem("cath-motion-visit", "1");
    } catch {
      return;
    }
    const start = performance.now();
    setProgress(0);
    const tick = (now: number) => {
      const next = Math.min(100, Math.floor(((now - start) / 650) * 100));
      setProgress(next);
      if (next < 100) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [reduced]);
  return (
    <AnimatePresence>
      {progress < 100 && !reduced && (
        <motion.div
          className="visit-loader"
          role="status"
          aria-label="Opening portfolio"
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: motionTiming.control, ease: motionTiming.ease }}
        >
          <span className="loader-title">Cath</span>
          <span className="loader-number" aria-hidden="true">
            {String(progress).padStart(2, "0")}
            <small>%</small>
          </span>
          <span className="loader-track" aria-hidden="true">
            <span style={{ transform: `scaleX(${progress / 100})` }} />
          </span>
          <button
            onClick={() => {
              cancelAnimationFrame(frame.current);
              setProgress(100);
            }}
          >
            Skip introduction
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
