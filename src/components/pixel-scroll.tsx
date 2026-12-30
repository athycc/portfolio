"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useAmbientPaused } from "./ambient-motion";
import { motionTiming } from "@/lib/motion";

type Group = { host: HTMLElement; words: HTMLElement[]; last: number };
const clamp = (n: number) => Math.max(0, Math.min(1, n));

/** One viewport-bounded scroll pass replaces hundreds of independently ticking word animations. */
export function PixelScroll() {
  const path = usePathname(),
    paused = useAmbientPaused();
  useEffect(() => {
    const managed = new Set<HTMLElement>();
    if (paused) {
      document
        .querySelectorAll<HTMLElement>(".pixel-text")
        .forEach((word) => word.getAnimations({ subtree: true }).forEach((a) => a.cancel()));
      return;
    }
    const groups = new Map<HTMLElement, Group>(),
      visible = new Set<HTMLElement>();
    const replaying = new Set<HTMLElement>();
    let frame = 0,
      scanFrame = 0;
    function paint(group: Group, progress: number) {
      if (Math.abs(group.last - progress) < 0.002) return;
      group.last = progress;
      group.host.dataset.pixelPosition = progress.toFixed(3);
      const stagger = 0.28;
      group.words.forEach((word, index) => {
        word.dataset.pixelScroll = "true";
        const p = clamp(
          progress * (1 + stagger) - (index / Math.max(1, group.words.length - 1)) * stagger,
        ).toFixed(3);
        if (word.dataset.pixelProgress === p) return;
        word.style.setProperty("--pixel-progress", p);
        word.dataset.pixelProgress = p;
      });
    }
    function update() {
      frame = 0;
      if (document.hidden) return;
      const viewport = innerHeight;
      for (const host of visible) {
        const group = groups.get(host);
        if (!group || !host.isConnected) continue;
        if (host.closest("[hidden],[inert],dialog:not([open])")) continue;
        const box = host.getBoundingClientRect();
        if (!box.width || !box.height) continue;
        const hero = host.closest(".hero-statement");
        const progress = hero
          ? clamp(scrollY / (viewport * 0.65))
          : clamp(
              (viewport * 0.9 - box.top) /
                (viewport * 0.52 + Math.min(box.height, viewport) * 0.25),
            );
        paint(group, progress);
      }
    }
    const queue = () => {
      for (const word of replaying)
        word.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      replaying.clear();
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const host = entry.target as HTMLElement,
            group = groups.get(host);
          if (!group) continue;
          if (entry.isIntersecting) visible.add(host);
          else {
            visible.delete(host);
            if (group.last >= 0) paint(group, entry.boundingClientRect.top < 0 ? 1 : 0);
          }
        }
        queue();
      },
      { rootMargin: "120px 0px" },
    );
    function scan() {
      scanFrame = 0;
      observer.disconnect();
      visible.clear();
      groups.clear();
      for (const word of managed) if (!word.isConnected) managed.delete(word);
      for (const word of document.querySelectorAll<HTMLElement>(".pixel-text")) {
        if (word.closest(".desk-topbar")) continue;
        const host =
          word.closest<HTMLElement>(".reveal-words") ||
          word.closest<HTMLElement>("h1,h2,h3,h4,p,a,button,summary") ||
          word;
        let group = groups.get(host);
        if (!group) {
          group = { host, words: [], last: -1 };
          groups.set(host, group);
        }
        group.words.push(word);
        managed.add(word);
      }
      for (const host of groups.keys()) observer.observe(host);
    }
    const changes = new MutationObserver((records) => {
      if (
        records.some((r) =>
          [...r.addedNodes, ...r.removedNodes].some((n) => n instanceof HTMLElement),
        ) &&
        !scanFrame
      )
        scanFrame = requestAnimationFrame(scan);
    });
    // Interaction is delegated once, rather than a focus listener and React hook on every word.
    function replay(word: HTMLElement) {
      if (
        matchMedia("(prefers-reduced-motion: reduce)").matches ||
        document.documentElement.dataset.motionPaused === "true"
      )
        return;
      word.dataset.pixelReplay = String(Number(word.dataset.pixelReplay || 0) + 1);
      replaying.add(word);
      word.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      const dots = word.querySelector<HTMLElement>(".pixel-text-dots"),
        window = word.querySelector<HTMLElement>(".pixel-text-window"),
        grain = word.querySelector<HTMLElement>(".pixel-text-grain");
      const timing = { duration: motionTiming.pixel * 1000, easing: "cubic-bezier(.22,1,.36,1)" };
      dots?.animate([{ opacity: 0.95 }, { opacity: 0 }], timing);
      window?.animate(
        [
          { transform: "translateX(-100%)", opacity: 0 },
          { opacity: 1, offset: 0.15 },
          { transform: "translateX(200%)", opacity: 0 },
        ],
        timing,
      );
      grain?.animate(
        [{ transform: "translateX(50%)" }, { transform: "translateX(-100%)" }],
        timing,
      );
    }
    const over = (event: PointerEvent) => {
      const word = (event.target as Element)?.closest<HTMLElement>(".pixel-text");
      if (word && !word.contains(event.relatedTarget as Node | null)) replay(word);
    };
    const down = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        const word = (event.target as Element)?.closest<HTMLElement>(".pixel-text");
        if (word) replay(word);
      }
    };
    const focus = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      if (target.matches("a,button,summary"))
        target.querySelectorAll<HTMLElement>(".pixel-text").forEach(replay);
    };
    changes.observe(document.body, { childList: true, subtree: true });
    scan();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    document.addEventListener("visibilitychange", queue);
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("pointerdown", down, { passive: true });
    document.addEventListener("focusin", focus);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(scanFrame);
      observer.disconnect();
      changes.disconnect();
      for (const word of replaying)
        word.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      document.removeEventListener("visibilitychange", queue);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("focusin", focus);
      for (const word of managed) {
        word.getAnimations({ subtree: true }).forEach((a) => a.cancel());
        delete word.dataset.pixelScroll;
        delete word.dataset.pixelProgress;
        word.style.removeProperty("--pixel-progress");
      }
      for (const host of groups.keys()) delete host.dataset.pixelPosition;
    };
  }, [path, paused]);
  return null;
}
