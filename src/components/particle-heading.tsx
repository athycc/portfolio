"use client";
import { useEffect, useRef, useState } from "react";
import { useMotionPreference } from "./use-reduced-motion";
type Dot = { x: number; y: number; homeX: number; homeY: number; vx: number; vy: number };
export function ParticleHeading() {
  const host = useRef<HTMLHeadingElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useMotionPreference();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (reduced) {
      setReady(false);
      return;
    }
    const heading = host.current!,
      surface = canvas.current!,
      ctx = surface.getContext("2d");
    if (!ctx) return;
    let dots: Dot[] = [],
      frame = 0,
      visible = false,
      destroyed = false,
      width = 0,
      height = 0;
    let pointer = { x: -1000, y: -1000 };
    function render() {
      frame = 0;
      if (!visible || destroyed) return;
      ctx!.clearRect(0, 0, width, height);
      ctx!.fillStyle = getComputedStyle(heading).color;
      let moving = false,
        displaced = 0;
      for (const dot of dots) {
        const dx = dot.x - pointer.x,
          dy = dot.y - pointer.y,
          distance = Math.hypot(dx, dy);
        if (distance < 52) {
          const force = (1 - distance / 52) * 2.4;
          dot.vx += (dx / Math.max(distance, 1)) * force;
          dot.vy += (dy / Math.max(distance, 1)) * force;
        }
        dot.vx = (dot.vx + (dot.homeX - dot.x) * 0.065) * 0.78;
        dot.vy = (dot.vy + (dot.homeY - dot.y) * 0.065) * 0.78;
        dot.x += dot.vx;
        dot.y += dot.vy;
        const travel = Math.hypot(dot.x - dot.homeX, dot.y - dot.homeY);
        if (travel > 1) displaced++;
        if (travel > 0.08 || Math.abs(dot.vx) + Math.abs(dot.vy) > 0.05) moving = true;
        ctx!.beginPath();
        ctx!.arc(dot.x, dot.y, 0.8, 0, Math.PI * 2);
        ctx!.fill();
      }
      surface.dataset.displaced = String(displaced);
      if (moving) invalidate();
    }
    function invalidate() {
      if (!frame && visible && !destroyed) frame = requestAnimationFrame(render);
    }
    function rebuild() {
      const box = heading.getBoundingClientRect();
      width = Math.ceil(box.width);
      height = Math.ceil(box.height);
      if (!width || !height) return;
      const dpr = Math.min(devicePixelRatio, 1.5);
      surface.width = Math.round(width * dpr);
      surface.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const mask = document.createElement("canvas");
      mask.width = width;
      mask.height = height;
      const ink = mask.getContext("2d", { willReadFrequently: true })!;
      ink.fillStyle = "#fff";
      ink.textBaseline = "top";
      const copy = heading.querySelector(".particle-heading-copy")!;
      const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const style = getComputedStyle(node.parentElement!);
        ink.letterSpacing = style.letterSpacing;
        ink.font =
          style.fontStyle + " " + style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
        for (const match of node.textContent!.matchAll(/\S+/g)) {
          const range = document.createRange();
          range.setStart(node, match.index!);
          range.setEnd(node, match.index! + match[0].length);
          const word = range.getBoundingClientRect();
          ink.fillText(match[0], word.left - box.left, word.top - box.top);
        }
      }
      const pixels = ink.getImageData(0, 0, width, height).data;
      dots = [];
      const step = width < 400 ? 2.4 : 2.8;
      for (let y = 1; y < height; y += step)
        for (let x = 1; x < width; x += step) {
          if (pixels[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] > 110)
            dots.push({
              x: x + (Math.random() - 0.5) * 16,
              y: y + (Math.random() - 0.5) * 12,
              homeX: x,
              homeY: y,
              vx: 0,
              vy: 0,
            });
        }
      surface.dataset.particleCount = String(dots.length);
      setReady(true);
      invalidate();
    }
    const move = (event: PointerEvent) => {
      const box = heading.getBoundingClientRect();
      pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
      invalidate();
    };
    const touch = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return;
      move(event);
      // A short tap needs an impulse even when down/up occur between rendered frames.
      for (const dot of dots) {
        const dx = dot.x - pointer.x,
          dy = dot.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 70) {
          const force = (1 - distance / 70) * 12;
          dot.vx += (dx / Math.max(distance, 1)) * force;
          dot.vy += (dy / Math.max(distance, 1)) * force;
        }
      }
      invalidate();
    };
    const release = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") leave();
    };
    const leave = () => {
      pointer = { x: -1000, y: -1000 };
      invalidate();
    };
    const resize = new ResizeObserver(rebuild);
    resize.observe(heading);
    const view = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) invalidate();
        else {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      },
      { threshold: 0.05 },
    );
    view.observe(heading);
    const theme = new MutationObserver(invalidate);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    heading.addEventListener("pointermove", move, { passive: true });
    heading.addEventListener("pointerleave", leave);
    heading.addEventListener("pointerdown", touch, { passive: true });
    heading.addEventListener("pointerup", release);
    heading.addEventListener("pointercancel", release);
    void document.fonts.ready.then(() => {
      if (!destroyed) rebuild();
    });
    return () => {
      destroyed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      theme.disconnect();
      heading.removeEventListener("pointermove", move);
      heading.removeEventListener("pointerleave", leave);
      heading.removeEventListener("pointerdown", touch);
      heading.removeEventListener("pointerup", release);
      heading.removeEventListener("pointercancel", release);
    };
  }, [reduced]);
  return (
    <h2
      ref={host}
      className="particle-heading"
      data-ready={ready}
      aria-label="Let’s make something work."
    >
      <span className="particle-heading-copy">
        Let’s make
        <br />
        <em>something work.</em>
      </span>
      <canvas ref={canvas} aria-hidden="true" />
    </h2>
  );
}
