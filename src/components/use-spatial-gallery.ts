"use client";
import { useEffect, useRef, type RefObject, type CSSProperties } from "react";
import { galleryDepthPose } from "@/lib/gallery-depth";

/** Match the first interactive frame in server HTML instead of waiting for hydration. */
export function initialSpatialStyle(index: number): CSSProperties {
  const pose = galleryDepthPose(index, 0, 100, 100);
  return {
    width: `min(290px, ${pose.width}vw)`,
    "--field-x": `${pose.x}vw`,
    "--field-y": `calc((100dvh - var(--gallery-top, 64px)) * ${pose.y / 100})`,
    "--field-z": `${pose.z}px`,
    "--field-turn": `${pose.turn}deg`,
    "--field-rotate": `${pose.rotation}deg`,
    zIndex: 20 + Math.round(pose.z / 20),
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
      lookX = 0,
      lookY = 0,
      targetLookX = 0,
      targetLookY = 0,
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
      const dt = Math.min(120, now - (previous || now - 16));
      previous = now;
      const blend = 1 - Math.exp(-dt / 85);
      current += (target - current) * blend;
      pan += (targetPan - pan) * blend;
      lookX += (targetLookX - lookX) * blend;
      lookY += (targetLookY - lookY) * blend;
      if (Math.abs(current - target) < 0.001) current = target;
      if (Math.abs(pan - targetPan) < 0.1) pan = targetPan;
      const width = camera.clientWidth,
        height = camera.clientHeight;
      root.dataset.position = current.toFixed(3);
      root.dataset.fieldReady = "true";
      field.style.setProperty("--field-pan", pan.toFixed(2) + "px");
      const nearest = Math.round(current);
      onActive(nearest);
      slots.forEach((slot, index) => {
        const pose = galleryDepthPose(index, current, width, height);
        const depthResponse = 1 + pose.z / 2000;
        const x = pose.x + pan * (1 + pose.z / 1000) + lookX * depthResponse;
        const y = pose.y + lookY * depthResponse;
        const shown = pose.visible;
        slot.style.width = pose.width.toFixed(2) + "px";
        slot.style.setProperty("--field-entry", `${(index % 4) * 55}ms`);
        slot.style.setProperty("--field-x", x.toFixed(2) + "px");
        slot.style.setProperty("--field-y", y.toFixed(2) + "px");
        slot.style.setProperty("--field-z", pose.z + "px");
        slot.style.setProperty("--field-turn", pose.turn.toFixed(2) + "deg");
        slot.style.setProperty("--field-rotate", pose.rotation.toFixed(2) + "deg");
        slot.style.opacity = shown ? pose.opacity.toFixed(3) : "0";
        slot.style.zIndex = String(20 + Math.round(pose.z / 20));
        slot.style.pointerEvents = shown ? "auto" : "none";
        slot.dataset.visible = String(shown);
        slot.dataset.current = String(index === nearest);
        const button = slot.querySelector<HTMLButtonElement>(".project-select");
        if (button) button.tabIndex = shown ? 0 : -1;
      });
      if (
        current !== target ||
        pan !== targetPan ||
        Math.abs(lookX - targetLookX) > 0.1 ||
        Math.abs(lookY - targetLookY) > 0.1
      )
        frame = requestAnimationFrame(draw);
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
      if (event.pointerType === "mouse" && !gesture) {
        const box = camera.getBoundingClientRect();
        targetLookX = ((event.clientX - box.left) / box.width - 0.5) * -20;
        targetLookY = ((event.clientY - box.top) / box.height - 0.5) * -14;
        queue();
      }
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
    const leave = () => {
      targetLookX = 0;
      targetLookY = 0;
      queue();
    };
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    camera.addEventListener("pointerdown", down);
    camera.addEventListener("pointermove", move, { passive: false });
    camera.addEventListener("pointerup", up);
    camera.addEventListener("pointercancel", up);
    camera.addEventListener("click", click, true);
    camera.addEventListener("pointerleave", leave);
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
      camera.removeEventListener("pointerleave", leave);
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
