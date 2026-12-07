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
    return () => observer.disconnect();
  }, [reduced]);
  return null;
}
