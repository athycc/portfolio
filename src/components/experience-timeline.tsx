"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { deskExperience } from "@/data/desk-content";
import { useMotionPreference } from "./use-reduced-motion";
import type { Experience } from "@/data/portfolio";

function ExperienceStep({ entry }: { entry: Experience }) {
  const ref = useRef<HTMLElement>(null),
    reduced = useMotionPreference();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 92%", "end 15%"] });
  const opacity = useTransform(scrollYProgress, [0, 0.22, 0.8, 1], [0.92, 1, 1, 0.92]);
  const y = useTransform(scrollYProgress, [0, 0.25, 0.8, 1], [65, 0, 0, -35]);
  const rotateX = useTransform(scrollYProgress, [0, 0.3, 1], [8, 0, -4]);
  const rotateZ = useTransform(scrollYProgress, [0, 0.3, 1], [2, 0, -1]);
  return (
    <article className="experience-step" ref={ref}>
      <div className="experience-rail">
        <span className="experience-year">{entry.period.match(/20\d{2}/)?.[0]}</span>
        <span className="timeline-dot" aria-hidden="true" />
      </div>
      <motion.div
        className="experience-card"
        style={{
          opacity: reduced ? 1 : opacity,
          y: reduced ? 0 : y,
          rotateX: reduced ? 0 : rotateX,
          rotateZ: reduced ? 0 : rotateZ,
        }}
      >
        <p className="experience-period">{entry.period}</p>
        <h3>{entry.role}</h3>
        <p className="experience-org">{entry.org}</p>
        {entry.org === "Eskwelabs" && (
          <figure className="experience-project">
            <img
              src="/projects/archive/backlog.webp"
              alt="Power BI Product Backlog Dashboard built during the Eskwelabs internship"
              width="1000"
              height="579"
              loading="lazy"
            />
            <figcaption>POWER BI / INTERNSHIP PROJECT</figcaption>
          </figure>
        )}
        <p className="experience-summary">{entry.summary}</p>
        {entry.bullets.length > 0 && (
          <details>
            <summary>
              More about this role <span>+</span>
            </summary>
            <ul>
              {entry.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </details>
        )}
      </motion.div>
    </article>
  );
}

export function ExperienceTimeline() {
  const timeline = useRef<HTMLDivElement>(null),
    reduced = useMotionPreference();
  const { scrollYProgress } = useScroll({ target: timeline, offset: ["start 65%", "end 65%"] });
  return (
    <div className="experience-scroll-layout">
      <div className="experience-context">
        <p className="eyebrow">EXPERIENCE / A CONTINUING THREAD</p>
        <h2>
          Learning.
          <br />
          <em>Doing.</em>
          <br />
          Connecting.
        </h2>
        <p>
          Different roles, connected by a curiosity for how things work—and how to make them work
          better.
        </p>
        <a href="/resume/catherine-notado.pdf" target="_blank" rel="noreferrer">
          The full résumé ↗
        </a>
        <span className="experience-scroll-note">KEEP SCROLLING ↓</span>
      </div>
      <div className="work-timeline" ref={timeline}>
        <div className="timeline-track" aria-hidden="true">
          <motion.div style={{ scaleY: reduced ? 1 : scrollYProgress }} />
        </div>
        {deskExperience.map((entry) => (
          <ExperienceStep entry={entry} key={entry.org} />
        ))}
      </div>
    </div>
  );
}
