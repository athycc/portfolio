"use client";
import { useEffect, useRef } from "react";
import { useAmbientPaused } from "./ambient-motion";

/** Original 2D bevel lighting, deliberately bounded rather than a second WebGL scene. */
export function PixelField({ mode = "hero" }: { mode?: "hero" | "ribbon" }) {
  const ref = useRef<HTMLCanvasElement>(null),
    paused = useAmbientPaused();
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    const region = canvas.closest<HTMLElement>(".pixel-region") || canvas.parentElement!;
    const interaction =
      mode === "hero" ? canvas.closest<HTMLElement>(".desk-canvas") || region : region;
    let width = 0,
      height = 0,
      columns = 0,
      rows = 0,
      frame = 0,
      visible = false,
      last = 0,
      tick = 0,
      dark = false;
    let pointer = { x: -1000, y: -1000 },
      clock = 0;
    const shade = (v: number) => `rgb(${v} ${v} ${v})`;
    function draw(now: number) {
      frame = 0;
      if (!visible || document.hidden) return;
      if (!paused && now - last < 42) {
        frame = requestAnimationFrame(draw);
        return;
      }
      if (!paused) clock += Math.min(80, now - (last || now));
      last = now;
      ctx!.clearRect(0, 0, width, height);
      const cellW = width / columns,
        cellH = height / rows,
        time = clock / 1100;
      const scroll = Math.max(
        -1,
        Math.min(1, -region.getBoundingClientRect().top / Math.max(height, 1)),
      );
      for (let row = 0; row < rows; row++)
        for (let col = 0; col < columns; col++) {
          const x = col * cellW,
            y = row * cellH;
          // The copy gets a quiet, solid centre. The living field occupies the margins.
          if (
            mode === "hero" &&
            col > columns * 0.21 &&
            col < columns * 0.79 &&
            row > rows * 0.17 &&
            row < rows * 0.87
          )
            continue;
          const distance = Math.hypot((x - pointer.x) / width, (y - pointer.y) / height);
          const impulse = Math.max(0, 1 - distance * 5) * 0.45;
          const wave =
            Math.sin(col * 0.24 + time + scroll * 2) * 0.19 +
            Math.cos(row * 0.28 - time * 0.7) * 0.19 +
            Math.sin((col + row) * 0.11 + time * 0.55) * 0.12 +
            0.5 +
            impulse;
          const level = Math.round(Math.max(0, Math.min(1, wave)) * 6) / 6;
          const tone = Math.round(dark ? 10 + level ** 1.3 * 230 : 22 + level ** 0.7 * 233);
          ctx!.fillStyle = shade(tone);
          ctx!.fillRect(x + 0.5, y + 0.5, cellW - 1, cellH - 1);
          ctx!.fillStyle = shade(Math.min(255, tone + (dark ? 15 : 9)));
          ctx!.fillRect(x + 1, y + 1, cellW - 2, 1);
          ctx!.fillStyle = shade(Math.max(0, tone - 24));
          ctx!.fillRect(x + 1, y + cellH - 2, cellW - 2, 1);
        }
      canvas.dataset.frame = String(++tick);
      canvas.dataset.cells = String(columns * rows);
      canvas.dataset.palette = dark ? "dark" : "light";
      if (!paused) frame = requestAnimationFrame(draw);
    }
    const invalidate = () => {
      if (!frame && visible) frame = requestAnimationFrame(draw);
    };
    function resize() {
      const box = canvas.getBoundingClientRect();
      width = box.width;
      height = box.height;
      if (!width || !height) return;
      const small = innerWidth < 800,
        dpr = Math.min(devicePixelRatio, 1.25);
      columns = Math.min(small ? 32 : 64, Math.max(10, Math.ceil(width / 15)));
      rows =
        mode === "ribbon"
          ? 5
          : Math.min(small ? 24 : 42, Math.max(10, Math.round(height / (width / columns))));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const color = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
      dark = ["#0a0a0a", "rgb(10, 10, 10)"].includes(color);
      invalidate();
    }
    function move(event: PointerEvent) {
      if (paused || event.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
      invalidate();
    }
    const leave = () => {
      pointer = { x: -1000, y: -1000 };
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        last = 0;
        resize();
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    view.observe(canvas);
    const theme = new MutationObserver(resize);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const visibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else {
        last = 0;
        invalidate();
      }
    };
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", resize);
    document.addEventListener("visibilitychange", visibility);
    interaction.addEventListener("pointermove", move, { passive: true });
    interaction.addEventListener("pointerleave", leave);
    resize();
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      view.disconnect();
      theme.disconnect();
      scheme.removeEventListener("change", resize);
      document.removeEventListener("visibilitychange", visibility);
      interaction.removeEventListener("pointermove", move);
      interaction.removeEventListener("pointerleave", leave);
    };
  }, [mode, paused]);
  return (
    <canvas
      className={"pixel-field pixel-field-" + mode}
      ref={ref}
      aria-hidden="true"
      data-paused={paused}
    />
  );
}
