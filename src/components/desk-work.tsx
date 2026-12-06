"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { ExperienceTimeline } from "./experience-timeline";
import { SkillsKeyboard } from "./skills-keyboard";
import { deskProjects, skillMatches } from "@/data/desk-content";
import { portfolio } from "@/data/portfolio";

export function DeskWork() {
  const [selected, setSelected] = useState<string | null>(null),
    [hovered, setHovered] = useState<string | null>(null),
    [skill, setSkill] = useState(""),
    [sound, setSound] = useState(false),
    [filter, setFilter] = useState("all");
  const audio = useRef<AudioContext | null>(null);
  const active = deskProjects.find((p) => p.id === (hovered || selected));
  const visible = deskProjects.filter((p) => filter === "all" || p.filters.includes(filter));
  function press(name: string) {
    setSkill(name);
    if (!sound) return;
    try {
      const ctx = audio.current || new AudioContext();
      audio.current = ctx;
      void ctx.resume();
      const osc = ctx.createOscillator(),
        gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(330, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.045);
      gain.gain.setValueAtTime(0.035, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.07);
    } catch {}
  }
  const matches = skill ? deskProjects.filter((p) => skillMatches(skill, p.tech)) : [];
  return (
    <section id="work" className="desk-work section-wrap" aria-labelledby="work-title">
      <div className="section-kicker">
        <span>01 / WORK</span>
        <span>A LITTLE CONTEXT, BEFORE THE CODE</span>
      </div>
      <div className="section-heading">
        <h2 id="work-title">
          Ideas are good.
          <br />
          <em>Making them work</em>
          <br />
          is the interesting part.
        </h2>
        <p>
          Business technology, data, software, and the people behind it. Here’s where I’ve been
          putting them into practice.
        </p>
      </div>
      <ExperienceTimeline />
      <div className="projects-intro">
        <p className="eyebrow">THE THINGS I’VE MADE, TESTED & EXPLORED</p>
        <h2>
          Different projects.
          <br />
          <em>One curious mind.</em>
        </h2>
        <p>Choose a project. See the tools behind it light up.</p>
      </div>
      <div className="project-keyboard-layout">
        <div className="desk-project-list">
          <div className="desk-filters" role="group" aria-label="Filter projects">
            {[
              ["all", "All"],
              ["web", "Web & QA"],
              ["data", "Data"],
              ["automation", "Automation"],
              ["exploration", "Other"],
            ].map(([id, label]) => (
              <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>
                {label}
              </button>
            ))}
          </div>
          <p className="project-total" role="status">
            {visible.length} of {deskProjects.length} projects
          </p>
          {visible.map((p, i) => (
            <article
              className={"desk-project" + (selected === p.id ? " is-selected" : "")}
              key={p.id}
              data-project-id={p.id}
              onMouseEnter={() => setHovered(p.id)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(p.id)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setHovered(null);
              }}
            >
              <button
                className="project-select"
                onClick={() => setSelected(selected === p.id ? null : p.id)}
                aria-expanded={selected === p.id}
                aria-controls={"project-detail-" + p.id}
                aria-label={"Explore " + p.title + " and highlight its tools"}
              >
                <span className="project-number">{String(i + 1).padStart(2, "0")}</span>
                {p.safeImage ? (
                  <img
                    src={p.safeImage}
                    alt={p.imageAlt || p.title}
                    width="120"
                    height="90"
                    loading="lazy"
                  />
                ) : (
                  <span className="project-letter" aria-hidden="true">
                    {p.id === "community" ? "α" : "IH"}
                  </span>
                )}
                <span className="project-title-block">
                  <span className="eyebrow">{p.role}</span>
                  <strong>{p.title}</strong>
                  <span className="project-outcome">{p.summary}</span>
                </span>
                <span className="project-plus" aria-hidden="true">
                  {selected === p.id ? "−" : "↗"}
                </span>
              </button>
              <div
                className="project-detail"
                id={"project-detail-" + p.id}
                hidden={selected !== p.id}
              >
                <p className="eyebrow">TOOLS I USED</p>
                <ul className="tool-tags">
                  {p.tech.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <p>{p.caseStudy.goal}</p>
                <div className="project-detail-links">
                  <Link prefetch={false} href={"/projects/" + p.id}>
                    Read project notes ↗
                  </Link>
                  {p.url && (
                    <a href={p.url} target="_blank" rel="noreferrer">
                      {p.url.includes("github") ? "Repository" : "Visit project"} ↗
                    </a>
                  )}
                  {p.archive && (
                    <a href={p.archive} target="_blank" rel="noreferrer">
                      Original materials ↗
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
          <a
            className="archive-link"
            href="https://drive.google.com/drive/folders/122VPxokv9yFkh3wk8OUBiZoyVhNaEWN4"
            target="_blank"
            rel="noreferrer"
          >
            The original project archive ↗
          </a>
        </div>
        <aside className="keyboard-panel" aria-label="Interactive skills keyboard">
          <div className="keyboard-caption">
            <span className="eyebrow">MY TOOLBOX, AT YOUR FINGERTIPS</span>
            <span aria-hidden="true">⌨</span>
          </div>
          <SkillsKeyboard
            tools={active?.tech || []}
            skill={skill}
            sound={sound}
            onPress={press}
            onHover={setSkill}
            onSound={() => setSound(!sound)}
            onClear={() => {
              setSelected(null);
              setHovered(null);
              setSkill("");
            }}
          />
          <div className="keyboard-feedback" aria-live="polite">
            <p>
              {active ? (
                <>
                  <span className="feedback-dot" /> Tools behind <strong>{active.title}</strong>
                </>
              ) : (
                "Hover or tap a project to connect the dots."
              )}
            </p>
            <p className="skill-feedback">
              {skill ? (
                <>
                  <strong>{skill}</strong>
                  {matches.length
                    ? " · " + matches.map((p) => p.title).join(", ")
                    : " · Listed in my résumé toolkit"}
                </>
              ) : (
                "Press a key. There’s more to it than meets the eye."
              )}
            </p>
          </div>
        </aside>
      </div>
      <div className="background-notes">
        <details>
          <summary>
            Community, leadership & volunteering <span>↗</span>
          </summary>
          <div className="background-columns">
            <div>
              <h3>Building community</h3>
              <p>
                Founder & CEO · AWS Student Builder Group Alpha
                <br />
                <small>September 2025–Present</small>
              </p>
              <p>
                AWS Student Builder Group Lead
                <br />
                <small>November 2025–Present</small>
              </p>
              <p>
                Event Head · SCD Mega Manila 2026
                <br />
                <small>390 attendees · 52 volunteers coordinated · 5 sponsors</small>
              </p>
            </div>
            <div>
              <h3>Showing up</h3>
              {portfolio.volunteering.map(([role, period, description]) => (
                <p key={role}>
                  <strong>{role}</strong>
                  <br />
                  <small>{period}</small>
                  <br />
                  {description}
                </p>
              ))}
            </div>
          </div>
        </details>
        <details>
          <summary>
            Education, scholarships & credentials <span>↗</span>
          </summary>
          <div className="background-columns">
            <div>
              <h3>Rizal Technological University</h3>
              <p>
                BS Information Technology · 2023–Present
                <br />
                Academic Achiever · Cumulative GWA 1.46
              </p>
              <p>
                Scholarships: Quezon City Youth Development Organization; Data Engineering Pilipinas
                DataCamp; AWS AI & ML.
              </p>
            </div>
            <div>
              {portfolio.certifications.map(([name, date]) => (
                <p key={name}>
                  <strong>{name}</strong>
                  <br />
                  <small>{date}</small>
                </p>
              ))}
            </div>
          </div>
        </details>
      </div>
    </section>
  );
}
