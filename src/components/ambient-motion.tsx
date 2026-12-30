"use client";
import { useSyncExternalStore } from "react";
import { useMotionPreference } from "./use-reduced-motion";

const eventName = "cath-ambient-motion";
function subscribe(change: () => void) {
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", change);
  window.addEventListener(eventName, change);
  return () => {
    media.removeEventListener("change", change);
    window.removeEventListener(eventName, change);
  };
}
export function useAmbientPaused() {
  return useSyncExternalStore(
    subscribe,
    () =>
      document.documentElement.dataset.motionPaused === "true" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}
export function MotionToggle({ className = "" }: { className?: string }) {
  const paused = useAmbientPaused(),
    reduced = useMotionPreference();
  return (
    <button
      className={"ambient-toggle " + className}
      aria-label={paused ? "Resume ambient animations" : "Pause ambient animations"}
      aria-pressed={paused}
      disabled={reduced}
      title={
        reduced
          ? "Reduced motion is enabled on your device"
          : paused
            ? "Resume ambient animations"
            : "Pause ambient animations"
      }
      onClick={() => {
        if (paused) delete document.documentElement.dataset.motionPaused;
        else document.documentElement.dataset.motionPaused = "true";
        try {
          sessionStorage.setItem("cath-ambient-paused", paused ? "0" : "1");
        } catch {}
        window.dispatchEvent(new Event(eventName));
      }}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
        {paused ? (
          <path d="M5 2.5 13 8l-8 5.5Z" />
        ) : (
          <>
            <rect x="4" y="3" width="2.5" height="10" rx=".6" />
            <rect x="9.5" y="3" width="2.5" height="10" rx=".6" />
          </>
        )}
      </svg>
    </button>
  );
}
