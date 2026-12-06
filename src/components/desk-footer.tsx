"use client";
import { useMotionPreference } from "./use-reduced-motion";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useInView } from "framer-motion";
import { email } from "@/data/portfolio";

export function DeskFooter() {
  const character = useRef<HTMLDivElement>(null);
  const visible = useInView(character);
  const reduced = useMotionPreference();
  const target = useMotionValue(0),
    shift = useMotionValue(0);
  const rotate = useSpring(target, { stiffness: 90, damping: 19 }),
    x = useSpring(shift, { stiffness: 90, damping: 19 });
  const [idle, setIdle] = useState(true),
    [status, setStatus] = useState("");
  useEffect(() => {
    if (!visible || reduced) return;
    const touch = matchMedia("(hover: none)").matches;
    let timer: ReturnType<typeof setTimeout>;
    function move(event: PointerEvent) {
      if (touch || event.pointerType === "touch") return;
      const box = character.current?.getBoundingClientRect();
      if (!box) return;
      setIdle(false);
      target.set(Math.max(-11, Math.min(11, (event.clientX - box.left - box.width / 2) / 35)));
      shift.set(Math.max(-8, Math.min(8, (event.clientX - box.left - box.width / 2) / 55)));
      clearTimeout(timer);
      timer = setTimeout(() => {
        target.set(0);
        shift.set(0);
        setIdle(true);
      }, 2800);
    }
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      clearTimeout(timer);
      target.set(0);
      shift.set(0);
    };
  }, [visible, reduced, target, shift]);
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
      <div className="footer-prelude">
        <span>03 / SAY HELLO</span>
        <a href="#about">BACK TO TOP ↑</a>
      </div>
      <div className="footer-main">
        <div
          className={"footer-avatar" + (idle && !reduced && visible ? " is-idle" : "")}
          ref={character}
          aria-label="Black-bob character wearing sunglasses"
        >
          <img
            className="avatar-body"
            src="/desk/cutouts/footer-body.webp"
            alt=""
            width="700"
            height="400"
            loading="lazy"
          />
          <motion.img
            className="avatar-head"
            src="/desk/cutouts/footer-head.webp"
            alt="Black-bob character with cat-eye sunglasses"
            width="700"
            height="650"
            loading="lazy"
            style={{ rotate: reduced ? 0 : rotate, x: reduced ? 0 : x }}
          />
        </div>
        <div className="footer-contact">
          <p className="eyebrow">GOT A WHAT-IF?</p>
          <h2>
            Let’s make
            <br />
            <em>something work.</em>
          </h2>
          <div className="footer-contact-list">
            <div>
              <a href={"mailto:" + email}>
                {email}
                <span>↗</span>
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
              LinkedIn<span>↗</span>
            </a>
            <a href="https://github.com/athycc" target="_blank" rel="noreferrer">
              GitHub<span>↗</span>
            </a>
            <a href="/resume/catherine-notado.pdf" target="_blank" rel="noreferrer">
              Résumé<span>↗</span>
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
        <span>A WORK IN PROGRESS. ALWAYS.</span>
      </div>
    </footer>
  );
}
