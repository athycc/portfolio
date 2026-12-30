"use client";
import { useEffect, useRef, type RefObject, type CSSProperties } from "react";

const sizes = [0.4, 0.28, 0.34, 0.42, 0.3, 0.38, 0.26];
const lanes = [-0.16, 0.34, -0.38, 0.2, -0.24, 0.4, -0.05];
const clampDepth = (value: number) => Math.max(-1400, Math.min(480, value));

/** Match the first interactive frame in server HTML instead of waiting for hydration. */
export function initialSpatialStyle(index: number): CSSProperties {
  const depth = clampDepth(125 - index * 260);
  return {
    width: `min(290px, calc(100vw * ${sizes[index % sizes.length]}))`,
    "--field-x": `calc(100vw * ${lanes[index % lanes.length] + Math.sin(index * 1.3) * 0.11})`,
    "--field-y": `calc(${index * 0.82} * min(165px, max(100px, (100dvh - var(--gallery-top, 64px)) * .17)) + (100dvh - var(--gallery-top, 64px)) * ${(Math.sin(index * 1.7) * 0.075).toFixed(4)})`,
    "--field-z": `${depth}px`,
    "--field-turn": `${(Math.sin(index * 0.45) * 12).toFixed(2)}deg`,
    "--field-rotate": `${(Math.sin(index) * 2).toFixed(2)}deg`,
    zIndex: 20 + Math.round(depth / 20),
    opacity: index < 6 ? 1 : 0,
    pointerEvents: index < 6 ? "auto" : "none",
  } as CSSProperties;
}

