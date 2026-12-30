"use client";
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { portfolio, featuredIds } from "@/data/portfolio";
import { motionTiming } from "@/lib/motion";
import { ProjectImage } from "./project-image";

const filters = [
  ["all", "All"],
  ["web", "Web & QA"],
  ["data", "Data & Analytics"],
  ["automation", "Automation & AI"],
  ["exploration", "Other"],
];
const ordered = [...portfolio.projects].sort((a, b) => {
  const ai = featuredIds.indexOf(a.id),
    bi = featuredIds.indexOf(b.id);
  return (ai < 0 ? 10 + a.priority : ai) - (bi < 0 ? 10 + b.priority : bi);
});

export function ProjectCollection() {
  const [filter, setFilter] = useState("all");
  const reduced = useReducedMotion();
  const projects = ordered.filter(
    (project) => filter === "all" || project.filters.includes(filter),
  );
  return (
    <>
      <div className="filters" role="group" aria-label="Filter projects">
        {filters.map(([id, label]) => (
          <button key={id} onClick={() => setFilter(id)} aria-pressed={filter === id}>
            {label}
          </button>
        ))}
      </div>
      <p className="filter-count" role="status">
        {projects.length} of {portfolio.projects.length} projects ·{" "}
        {filters.find(([id]) => id === filter)![1]}
      </p>
      <div className="work-grid">
        <AnimatePresence mode="popLayout" initial={false}>
          {projects.map((project) => (
            <motion.article
              key={project.id}
              layout={!reduced}
              initial={{ opacity: 0, y: reduced ? 0 : 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduced ? 0 : 8 }}
              transition={{ duration: reduced ? 0 : motionTiming.content, ease: motionTiming.ease }}
              className="work-item"
              data-project-id={project.id}
            >
              <Link href={"/projects/" + project.id}>
                <div className="work-image">
                  <ProjectImage project={project} />
                </div>
                <p className="project-role">{project.role}</p>
                <h2>{project.title}</h2>
              </Link>
              <ul className="project-tools" aria-label="Tools">
                {project.tech.slice(0, 4).map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
              <p className="project-summary">{project.summary}</p>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
      {!projects.length && (
        <div className="empty-projects">
          <img src="/character/cath-cutout.png" alt="" width="100" height="100" />
          <p>A fresh page. No projects in this category yet.</p>
          <button onClick={() => setFilter("all")}>Show all projects</button>
        </div>
      )}
      <p className="project-archive">
        <a
          href="https://drive.google.com/drive/folders/122VPxokv9yFkh3wk8OUBiZoyVhNaEWN4"
          target="_blank"
          rel="noreferrer"
        >
          Original project archive
        </a>
      </p>
    </>
  );
}
