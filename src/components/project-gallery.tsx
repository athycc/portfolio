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

const desktopQuery = "(min-width: 1024px)";
function subscribeDesktop(callback: () => void) {
  const media = matchMedia(desktopQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

export function ProjectGallery({
  projects,
  renderProject,
  openProject,
  detail,
  onClose,
  onCurrentProject,
}: {
  projects: Project[];
  renderProject: (project: Project, inWall: boolean) => ReactNode;
  openProject: Project | null;
  detail: ReactNode;
  onClose: () => void;
  onCurrentProject: (id: string | null) => void;
}) {
  const phone = useSyncExternalStore(
    subscribePhone,
    () => matchMedia(phoneQuery).matches,
    () => false,
  );
  const desktop = useSyncExternalStore(
    subscribeDesktop,
    () => matchMedia(desktopQuery).matches,
    () => false,
  );
  const reduced = useMotionPreference();
  const [list, setList] = useState(false),
    [active, setActive] = useState(0);
  const host = useRef<HTMLDivElement>(null),
    wall = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const inWall = phone && !list && !reduced && projects.length > 0;
  const inSequence = desktop && !list && !reduced && projects.length > 0;
  const previousSequence = useRef("");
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
      // The camera moves down a straight corridor; each painting stays on its own side wall.
      room.style.setProperty("--walk-x", (Math.cos(progress * Math.PI) * 8).toFixed(2) + "px");
      room.style.setProperty("--walk-y", (Math.sin(progress * Math.PI * 2) * 2).toFixed(2) + "px");
      room.style.setProperty("--walk-z", (progress * 300 - 460).toFixed(2) + "px");
      element.dataset.position = progress.toFixed(3);
      const nearest = Math.round(progress);
      setActive((previous) => (previous === nearest ? previous : nearest));
      room.querySelectorAll<HTMLElement>(".project-gallery-slot").forEach((slot, index) => {
        const side = index % 2 === 0 ? -1 : 1;
        const distance = index - progress;
        const opacity = Math.max(0, Math.min(1, (distance + 0.85) / 0.4, (5 - distance) / 0.8));
        slot.dataset.wall = side < 0 ? "left" : "right";
        slot.style.setProperty(
          "--print-x",
          (side * Math.max(200, innerWidth * 0.55)).toFixed(2) + "px",
        );
        slot.style.setProperty("--print-z", -index * 300 + "px");
        slot.style.setProperty("--print-angle", -side * 70 + "deg");
        slot.style.opacity = String(opacity);
        slot.style.pointerEvents = opacity > 0 ? "auto" : "none";
        const button = slot.querySelector<HTMLButtonElement>(".project-select");
        if (button) button.tabIndex = index === nearest || index === nearest + 1 ? 0 : -1;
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
      ["--walk-x", "--walk-y", "--walk-z"].forEach((name) => room.style.removeProperty(name));
      room.querySelectorAll<HTMLElement>(".project-gallery-slot").forEach((slot) => {
        ["--print-angle", "--print-x", "--print-z"].forEach((name) =>
          slot.style.removeProperty(name),
        );
        delete slot.dataset.wall;
        slot.style.removeProperty("opacity");
        slot.style.removeProperty("pointer-events");
        slot.querySelector<HTMLButtonElement>(".project-select")?.removeAttribute("tabindex");
      });
    };
  }, [inWall, signature, projects.length]);

  useEffect(() => {
    if (!inSequence || !host.current || !wall.current) return;
    const element = host.current,
      stage = element.querySelector<HTMLElement>(".project-gallery-stage")!;
    const slots = [...wall.current.querySelectorAll<HTMLElement>(".project-gallery-slot")];
    if (
      previousSequence.current &&
      previousSequence.current !== signature &&
      element.getBoundingClientRect().top < innerHeight
    ) {
      window.scrollTo({
        top:
          scrollY + element.getBoundingClientRect().top - parseFloat(getComputedStyle(stage).top),
        behavior: "instant",
      });
    }
    previousSequence.current = signature;
    let frame = 0,
      current = -1;
    function update() {
      frame = 0;
      const span = Math.max(1, element.offsetHeight - stage.offsetHeight);
      const progress = Math.max(
        0,
        Math.min(
          projects.length - 1,
          ((parseFloat(getComputedStyle(stage).top) - element.getBoundingClientRect().top) / span) *
            (projects.length - 1),
        ),
      );
      const nearest = Math.round(progress);
      element.dataset.position = progress.toFixed(3);
      element.dataset.current = projects[nearest].id;
      slots.forEach((slot, index) => {
        const shown = index === nearest,
          distance = Math.max(-1, Math.min(1, index - progress));
        if (!shown && slot.contains(document.activeElement)) stage.focus({ preventScroll: true });
        slot.inert = !shown;
        slot.setAttribute("aria-hidden", String(!shown));
        slot.dataset.current = String(shown);
        // Neighbours overlap during the handoff; only the nearest is interactive.
        const blend = Math.max(0, Math.min(1, (0.72 - Math.abs(distance)) / 0.44));
        const opacity = blend * blend * (3 - 2 * blend);
        slot.dataset.exposed = String(opacity > 0);
        slot.style.setProperty("--project-shift", (distance * 58).toFixed(2) + "px");
        slot.style.setProperty("--project-turn", (distance * -2).toFixed(2) + "deg");
        slot.style.opacity = String(opacity);
      });
      if (nearest !== current) {
        current = nearest;
        setActive(nearest);
        onCurrentProject(projects[nearest].id);
      }
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      delete element.dataset.current;
      onCurrentProject(null);
      slots.forEach((slot) => {
        slot.inert = false;
        slot.removeAttribute("aria-hidden");
        delete slot.dataset.current;
        delete slot.dataset.exposed;
        slot.style.removeProperty("--project-shift");
        slot.style.removeProperty("--project-turn");
        slot.style.removeProperty("opacity");
      });
    };
  }, [inSequence, signature, projects.length, onCurrentProject]);
  useEffect(() => {
    if (!inWall || !openProject || !dialog.current) return;
    const modal = dialog.current;
    const overflow = document.body.style.overflow;
    const opener = document.activeElement as HTMLElement | null;
    const scrollPosition = scrollY,
      path = location.pathname;
    document.body.style.overflow = "hidden";
    modal.showModal();
    return () => {
      modal.close();
      document.body.style.overflow = overflow;
      // Browsers can scroll a transformed wall button into view when restoring modal focus.
      if (location.pathname === path && opener?.isConnected) {
        window.scrollTo({ top: scrollPosition, behavior: "instant" });
        opener.focus({ preventScroll: true });
      }
    };
  }, [inWall, openProject]);

  return (
    <>
      <div
        ref={host}
        className={
          "project-gallery" +
          (inWall ? " is-gallery-wall" : inSequence ? " is-project-sequence" : "")
        }
        data-gallery-kind={inWall ? "corridor" : inSequence ? "sequence" : "list"}
        style={{ "--print-count": projects.length } as CSSProperties}
      >
        <div
          className="project-gallery-stage"
          role={inWall || inSequence ? "region" : undefined}
          tabIndex={inSequence ? -1 : undefined}
          aria-label={
            inWall
              ? "Walk-through project gallery"
              : inSequence
                ? "Project scroll sequence"
                : undefined
          }
          onKeyDown={(event) => {
            if (
              !(inWall || inSequence) ||
              !["ArrowLeft", "ArrowRight"].includes(event.key) ||
              (event.target as HTMLElement).matches("input,select,textarea")
            )
              return;
            event.preventDefault();
            move(active + (event.key === "ArrowRight" ? 1 : -1));
          }}
        >
          {(phone || desktop) && (
            <div className="project-view-switch" role="group" aria-label="Project presentation">
              <button
                aria-pressed={!list && !reduced}
                disabled={reduced}
                onClick={() => {
                  setList(false);
                  onClose();
                }}
              >
                {desktop ? "Scroll" : "Gallery"}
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
          <div className="project-gallery-camera">
            <div className="gallery-room" aria-hidden="true">
              <span className="gallery-floor" />
              <span className="gallery-ceiling" />
              <span className="gallery-left-wall" />
              <span className="gallery-right-wall" />
              <span className="gallery-end-wall" />
            </div>
            <div className="project-gallery-wall" ref={wall}>
              {projects.map((project) => renderProject(project, inWall))}
            </div>
          </div>

          {(inWall || inSequence) && (
            <div className="gallery-navigation" aria-label="Gallery navigation">
              <button onClick={() => move(active - 1)} disabled={active === 0}>
                Previous
              </button>
              <span className="gallery-position" aria-live="polite">
                {active + 1} / {projects.length}
              </span>
              <button onClick={() => move(active + 1)} disabled={active === projects.length - 1}>
                Next
              </button>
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
