"use client";
import { RevealWords, RevealCopy } from "./reveal-words";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ExperienceTimeline } from "./experience-timeline";
import { SkillsKeyboard } from "./skills-keyboard";
import {
  deskProjects,
  skillMatches,
  keyboardGroups,
  deskWriting,
  preferredPersonPhoto,
} from "@/data/desk-content";
import { portfolio, type Project } from "@/data/portfolio";
import { ProjectGallery } from "./project-gallery";
import { ImageShutter } from "./image-shutter";
import { MotionCounter } from "./motion-counter";
import { SectionWipe } from "./section-wipe";

const desktopKeyboardQuery = "(min-width: 1024px)";
function subscribeDesktopKeyboard(callback: () => void) {
  const media = matchMedia(desktopKeyboardQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
export function DeskWork({ variant = "all" }: { variant?: "all" | "overview" | "gallery" }) {
  const overview = variant === "overview",
    galleryOnly = variant === "gallery";
  const desktopKeyboard = useSyncExternalStore(
    subscribeDesktopKeyboard,
    () => !overview && matchMedia(desktopKeyboardQuery).matches,
    () => false,
  );
  const [selected, setSelected] = useState<string | null>(null),
    [hovered, setHovered] = useState<string | null>(null),
    [skill, setSkill] = useState(""),
    [sound, setSound] = useState(true),
    [filter, setFilter] = useState("all");
  const audio = useRef<AudioContext | null>(null);
  const clickNoise = useRef<AudioBuffer | null>(null);
  const [audioReady, setAudioReady] = useState(false);
  const unlocked = useRef(false),
    lastHoverSound = useRef(0);
  function unlockAudio() {
    try {
      const ctx = audio.current || new AudioContext();
      audio.current = ctx;
      void ctx.resume().then(() => {
        unlocked.current = ctx.state === "running";
        setAudioReady(unlocked.current);
      });
    } catch {}
  }
  useEffect(() => {
    if (!desktopKeyboard) return;
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [desktopKeyboard]);
  const keyboard = useRef<HTMLElement>(null);
  const [galleryProject, setGalleryProject] = useState<Project | null>(null);
  const [toolFilter, setToolFilter] = useState("");
  const [viewed, setViewed] = useState<string | null>(null);
  const active = deskProjects.find((p) => p.id === (hovered || selected || viewed));
  const visible = deskProjects.filter(
    (p) =>
      (filter === "all" || p.filters.includes(filter)) &&
      (!toolFilter || skillMatches(toolFilter, p.tech)),
  );
  function press(name: string) {
    setSkill(name);
    setToolFilter(name);
    setFilter("all");
    setHovered(null);
    setSelected((id) =>
      id && deskProjects.some((p) => p.id === id && skillMatches(name, p.tech)) ? id : null,
    );
    playClick();
  }
  function playClick(hover = false) {
    if (!sound || (hover && !unlocked.current)) return;
    if (hover) {
      const now = performance.now();
      if (now - lastHoverSound.current < 110) return;
      lastHoverSound.current = now;
    }
    try {
      const ctx = audio.current || new AudioContext();
      audio.current = ctx;
      void ctx.resume().then(() => {
        unlocked.current = ctx.state === "running";
        setAudioReady(unlocked.current);
      });
      if (!clickNoise.current) {
        const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.035), ctx.sampleRate);
        const samples = buffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++)
          samples[i] = (Math.random() * 2 - 1) * Math.exp((-i / samples.length) * 5);
        clickNoise.current = buffer;
      }
      const noise = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        tick = ctx.createGain();
      noise.buffer = clickNoise.current;
      filter.type = "highpass";
      filter.frequency.value = 1400;
      tick.gain.setValueAtTime(0.055, ctx.currentTime);
      tick.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.035);
      noise.connect(filter);
      filter.connect(tick);
      tick.connect(ctx.destination);
      noise.start();
      const body = ctx.createOscillator(),
        thock = ctx.createGain();
      body.type = "triangle";
      body.frequency.setValueAtTime(190, ctx.currentTime);
      body.frequency.exponentialRampToValueAtTime(85, ctx.currentTime + 0.025);
      thock.gain.setValueAtTime(0.018, ctx.currentTime);
      thock.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.045);
      body.connect(thock);
      thock.connect(ctx.destination);
      body.start();
      body.stop(ctx.currentTime + 0.05);
    } catch {}
  }
  function selectProjectTool(name: string | undefined, projectId: string) {
    setGalleryProject(null);
    const project = deskProjects.find((p) => p.id === projectId)!;
    const keyName =
      name ||
      keyboardGroups
        .flatMap((group) => group.keys.map(([key]) => key))
        .find((key) => skillMatches(key, project.tech));
    if (name) press(name);
    else {
      setToolFilter("");
      setFilter("all");
      setSkill(keyName || "");
      setHovered(null);
    }
    setSelected(projectId);
    if (!desktopKeyboard) return;
    requestAnimationFrame(() => {
      if (!keyboard.current) return;
      const key = [...keyboard.current.querySelectorAll<HTMLButtonElement>("[data-key-name]")].find(
        (button) => button.dataset.keyName === keyName,
      );
      keyboard.current?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        block: "center",
      });
      key?.focus({ preventScroll: true });
    });
  }
  const feedbackSkill = toolFilter || skill;
  const matches = feedbackSkill
    ? deskProjects.filter((p) => skillMatches(feedbackSkill, p.tech))
    : [];
  function projectDetails(p: Project, modal = false) {
    return (
      <div
        className="project-detail"
        id={(modal ? "gallery-detail-" : "project-detail-") + p.id}
        hidden={!modal && selected !== p.id}
      >
        <p className="eyebrow">TOOLS I USED</p>
        <ul className="tool-tags">
          {p.tech.map((t) => {
            const name = keyboardGroups
              .flatMap((group) => group.keys.map(([name]) => name))
              .find((name) => skillMatches(name, [t]));
            return (
              <li key={t}>
                <button
                  onClick={() => selectProjectTool(name, p.id)}
                  aria-label={
                    name ? "Filter projects using " + name : "Show project tools for " + t
                  }
                >
                  {t}
                </button>
              </li>
            );
          })}
        </ul>
        <p>
          <RevealCopy text={p.caseStudy.goal} />
        </p>
        <div className="project-detail-links">
          <Link prefetch={false} href={"/projects/" + p.id}>
            Read project notes
          </Link>
          {p.url && (
            <a href={p.url} target="_blank" rel="noreferrer">
              {p.url.includes("github") ? "Repository" : "Visit project"}
            </a>
          )}
          {p.archive && (
            <a href={p.archive} target="_blank" rel="noreferrer">
              Original materials
            </a>
          )}
        </div>
      </div>
    );
  }
  return (
    <section
      id="work"
      className={
        "desk-work section-wrap" + (galleryOnly ? " gallery-work-page standalone-gallery" : "")
      }
      aria-labelledby={galleryOnly ? "gallery-page-title" : "work-title"}
    >
      {!galleryOnly && (
        <>
          <div className="section-heading">
            <h2 id="work-title">
              <RevealWords text="Ideas are good." />
              <br />
              <em>
                <RevealWords text="Making them work" />
              </em>
              <br />
              <RevealWords text="is the interesting part." />
            </h2>
            <p>
              <RevealCopy text="Business technology, data, software, and the people behind it. Here’s where I’ve been putting them into practice." />
            </p>
          </div>
          <ExperienceTimeline />
        </>
      )}
      {overview && (
        <p className="gallery-entry">
          <Link href="/projects" className="resume-button">
            Open work gallery
          </Link>
        </p>
      )}
      {!overview && (
        <>
          <div className="projects-intro">
            <h2>
              <RevealWords text="Different projects." />
              <br />
              <em>
                <RevealWords text="One curious mind." />
              </em>
            </h2>
            <p>
              <RevealCopy
                text={
                  desktopKeyboard
                    ? "Choose a project. See the tools behind it light up."
                    : "Explore the projects and the ideas behind them."
                }
              />
            </p>
          </div>
          <div className="project-keyboard-layout" data-layout={galleryOnly ? "paired" : undefined}>
            <div className="desk-project-list">
              <div className="desk-filters" role="group" aria-label="Filter projects">
                {[
                  ["all", "All"],
                  ["web", "Web & QA"],
                  ["data", "Data"],
                  ["automation", "Automation"],
                  ["exploration", "Other"],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    aria-pressed={filter === id}
                    onClick={() => {
                      setFilter(id);
                      setToolFilter("");
                      setSelected(null);
                      setHovered(null);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {toolFilter && (
                <button
                  className="technology-filter"
                  onClick={() => {
                    setToolFilter("");
                    setSkill("");
                  }}
                  aria-label="Clear technology filter"
                >
                  {toolFilter} · Clear filter
                </button>
              )}
              <p className="project-total" role="status">
                {visible.length} of {deskProjects.length} projects
              </p>
              {visible.length === 0 && (
                <p className="project-empty">
                  No projects listed with {toolFilter}. Select another key or clear the filter.
                </p>
              )}
              <ProjectGallery
                projects={visible}
                onCurrentProject={setViewed}
                openProject={galleryProject}
                onClose={() => setGalleryProject(null)}
                detail={galleryProject ? projectDetails(galleryProject, true) : null}
                renderProject={(p, inWall) => (
                  <div className="project-gallery-slot" key={p.id}>
                    <article
                      className={"desk-project" + (selected === p.id ? " is-selected" : "")}
                      key={p.id}
                      data-project-id={p.id}
                      onMouseEnter={() => {
                        if (matchMedia("(hover: hover)").matches) setHovered(p.id);
                      }}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={() => setHovered(p.id)}
                      onBlur={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget)) setHovered(null);
                      }}
                    >
                      <button
                        className="project-select"
                        onClick={() => {
                          if (inWall) {
                            setSelected(p.id);
                            setGalleryProject(p);
                          } else setSelected(selected === p.id ? null : p.id);
                        }}
                        aria-expanded={inWall ? galleryProject?.id === p.id : selected === p.id}
                        aria-haspopup={inWall ? "dialog" : undefined}
                        aria-controls={inWall ? "gallery-project-modal" : "project-detail-" + p.id}
                        aria-label={"Explore " + p.title + " and highlight its tools"}
                      >
                        {p.safeImage ? (
                          <img
                            src={p.safeImage}
                            alt={p.imageAlt || p.title}
                            width="120"
                            height="90"
                            loading={galleryOnly && deskProjects.indexOf(p) < 5 ? "eager" : "lazy"}
                            fetchPriority={
                              galleryOnly && deskProjects.indexOf(p) === 0 ? "high" : undefined
                            }
                          />
                        ) : (
                          <span className="project-letter" aria-hidden="true">
                            {p.id === "community" ? "α" : "IH"}
                          </span>
                        )}
                        <span className="project-title-block">
                          <span className="eyebrow">{p.role}</span>
                          <strong>
                            <RevealWords text={p.title} />
                          </strong>
                          <span className="project-outcome">
                            <RevealCopy text={p.summary} />
                          </span>
                        </span>
                        {viewed === p.id && <ImageShutter />}
                        <span className="project-plus" aria-hidden="true">
                          {selected === p.id ? "−" : "+"}
                        </span>
                      </button>
                      {projectDetails(p)}
                    </article>
                  </div>
                )}
              />
              <a
                className="archive-link"
                href="https://drive.google.com/drive/folders/122VPxokv9yFkh3wk8OUBiZoyVhNaEWN4"
                target="_blank"
                rel="noreferrer"
              >
                The original project archive
              </a>
            </div>
            {desktopKeyboard && (
              <aside
                ref={keyboard}
                className="keyboard-panel"
                aria-label="Interactive skills keyboard"
              >
                <SkillsKeyboard
                  tools={active?.tech || []}
                  skill={skill}
                  selectedSkill={toolFilter}
                  sound={sound}
                  audioReady={audioReady}
                  onHoverSound={() => playClick(true)}
                  onPress={press}
                  onHover={setSkill}
                  onSound={() => {
                    if (sound && !audioReady) {
                      unlockAudio();
                      return;
                    }
                    setSound(!sound);
                    if (!sound) unlockAudio();
                  }}
                  onClear={() => {
                    playClick();
                    setSelected(null);
                    setHovered(null);
                    setSkill("");
                    setToolFilter("");
                    setFilter("all");
                  }}
                />
                <div className="sr-only" aria-live="polite">
                  <p>
                    {active ? (
                      <>
                        <span className="feedback-dot" /> Tools behind{" "}
                        <strong>{active.title}</strong>
                      </>
                    ) : (
                      "Select a project to see its tools."
                    )}
                  </p>
                  <p className="skill-feedback">
                    {feedbackSkill ? (
                      <>
                        <strong>{feedbackSkill}</strong>
                        {matches.length
                          ? " · " + matches.map((p) => p.title).join(", ")
                          : " · Listed in my résumé toolkit"}
                      </>
                    ) : (
                      "Select a technology to see related projects."
                    )}
                  </p>
                </div>
              </aside>
            )}
          </div>
        </>
      )}
      {!galleryOnly && (
        <>
          <section className="desk-writing motion-scene" aria-labelledby="writing-title">
            <SectionWipe />
            <h3 id="writing-title">
              <RevealWords text="Writing" />
            </h3>
            {deskWriting.map((article) => (
              <a key={article.url} href={article.url} target="_blank" rel="noreferrer">
                <strong>
                  <RevealWords text={article.title} />
                </strong>
                <span className="writing-meta">
                  <RevealCopy text={article.platform + " · " + article.date} />
                </span>
              </a>
            ))}
          </section>
          <div className="background-notes">
            <details>
              <summary>Community, leadership & volunteering</summary>
              <div className="background-columns">
                <div>
                  <h3>
                    <RevealWords text="Building community" />
                  </h3>
                  <p>
                    <RevealCopy text="Founder & CEO · AWS Student Builder Group Alpha" />
                    <br />
                    <small>September 2025–Present</small>
                  </p>
                  <p>
                    <RevealCopy text="AWS Student Builder Group Lead" />
                    <br />
                    <small>November 2025–Present</small>
                  </p>
                  <p>
                    <RevealCopy text="Event Head · SCD Mega Manila 2026" />
                    <br />
                    <small>
                      <MotionCounter value={390} /> attendees · <MotionCounter value={52} />{" "}
                      volunteers coordinated · <MotionCounter value={5} /> sponsors
                    </small>
                  </p>
                  <figure className="person-photo">
                    <img
                      src={preferredPersonPhoto.src}
                      alt={preferredPersonPhoto.caption}
                      width={preferredPersonPhoto.width}
                      height={preferredPersonPhoto.height}
                      loading="lazy"
                    />
                    <figcaption>
                      {preferredPersonPhoto.caption}
                      <br />
                      <a href={preferredPersonPhoto.sourceUrl} target="_blank" rel="noreferrer">
                        View the original AWS post
                      </a>
                    </figcaption>
                  </figure>
                </div>
                <div>
                  <h3>
                    <RevealWords text="Showing up" />
                  </h3>
                  {portfolio.volunteering.map(([role, period, ...bullets]) => (
                    <article className="volunteer-role" key={role}>
                      <h4>
                        <RevealWords text={role} />
                      </h4>
                      <small>{period}</small>
                      <ul>
                        {bullets.map((bullet) => (
                          <li key={bullet}>
                            <RevealCopy text={bullet} />
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </div>
            </details>
            <details>
              <summary>Education</summary>
              <div className="background-content">
                <h3>
                  <RevealWords text="Rizal Technological University" />
                </h3>
                <p>
                  <RevealCopy text="BS Information Technology · 2023–Present" />
                </p>
                <p>
                  <RevealCopy text="Academic Achiever · Cumulative GWA 1.46" />
                </p>
              </div>
            </details>
            <details>
              <summary>Scholarships</summary>
              <div className="background-content credential-list">
                {portfolio.scholarships.map(([name, date]) => (
                  <article key={name}>
                    <h3>
                      <RevealWords text={name} />
                    </h3>
                    {date && <small>{date}</small>}
                  </article>
                ))}
              </div>
            </details>
            <details>
              <summary>Certifications & credentials</summary>
              <div className="background-content credential-list">
                {portfolio.certifications.map(([name, date]) => (
                  <article key={name}>
                    <h3>
                      <RevealWords text={name} />
                    </h3>
                    <small>{date}</small>
                  </article>
                ))}
              </div>
            </details>
          </div>
        </>
      )}
    </section>
  );
}
