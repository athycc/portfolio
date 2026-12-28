"use client";
import { useEffect } from "react";
import { useMotionPreference } from "./use-reduced-motion";

export function SectionMotion() {
  const reduced = useMotionPreference();
  useEffect(() => {
    const elements = [
      ...document.querySelectorAll<HTMLElement>(
        ".section-heading,.experience-context,.projects-intro,.desk-filters,.desk-writing,.life-intro,.life-title,.background-notes > details,.footer-contact,.footer-avatar,.keyboard-panel,.desk-project",
      ),
    ];
    if (reduced) {
      elements.forEach((el) => el.classList.remove("section-reveal", "is-revealed"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -25px 0px" },
    );
    elements.forEach((el, index) => {
      el.style.setProperty("--reveal-delay", `${(index % 3) * 70}ms`);
      el.classList.add("section-reveal");
      observer.observe(el);
    });
    const layers = [
      ...document.querySelectorAll<HTMLElement>(
        ".desk-object,.section-heading,.experience-context,.projects-intro,.desk-writing,.life-intro,.background-notes > details,.footer-contact,.footer-avatar",
      ),
    ].map((element, index) => ({
      element,
      last: 0,
      depth: element.classList.contains("desk-object") ? (index % 2 ? -22 : 26) : 44,
    }));
    let frame = 0,
      galleryActive = false;
    function parallax() {
      frame = 0;
      const viewport = innerHeight;
      const phone = innerWidth < 800;
      const gallery =
        phone || galleryActive
          ? [...document.querySelectorAll<HTMLElement>(".project-gallery-slot")]
          : [];
      galleryActive = phone;
      // Measure untransformed slots, so card perspective cannot feed back into scroll progress.
      const poses = gallery.map((slot, index) => {
        const box = slot.getBoundingClientRect();
        const progress = Math.max(
          -1,
          Math.min(1, (viewport / 2 - box.top - box.height / 2) / (viewport / 2 + box.height / 2)),
        );
        return {
          card: slot.querySelector<HTMLElement>(".desk-project")!,
          progress,
          side: index % 2 ? -1 : 1,
        };
      });
      for (const { card, progress, side } of poses) {
        const active = phone && !card.classList.contains("is-selected");
        card.style.setProperty("--gallery-y", (active ? progress * -22 : 0).toFixed(2) + "px");
        card.style.setProperty(
          "--gallery-z",
          (active ? -Math.abs(progress) * 85 : 0).toFixed(2) + "px",
        );
        card.style.setProperty(
          "--gallery-turn",
          (active ? progress * side * 20 : 0).toFixed(2) + "deg",
        );
        card.style.setProperty(
          "--gallery-scale",
          (active ? 1 - Math.abs(progress) * 0.075 : 1).toFixed(4),
        );
        card.style.setProperty(
          "--gallery-opacity",
          (active ? 1 - Math.abs(progress) * 0.18 : 1).toFixed(4),
        );
      }
      for (const layer of layers) {
        const box = layer.element.getBoundingClientRect(),
          top = box.top - layer.last;
        if (top > viewport + 300 || top + box.height < -300) continue;
        const progress = Math.max(
          -1,
          Math.min(1, (viewport / 2 - top - box.height / 2) / (viewport + box.height / 2)),
        );
        layer.last = progress * layer.depth;
        layer.element.style.setProperty("--parallax-y", layer.last.toFixed(2) + "px");
      }
    }
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(parallax);
    };
    layers.forEach((layer) => layer.element.classList.add("scroll-parallax"));
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    const changes = new MutationObserver(scroll);
    const list = document.querySelector(".desk-project-list");
    if (list) changes.observe(list, { childList: true, subtree: true });
    scroll();
    return () => {
      observer.disconnect();
      changes.disconnect();
      document.querySelectorAll<HTMLElement>(".desk-project").forEach((card) => {
        [
          "--gallery-y",
          "--gallery-z",
          "--gallery-turn",
          "--gallery-scale",
          "--gallery-opacity",
        ].forEach((name) => card.style.removeProperty(name));
      });
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      layers.forEach((layer) => {
        layer.element.classList.remove("scroll-parallax");
        layer.element.style.removeProperty("--parallax-y");
      });
    };
  }, [reduced]);
  return null;
}
