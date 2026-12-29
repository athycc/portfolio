"use client";
import {
  type ReactNode,
  type CSSProperties,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { Project } from "@/data/portfolio";
import { useMotionPreference } from "./use-reduced-motion";

const phoneQuery = "(max-width: 799px)";
function subscribePhone(callback: () => void) {
  const media = matchMedia(phoneQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

export function ProjectGallery({
  projects,
  renderProject,
  openProject,
  detail,
  onOpen,
  onClose,
}: {
  projects: Project[];
  renderProject: (project: Project, inWall: boolean) => ReactNode;
  openProject: Project | null;
  detail: ReactNode;
  onOpen: (project: Project) => void;
  onClose: () => void;
}) {
  const phone = useSyncExternalStore(
    subscribePhone,
    () => matchMedia(phoneQuery).matches,
    () => false,
  );
  const reduced = useMotionPreference();
  const [list, setList] = useState(false),
    [active, setActive] = useState(0);
  const host = useRef<HTMLDivElement>(null),
    wall = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const inWall = phone && !list && !reduced && projects.length > 0;
  const current = projects[Math.min(active, projects.length - 1)];
  const signature = projects.map((p) => p.id).join("|");

  function move(index: number) {
    if (!host.current) return;
    const next = Math.max(0, Math.min(projects.length - 1, index));
    const box = host.current.getBoundingClientRect();
    const stage = host.current.querySelector<HTMLElement>(".project-gallery-stage")!;
    const inset = parseFloat(getComputedStyle(stage).top) || 0;
    const range =
      host.current.offsetHeight -
      (host.current.querySelector<HTMLElement>(".project-gallery-stage")?.offsetHeight ||
        innerHeight);
    window.scrollTo({
      top: scrollY + box.top - inset + (range * next) / Math.max(1, projects.length - 1),
      behavior: reduced ? "instant" : "smooth",
    });
  }

  useEffect(() => {
    if (!inWall || !host.current || !wall.current) return;
    const element = host.current,
      room = wall.current;
    let frame = 0;
    function update() {
      frame = 0;
      const span = Math.max(
        1,
        element.offsetHeight -
          (element.querySelector<HTMLElement>(".project-gallery-stage")?.offsetHeight ||
            innerHeight),
      );
      const progress = Math.max(
        0,
        Math.min(
          projects.length - 1,
          ((parseFloat(getComputedStyle(element.querySelector(".project-gallery-stage")!).top) -
            element.getBoundingClientRect().top) /
            span) *
            (projects.length - 1),
        ),
      );
      room.style.setProperty("--wall-angle", (-progress * 36).toFixed(3) + "deg");
      // A reversible dolly and lateral stride make the camera travel past each print.
      const stride = progress * Math.PI * 2;
      room.style.setProperty("--walk-x", (Math.sin(stride) * 18).toFixed(2) + "px");
      room.style.setProperty("--walk-y", (Math.sin(stride * 2) * 3).toFixed(2) + "px");
      room.style.setProperty("--walk-z", (Math.cos(stride) * 24).toFixed(2) + "px");
      element.dataset.position = progress.toFixed(3);
      const nearest = Math.round(progress);
      setActive((previous) => (previous === nearest ? previous : nearest));
      room.querySelectorAll<HTMLElement>(".project-gallery-slot").forEach((slot, index) => {
        const distance = Math.abs(index - progress);
        slot.style.setProperty("--print-angle", index * 36 + "deg");
        slot.style.opacity = distance < 2.6 ? "1" : "0";
        slot.style.pointerEvents = distance < 1.2 ? "auto" : "none";
        const button = slot.querySelector<HTMLButtonElement>(".project-select");
        if (button) button.tabIndex = index === nearest ? 0 : -1;
      });
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    queue();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      ["--wall-angle", "--walk-x", "--walk-y", "--walk-z"].forEach((name) =>
        room.style.removeProperty(name),
      );
      room.querySelectorAll<HTMLElement>(".project-gallery-slot").forEach((slot) => {
        slot.style.removeProperty("--print-angle");
        slot.style.removeProperty("opacity");
        slot.style.removeProperty("pointer-events");
        slot.querySelector<HTMLButtonElement>(".project-select")?.removeAttribute("tabindex");
      });
    };
  }, [inWall, signature, projects.length]);

  useEffect(() => {
    if (!inWall || !openProject || !dialog.current) return;
    const modal = dialog.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    modal.showModal();
    return () => {
      modal.close();
      document.body.style.overflow = overflow;
    };
  }, [inWall, openProject]);

  return (
    <>
      <div
        ref={host}
        className={"project-gallery" + (inWall ? " is-gallery-wall" : "")}
        style={{ "--print-count": projects.length } as CSSProperties}
      >
        <div
          className="project-gallery-stage"
          role={inWall ? "region" : undefined}
          aria-label={inWall ? "Project gallery wall" : undefined}
          onKeyDown={(event) => {
            if (!inWall || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
            event.preventDefault();
            move(active + (event.key === "ArrowRight" ? 1 : -1));
          }}
        >
          {phone && (
            <div className="project-view-switch" role="group" aria-label="Project presentation">
              <button
                aria-pressed={!list && !reduced}
                disabled={reduced}
                onClick={() => {
                  setList(false);
                  onClose();
                }}
              >
                Gallery
              </button>
              <button
                aria-pressed={list || reduced}
                onClick={() => {
                  if (host.current)
                    window.scrollTo({
                      top: scrollY + host.current.getBoundingClientRect().top,
                      behavior: "instant",
                    });
                  setList(true);
                  onClose();
                }}
              >
                List
              </button>
            </div>
          )}
          <div className="gallery-room" aria-hidden="true">
            <span className="gallery-floor" />
          </div>
          <div className="project-gallery-camera">
            <div className="project-gallery-wall" ref={wall}>
              {projects.map((project) => renderProject(project, inWall))}
            </div>
          </div>
          {inWall && current && (
            <div className="gallery-caption">
              <p className="gallery-position" aria-live="polite">
                {active + 1} / {projects.length}
              </p>
              <h3>{current.title}</h3>
              <p className="gallery-role">{current.role}</p>
              <p className="gallery-summary">{current.summary}</p>
              <div className="gallery-controls">
                <button onClick={() => move(active - 1)} disabled={active === 0}>
                  Previous
                </button>
                <button
                  className="gallery-open"
                  aria-haspopup="dialog"
                  aria-controls="gallery-project-modal"
                  onClick={() => onOpen(current)}
                >
                  View project
                </button>
                <button onClick={() => move(active + 1)} disabled={active === projects.length - 1}>
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <dialog
        ref={dialog}
        className="project-gallery-dialog"
        id="gallery-project-modal"
        aria-labelledby="gallery-project-title"
        onCancel={onClose}
        onClose={onClose}
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        {openProject && (
          <div className="gallery-project-content">
            <button className="gallery-project-close" aria-label="Close project" onClick={onClose}>
              ×
            </button>
            {openProject.safeImage && (
              <img
                src={openProject.safeImage}
                alt={openProject.imageAlt || openProject.title}
                width="640"
                height="400"
              />
            )}
            <h3 id="gallery-project-title">{openProject.title}</h3>
            <p>{openProject.summary}</p>
            {detail}
          </div>
        )}
      </dialog>
    </>
  );
}
