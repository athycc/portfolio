import { motionTiming } from "@/lib/motion";

export function captureImageOrigin() {
  return document.activeElement?.querySelector("img")?.getBoundingClientRect();
}

/** Expand the existing photograph from its opener without moving dialog controls. */
export function animateDialogImage(dialog: HTMLDialogElement, origin?: DOMRect) {
  let animation: Animation | undefined;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const frame = requestAnimationFrame(() => {
    const image = dialog.querySelector<HTMLElement>("figure>img,.object-preview img");
    if (!dialog.open || !image) return;
    if (media.matches) {
      image.dataset.imageTransition = "still";
      return;
    }
    const target = image.getBoundingClientRect();
    const x = origin ? origin.left + origin.width / 2 - target.left - target.width / 2 : 0;
    const y = origin ? origin.top + origin.height / 2 - target.top - target.height / 2 : 10;
    const scale = origin
      ? Math.max(0.08, Math.min(1, origin.width / Math.max(1, target.width)))
      : 0.985;
    image.dataset.imageTransition = "expanding";
    animation = image.animate(
      [
        { transform: `translate3d(${x}px,${y}px,0) scale(${scale})`, opacity: origin ? 0.65 : 0 },
        { transform: "translate3d(0,0,0) scale(1)", opacity: 1 },
      ],
      { duration: motionTiming.content * 1000, easing: "cubic-bezier(.22,1,.36,1)" },
    );
    animation.onfinish = () => {
      image.dataset.imageTransition = "settled";
    };
  });
  const stop = () => {
    if (media.matches) animation?.cancel();
  };
  media.addEventListener("change", stop);
  return () => {
    cancelAnimationFrame(frame);
    animation?.cancel();
    media.removeEventListener("change", stop);
  };
}
