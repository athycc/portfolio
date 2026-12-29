"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useMotionPreference } from "./use-reduced-motion";

export function SectionMotion() {
  const reduced = useMotionPreference();
  const pathname = usePathname();
  useEffect(() => {
    const elements = [
      ...document.querySelectorAll<HTMLElement>(
        ".section-heading,.experience-context,.projects-intro,.desk-filters,.desk-writing,.life-intro,.life-title,.background-notes > details,.footer-contact,.footer-avatar,.keyboard-panel,.desk-project,.page-heading,.case-heading,.case-sections > section",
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
    let frame = 0;
    function parallax() {
      frame = 0;
      const viewport = innerHeight;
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
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      layers.forEach((layer) => {
        layer.element.classList.remove("scroll-parallax");
        layer.element.style.removeProperty("--parallax-y");
      });
    };
  }, [reduced, pathname]);
  return null;
}
