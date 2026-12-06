"use client";
import { useEffect } from "react";
import { useMotionPreference } from "./use-reduced-motion";

export function SectionMotion() {
  const reduced = useMotionPreference();
  useEffect(() => {
    const elements = [
      ...document.querySelectorAll<HTMLElement>(
        ".section-heading,.projects-intro,.life-intro,.background-notes,.footer-contact,.keyboard-panel,.desk-project",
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
    elements.forEach((el) => {
      el.classList.add("section-reveal");
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, [reduced]);
  return null;
}