/** Original DOM-based spatial field: native vertical scroll, bounded horizontal pan. */
export function useSpatialGallery(
  enabled: boolean,
  host: RefObject<HTMLDivElement | null>,
  wall: RefObject<HTMLDivElement | null>,
  signature: string,
  count: number,
  onActive: (index: number) => void,
) {
  const previousSignature = useRef("");
  useEffect(() => {
    if (!enabled || !host.current || !wall.current) return;
    const root = host.current,
      field = wall.current;
    const stage = root.querySelector<HTMLElement>(".project-gallery-stage")!;
    const camera = root.querySelector<HTMLElement>(".project-gallery-camera")!;
    if (
      previousSignature.current &&
      previousSignature.current !== signature &&
      root.getBoundingClientRect().top < innerHeight
    ) {
      scrollTo({
        top: scrollY + root.getBoundingClientRect().top - parseFloat(getComputedStyle(stage).top),
        behavior: "instant",
      });
    }
    previousSignature.current = signature;
    const slots = [...field.querySelectorAll<HTMLElement>(".project-gallery-slot")];
    let frame = 0,
      current = 0,
      target = 0,
      pan = 0,
      targetPan = 0,
      previous = 0;
    let gesture: {
      id: number;
      x: number;
      y: number;
      pan: number;
      dragging: boolean;
      lastX: number;
      velocity: number;
    } | null = null;
    let suppressClick = false;
    let visible = false;
    const clampPan = (x: number) =>
      Math.max(-camera.clientWidth * 0.38, Math.min(camera.clientWidth * 0.38, x));
    function readTarget() {
      const span = Math.max(1, root.offsetHeight - stage.offsetHeight);
      target = Math.max(
        0,
        Math.min(
          count - 1,
          ((parseFloat(getComputedStyle(stage).top) - root.getBoundingClientRect().top) / span) *
            (count - 1),
        ),
      );
    }
    function draw(now: number) {
      frame = 0;
      if (!visible) return;
      const dt = Math.min(40, now - (previous || now - 16));
      previous = now;
      const blend = 1 - Math.exp(-dt / 85);
      current += (target - current) * blend;
      pan += (targetPan - pan) * blend;
      if (Math.abs(current - target) < 0.001) current = target;
      if (Math.abs(pan - targetPan) < 0.1) pan = targetPan;
      const width = camera.clientWidth,
        height = camera.clientHeight;
      const step = Math.min(165, Math.max(100, height * 0.17));
      root.dataset.position = current.toFixed(3);
      root.dataset.fieldReady = "true";
      field.style.setProperty("--field-pan", pan.toFixed(2) + "px");
      const nearest = Math.round(current);
      onActive(nearest);
      slots.forEach((slot, index) => {
        const distance = index - current;
        // Travel through the field, rather than lifting a flat wall vertically.
        // Position is derived only from scroll progress, so reverse scroll retraces it.
        const depth = clampDepth(125 - distance * 260);
        const drift = Math.sin(current * 0.8 + index * 1.3) * 0.11 + Math.sin(current * 0.4) * 0.08;
        const x = (lanes[index % lanes.length] + drift) * width + pan * (1 + depth / 1000);
        const y = distance * step * 0.82 + Math.sin(index * 1.7) * height * 0.075;
        const rotation = Math.sin(current * 0.6 + index) * 2;
        const turn = Math.sin(distance * 0.45) * 12;
        const size = Math.min(290, width * sizes[index % sizes.length]);
        const fade = Math.min(1, Math.max(0, (distance + 1.75) / 0.4), Math.max(0, 6 - distance));
        const shown = fade > 0 && y > -height * 0.9 && y < height * 0.9;
        slot.style.width = size.toFixed(2) + "px";
        slot.style.setProperty("--field-entry", `${(index % 4) * 55}ms`);
        slot.style.setProperty("--field-x", x.toFixed(2) + "px");
        slot.style.setProperty("--field-y", y.toFixed(2) + "px");
        slot.style.setProperty("--field-z", depth + "px");
        slot.style.setProperty("--field-turn", turn.toFixed(2) + "deg");
        slot.style.setProperty("--field-rotate", rotation.toFixed(2) + "deg");
        slot.style.opacity = shown ? fade.toFixed(3) : "0";
        slot.style.zIndex = String(20 + Math.round(depth / 20));
        slot.style.pointerEvents = shown ? "auto" : "none";
        slot.dataset.visible = String(shown);
        slot.dataset.current = String(index === nearest);
        const button = slot.querySelector<HTMLButtonElement>(".project-select");
        if (button) button.tabIndex = shown ? 0 : -1;
      });
      if (current !== target || pan !== targetPan) frame = requestAnimationFrame(draw);
    }
    const queue = () => {
      if (!frame && visible) frame = requestAnimationFrame(draw);
    };
    const scroll = () => {
      readTarget();
      queue();
    };
    const down = (event: PointerEvent) => {
      if (event.button !== 0) return;
      suppressClick = false;
      gesture = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        pan: targetPan,
        dragging: false,
        lastX: event.clientX,
        velocity: 0,
      };
    };
    const move = (event: PointerEvent) => {
      if (!gesture || gesture.id !== event.pointerId) return;
      const dx = event.clientX - gesture.x,
        dy = event.clientY - gesture.y;
      if (!gesture.dragging && Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        gesture.dragging = true;
        suppressClick = true;
        camera.setPointerCapture(event.pointerId);
        camera.dataset.dragging = "true";
      }
      if (!gesture.dragging) return;
      event.preventDefault();
      gesture.velocity = event.clientX - gesture.lastX;
      gesture.lastX = event.clientX;
      targetPan = clampPan(gesture.pan + dx);
      queue();
    };
    const up = (event: PointerEvent) => {
      if (!gesture || gesture.id !== event.pointerId) return;
      if (gesture.dragging) {
        targetPan = clampPan(targetPan + gesture.velocity * 3);
        queue();
      }
      gesture = null;
      delete camera.dataset.dragging;
      if (camera.hasPointerCapture(event.pointerId)) camera.releasePointerCapture(event.pointerId);
    };
    const click = (event: MouseEvent) => {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopPropagation();
      suppressClick = false;
    };
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    camera.addEventListener("pointerdown", down);
    camera.addEventListener("pointermove", move, { passive: false });
    camera.addEventListener("pointerup", up);
    camera.addEventListener("pointercancel", up);
    camera.addEventListener("click", click, true);
    const visibility = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          readTarget();
          current = target;
          previous = 0;
          queue();
        } else {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      },
      { rootMargin: "200px 0px" },
    );
    visibility.observe(root);
    return () => {
      visibility.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      camera.removeEventListener("pointerdown", down);
      camera.removeEventListener("pointermove", move);
      camera.removeEventListener("pointerup", up);
      camera.removeEventListener("pointercancel", up);
      camera.removeEventListener("click", click, true);
      delete camera.dataset.dragging;
      delete root.dataset.fieldReady;
      field.style.removeProperty("--field-pan");
      slots.forEach((slot) => {
        slot.removeAttribute("style");
        delete slot.dataset.visible;
        delete slot.dataset.current;
        slot.querySelector(".project-select")?.removeAttribute("tabindex");
      });
    };
  }, [enabled, host, wall, signature, count, onActive]);
}
