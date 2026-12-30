"use client";
import { useMotionPreference } from "./use-reduced-motion";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useInView } from "framer-motion";
import { ParticleHeading } from "./particle-heading";
import { email } from "@/data/portfolio";
import { SectionWipe } from "./section-wipe";
import { RevealWords } from "./reveal-words";

export function DeskFooter() {
  const character = useRef<HTMLDivElement>(null);
  const visible = useInView(character);
  const reduced = useMotionPreference();
  const targetX = useMotionValue(0),
    targetY = useMotionValue(0);
  const pupilX = useSpring(targetX, { stiffness: 100, damping: 22 });
  const pupilY = useSpring(targetY, { stiffness: 100, damping: 22 });
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!visible || reduced) {
      targetX.set(0);
      targetY.set(0);
      return;
    }
    function move(event: PointerEvent) {
      const box = character.current?.getBoundingClientRect();
      if (!box) return;
      const dx = (event.clientX - box.left - box.width * 0.49) / 180;
      const dy = (event.clientY - box.top - box.width * 0.51) / 180;
      const length = Math.max(1, Math.hypot(dx, dy));
      targetX.set((dx / length) * 24);
      targetY.set((dy / length) * 16);
    }
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      targetX.set(0);
      targetY.set(0);
    };
  }, [visible, reduced, targetX, targetY]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Email copied.");
    } catch {
      setStatus("Please copy the email address from the link.");
    }
  }
  return (
    <footer className="desk-footer" id="contact">
      <div className="footer-main motion-scene">
        <SectionWipe direction="vertical" />
        <div
          className="footer-avatar"
          ref={character}
          aria-label="Black-bob character with cursor-following eyes"
        >
          <img
            className="avatar-body"
            src="/desk/cutouts/footer-body.webp"
            alt=""
            width="700"
            height="400"
            loading="lazy"
          />
          <img
            className="avatar-head"
            src="/desk/cutouts/footer-head-eyes.webp"
            alt="Black-bob character with open eyes"
            width="700"
            height="650"
            loading="lazy"
          />
          <svg className="avatar-eyes" viewBox="0 0 700 650" aria-hidden="true">
            <defs>
              <radialGradient id="cath-iris" cx="38%" cy="30%" r="75%">
                <stop offset="0" stopColor="#503d2d" />
                <stop offset=".65" stopColor="#271e18" />
                <stop offset="1" stopColor="#120f0d" />
              </radialGradient>
              <clipPath id="cath-eye-left">
                <ellipse cx="230" cy="355" rx="59" ry="49" />
              </clipPath>
              <clipPath id="cath-eye-right">
                <ellipse cx="454" cy="362" rx="59" ry="49" />
              </clipPath>
            </defs>
            {[
              { x: 230, y: 355, clip: "cath-eye-left" },
              { x: 454, y: 362, clip: "cath-eye-right" },
            ].map((eye) => (
              <g key={eye.clip} clipPath={"url(#" + eye.clip + ")"}>
                <motion.g
                  className="avatar-pupil"
                  style={{ x: reduced ? 0 : pupilX, y: reduced ? 0 : pupilY }}
                >
                  <ellipse cx={eye.x} cy={eye.y} rx="29" ry="31" fill="url(#cath-iris)" />
                  <ellipse cx={eye.x} cy={eye.y + 1} rx="13" ry="18" fill="#090909" />
                  <ellipse cx={eye.x - 9} cy={eye.y - 12} rx="7" ry="9" fill="#fff" opacity=".85" />
                  <circle cx={eye.x + 10} cy={eye.y + 13} r="3" fill="#fff" opacity=".45" />
                </motion.g>
              </g>
            ))}
          </svg>
        </div>
        <div className="footer-contact">
          <ParticleHeading />
          <div className="footer-contact-list">
            <div>
              <a href={"mailto:" + email}>
                <RevealWords text={email} />
              </a>
              <button className="copy-email" onClick={copy} aria-label="Copy email address">
                COPY
              </button>
            </div>
            <a
              href="https://www.linkedin.com/in/catherine-notado-679a29246/"
              target="_blank"
              rel="noreferrer"
            >
              <RevealWords text="LinkedIn" />
            </a>
            <a href="https://github.com/athycc" target="_blank" rel="noreferrer">
              <RevealWords text="GitHub" />
            </a>
            <a href="/resume/catherine-notado.pdf" target="_blank" rel="noreferrer">
              <RevealWords text="Résumé" />
            </a>
          </div>
          <p className="copy-status" role="status">
            {status}
          </p>
        </div>
      </div>
      <div className="footer-colophon">
        <span>© {new Date().getFullYear()} CATH NOTADO</span>
        <span>QUEZON CITY, PHILIPPINES</span>
      </div>
    </footer>
  );
}
