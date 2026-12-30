"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useMotionPreference } from "./use-reduced-motion";

export function SectionMotion() {
  const reduced = useMotionPreference();
  const pathname = usePathname();
  useEffect(() => {
    const selector =
      ".section-heading,.experience-context,.projects-intro,.desk-filters,.desk-writing,.life-intro,.life-title,.background-notes > details,.footer-contact,.footer-avatar,.keyboard-panel,.desk-project,.page-heading,.case-heading,.case-sections > section,.reveal-words,.contact-intro > div,.contact-form,.filters,.background-content > article,.background-columns > div > p,.volunteer-role,.experience-card details li,.work-item .project-role,.work-item h2,.work-item .project-summary,.project-archive,.scene-wipe,.experience-summary,.experience-period,.experience-org,.life-paragraph,.experience-context>p,.case-role,.case-note,.case-sections>section>p,.case-sections>section>ul>li,.desk-writing>a,.footer-contact-list>*,.contact-form>label,.contact-form>.form-note";
    const motionSelector = selector + ",.pixel-text";
    const elements = new Set(document.querySelectorAll<HTMLElement>(motionSelector));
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
    let index = 0;
    const observe = (el: HTMLElement) => {
      el.style.setProperty("--reveal-delay", `${(index++ % 3) * 70}ms`);
      el.classList.add("section-reveal");
      observer.observe(el);
    };
    elements.forEach(observe);
    const additions = new MutationObserver((records) => {
      for (const record of records)
        for (const node of record.addedNodes) {
          if (!(node instanceof HTMLElement)) continue;
          const matches = [...node.querySelectorAll<HTMLElement>(motionSelector)];
          if (node.matches(motionSelector)) matches.unshift(node);
          for (const el of matches)
            if (!elements.has(el)) {
              elements.add(el);
              observe(el);
            }
        }
    });
    additions.observe(document.querySelector("main") || document.body, {
      childList: true,
      subtree: true,
    });
    const layers = [
      ...document.querySelectorAll<HTMLElement>(
        ".desk-object,.section-heading,.experience-context,.projects-intro,.desk-writing,.life-intro,.background-notes > details,.footer-contact,.footer-avatar",
      ),
    ].map((element, index) => ({
      element,
      last: 0,
      depth:
        (element.classList.contains("desk-object") ? (index % 2 ? -22 : 26) : 32) *
        (innerWidth < 800 ? 0.5 : 1),
    }));
    const images = [...document.querySelectorAll<HTMLElement>(".case-image img")].map(
      (element) => ({ element }),
    );
    images.forEach(({ element }) => element.classList.add("scroll-image"));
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
      for (const image of images) {
        const box = image.element.parentElement!.getBoundingClientRect();
        if (box.top > viewport + 100 || box.bottom < -100) continue;
        const amount = Math.max(
          -1,
          Math.min(1, (viewport / 2 - box.top - box.height / 2) / (viewport + box.height)),
        );
        image.element.style.setProperty(
          "--image-drift",
          `${(amount * (innerWidth < 800 ? 10 : 22)).toFixed(2)}px`,
        );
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
      additions.disconnect();
      changes.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      elements.forEach((el) => el.classList.remove("section-reveal", "is-revealed"));
      layers.forEach((layer) => {
        layer.element.classList.remove("scroll-parallax");
        layer.element.style.removeProperty("--parallax-y");
      });
      images.forEach(({ element }) => {
        element.classList.remove("scroll-image");
        element.style.removeProperty("--image-drift");
      });
    };
  }, [reduced, pathname]);
  return null;
}
