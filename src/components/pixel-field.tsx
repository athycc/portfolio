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
      dark = false,
      scrollUntil = 0,
      movingTiles = false;
    let pointer = { x: -1000, y: -1000 },
      clock = 0,
      touchActive = false;
    let releaseTimer: ReturnType<typeof setTimeout> | null = null;
    const shades = Array.from({ length: 256 }, (_, v) => `rgb(${v} ${v} ${v})`);
    const shade = (v: number) => shades[v];
    let radius = new Float32Array(0),
      offsetsX = new Float32Array(0),
      offsetsY = new Float32Array(0),
      turns = new Float32Array(0);
    function draw(now: number) {
      frame = 0;
      if (!visible || document.hidden) return;
      const engaged = pointer.x >= 0 || movingTiles;
      if (!paused && (now - last < (engaged ? 42 : 84) || (!engaged && now < scrollUntil))) {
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
      const phase = clock / 4800 + scroll * 0.4;
      const pattern = ((Math.floor(phase) % 3) + 3) % 3;
      const mix = Math.max(0, (phase - Math.floor(phase) - 0.72) / 0.28);
      // Reuse row/column waves instead of repeating trigonometry for every tile.
      function preparePattern(style: number) {
        if (style === 0) {
          const xs = Array.from(
            { length: columns },
            (_, col) => Math.sin(col * 0.24 + time + scroll * 2) * 0.19,
          );
          const ys = Array.from(
            { length: rows },
            (_, row) => Math.cos(row * 0.28 - time * 0.7) * 0.19,
          );
          const diagonals = Array.from(
            { length: columns + rows },
            (_, i) => Math.sin(i * 0.11 + time * 0.55) * 0.12,
          );
          return (col: number, row: number) => 0.5 + xs[col] + ys[row] + diagonals[col + row];
        }
        if (style === 1) {
          const differences = Array.from(
            { length: columns + rows },
            (_, i) => Math.sin((i - rows) * 0.33 + time * 0.5) * 0.32,
          );
          const sums = Array.from(
            { length: columns + rows },
            (_, i) => Math.cos(i * 0.15 - time * 0.4) * 0.2,
          );
          return (col: number, row: number) =>
            0.5 + differences[col - row + rows] + sums[col + row];
        }
        const xs = Array.from(
          { length: columns },
          (_, col) => Math.cos(col * 0.16 + time * 0.4) * 0.16,
        );
        return (col: number, row: number) =>
          0.5 + Math.sin(radius[row * columns + col] - time) * 0.35 + xs[col];
      }
      const basePattern = preparePattern(pattern),
        nextPattern = mix > 0 ? preparePattern((pattern + 1) % 3) : null;
      const hasPointer = pointer.x >= 0 && pointer.y >= 0;
      const reach = Math.min(150, Math.max(90, width * 0.17));
      let displaced = 0,
        maximum = 0;
      for (let row = 0; row < rows; row++)
        for (let col = 0; col < columns; col++) {
          const x = col * cellW,
            y = row * cellH;
          const index = row * columns + col;
          const dx = x + cellW / 2 - pointer.x,
            dy = y + cellH / 2 - pointer.y;
          const distance =
            hasPointer && !paused && Math.abs(dx) < reach && Math.abs(dy) < reach
              ? Math.hypot(dx, dy)
              : reach;
          const influence = Math.max(0, 1 - distance / reach);
          // Push a real opening into the field. Every tile retains its own eased pose.
          const force = influence ** 2 * 74;
          offsetsX[index] += ((dx / Math.max(1, distance)) * force - offsetsX[index]) * 0.24;
          offsetsY[index] += ((dy / Math.max(1, distance)) * force - offsetsY[index]) * 0.24;
          turns[index] += (influence * Math.sin(col + row * 2) * 0.32 - turns[index]) * 0.24;
          const displacement = Math.hypot(offsetsX[index], offsetsY[index]);
          const moved = displacement > 0.15;
          if (moved) {
            displaced++;
            maximum = Math.max(maximum, displacement);
            ctx!.save();
            ctx!.translate(x + cellW / 2 + offsetsX[index], y + cellH / 2 + offsetsY[index]);
            ctx!.rotate(turns[index]);
            ctx!.translate(-x - cellW / 2, -y - cellH / 2);
          }
          const impulse = influence * 0.45;
          const base = basePattern(col, row);
          const wave =
            (nextPattern ? base * (1 - mix) + nextPattern(col, row) * mix : base) + impulse;
          const level = Math.round(Math.max(0, Math.min(1, wave)) * 6) / 6;
          const tone = Math.round(
            mode === "hero"
              ? dark
                ? 10 + level * 34
                : 230 + level * 25
              : dark
                ? 10 + level ** 1.3 * 230
                : 22 + level ** 0.7 * 233,
          );
          ctx!.fillStyle = shade(tone);
          ctx!.fillRect(x + 0.5, y + 0.5, cellW - 1, cellH - 1);
          ctx!.fillStyle = shade(Math.min(255, tone + (dark ? 15 : 9)));
          ctx!.fillRect(x + 1, y + 1, cellW - 2, 1);
          ctx!.fillStyle = shade(Math.max(0, tone - 24));
          ctx!.fillRect(x + 1, y + cellH - 2, cellW - 2, 1);
          if (moved) ctx!.restore();
        }
      canvas.dataset.displaced = String(displaced);
      movingTiles = displaced > 0;
      canvas.dataset.displacement = maximum.toFixed(2);
      canvas.dataset.frame = String(++tick);
      canvas.dataset.cells = String(columns * rows);
      canvas.dataset.columns = String(columns);
      canvas.dataset.rows = String(rows);
      canvas.dataset.palette = dark ? "dark" : "light";
      canvas.dataset.pattern = String(pattern);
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
        dpr = Math.min(devicePixelRatio, small ? 1 : 1.25);
      const previousColumns = columns,
        previousRows = rows;
      columns = Math.min(small ? 32 : 64, Math.max(10, Math.ceil(width / 15)));
      rows =
        mode === "ribbon"
          ? 5
          : Math.min(small ? 24 : 42, Math.max(10, Math.round(height / (width / columns))));
      if (small && mode === "hero") {
        // Preserve square faces on a tall phone canvas while keeping the same cell budget.
        const side = Math.max(18, Math.sqrt((width * height) / 768));
        columns = Math.min(32, Math.max(10, Math.floor(width / side)));
        rows = Math.min(
          Math.floor(768 / columns),
          Math.max(10, Math.round(height / (width / columns))),
        );
      }
      radius = Float32Array.from(
        { length: columns * rows },
        (_, i) =>
          Math.hypot(((i % columns) - columns * 0.5) * 0.8, Math.floor(i / columns) - rows * 0.5) *
          0.48,
      );
      if (columns !== previousColumns || rows !== previousRows) {
        offsetsX = new Float32Array(columns * rows);
        offsetsY = new Float32Array(columns * rows);
        turns = new Float32Array(columns * rows);
      }
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const color = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
      dark = ["#0a0a0a", "rgb(10, 10, 10)"].includes(color);
      invalidate();
    }
    function position(clientX: number, clientY: number) {
      if (paused) return;
      if (releaseTimer) clearTimeout(releaseTimer);
      const box = canvas.getBoundingClientRect();
      pointer = { x: clientX - box.left, y: clientY - box.top };
      invalidate();
    }
    function move(event: PointerEvent) {
      if (event.pointerType === "touch") touchActive = true;
      position(event.clientX, event.clientY);
    }
    const clearPointer = () => {
      pointer = { x: -1000, y: -1000 };
      invalidate();
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType !== "touch" && !touchActive) clearPointer();
    };
    // Passive touch listeners continue tracking during native page scrolling.
    const touch = (event: TouchEvent) => {
      const finger = event.touches[0];
      if (!finger) return;
      touchActive = true;
      position(finger.clientX, finger.clientY);
    };
    const release = () => {
      touchActive = false;
      if (releaseTimer) clearTimeout(releaseTimer);
      // A quick tap must survive long enough to draw, rather than clearing before its first frame.
      releaseTimer = setTimeout(clearPointer, 650);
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
    const scroll = () => {
      scrollUntil = performance.now() + 100;
    };
    window.addEventListener("scroll", scroll, { passive: true });
    scheme.addEventListener("change", resize);
    document.addEventListener("visibilitychange", visibility);
    interaction.addEventListener("pointermove", move, { passive: true });
    interaction.addEventListener("pointerleave", leave);
    interaction.addEventListener("pointerdown", move, { passive: true });
    interaction.addEventListener("touchstart", touch, { passive: true });
    interaction.addEventListener("touchmove", touch, { passive: true });
    interaction.addEventListener("touchend", release, { passive: true });
    interaction.addEventListener("touchcancel", release, { passive: true });
    resize();
    return () => {
      cancelAnimationFrame(frame);
      if (releaseTimer) clearTimeout(releaseTimer);
      resizeObserver.disconnect();
      view.disconnect();
      theme.disconnect();
      scheme.removeEventListener("change", resize);
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("visibilitychange", visibility);
      interaction.removeEventListener("pointermove", move);
      interaction.removeEventListener("pointerleave", leave);
      interaction.removeEventListener("pointerdown", move);
      interaction.removeEventListener("touchstart", touch);
      interaction.removeEventListener("touchmove", touch);
      interaction.removeEventListener("touchend", release);
      interaction.removeEventListener("touchcancel", release);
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
