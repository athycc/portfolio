"use client";
import { useEffect, type RefObject } from "react";

/** Original DOM-based spatial field: native vertical scroll, bounded horizontal pan. */
export function useSpatialGallery(
  enabled: boolean,
  host: RefObject<HTMLDivElement | null>,
  wall: RefObject<HTMLDivElement | null>,
  signature: string,
  count: number,
  onActive: (index: number) => void,
) {
  useEffect(() => {
    if (!enabled || !host.current || !wall.current) return;
    const root = host.current,
      field = wall.current;
    const stage = root.querySelector<HTMLElement>(".project-gallery-stage")!;
    const camera = root.querySelector<HTMLElement>(".project-gallery-camera")!;
    const slots = [...field.querySelectorAll<HTMLElement>(".project-gallery-slot")];
    const lanes = [-0.08, 0.39, -0.4, 0.22, -0.29, 0.4, -0.19];
    const sizes = [0.76, 0.48, 0.5, 0.71, 0.56, 0.5, 0.7];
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
      const step = Math.min(160, Math.max(100, height * 0.17));
      root.dataset.position = current.toFixed(3);
      root.dataset.fieldReady = "true";
      field.style.setProperty("--field-pan", pan.toFixed(2) + "px");
      const nearest = Math.round(current);
      onActive(nearest);
      slots.forEach((slot, index) => {
        const distance = index - current;
        const depth =
          [-70, 35, -120, 10][index % 4] +
          Math.max(0, 1 - Math.abs(distance) / 2.5) * 145 -
          Math.min(180, Math.abs(distance) * 24);
        const x = lanes[index % lanes.length] * width + pan * (1 + depth / 500);
        const y = distance * step + Math.sin(index * 1.7) * 28;
        const rotation = Math.sin(current * 0.6 + index) * 2;
        const turn = Math.sin(distance * 0.4) * 7 + (target - current) * -12;
        const size = Math.min(440, width * sizes[index % sizes.length]);
        const shown = y > -height * 0.75 && y < height * 0.75;
        slot.style.width = size.toFixed(2) + "px";
        slot.style.setProperty("--field-entry", `${(index % 4) * 55}ms`);
        slot.style.setProperty("--field-x", x.toFixed(2) + "px");
        slot.style.setProperty("--field-y", y.toFixed(2) + "px");
        slot.style.setProperty("--field-z", depth + "px");
        slot.style.setProperty("--field-turn", turn.toFixed(2) + "deg");
        slot.style.setProperty("--field-rotate", rotation.toFixed(2) + "deg");
        slot.style.opacity = shown ? "1" : "0";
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
      if (Math.abs(target - current) > 2) current = target;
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
