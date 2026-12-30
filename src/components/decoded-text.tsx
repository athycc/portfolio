"use client";
import { useCallback, useEffect, useRef } from "react";

/** The real glyphs always remain in flow. Only decorative layers are pixelated. */
export function DecodedText({ text }: { text: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const play = useCallback(() => {
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.motionPaused === "true" ||
      !root.current
    )
      return;
    const element = root.current;
    element.classList.add("is-revealed");
    element.dataset.pixelReplay = String(Number(element.dataset.pixelReplay || 0) + 1);
    for (const animation of element.getAnimations({ subtree: true })) {
      if (animation instanceof CSSAnimation && animation.animationName.startsWith("pixel-")) {
        animation.currentTime = Number(animation.effect?.getTiming().delay) || 0;
        animation.play();
      }
    }
  }, []);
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
      <span className="pixel-text-ink">{text}</span>
      <span className="pixel-text-dots" aria-hidden="true">
        {text}
      </span>
      <span className="pixel-text-window" aria-hidden="true">
        <span className="pixel-text-grain">{text}</span>
      </span>
    </span>
  );
}
