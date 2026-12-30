"use client";
import {
  type ReactNode,
  type CSSProperties,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  cloneElement,
  isValidElement,
} from "react";
import type { Project } from "@/data/portfolio";
import { useMotionPreference } from "./use-reduced-motion";
import { useSpatialGallery, initialSpatialStyle } from "./use-spatial-gallery";

const phoneQuery = "(max-width: 1023px)";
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
  spatialDesktop = false,
}: {
  projects: Project[];
  renderProject: (project: Project, inWall: boolean) => ReactNode;
  openProject: Project | null;
  detail: ReactNode;
  onClose: () => void;
  onCurrentProject: (id: string | null) => void;
  spatialDesktop?: boolean;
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
  const inWall = (phone || spatialDesktop) && !list && !reduced && projects.length > 0;
  const inSequence = desktop && !spatialDesktop && !list && !reduced && projects.length > 0;
  const previousSequence = useRef("");
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const signature = projects.map((p) => p.id).join("|");
  useEffect(() => {
    if (spatialDesktop)
      onCurrentProject(inWall ? projects[Math.min(active, projects.length - 1)]?.id || null : null);
  }, [inWall, spatialDesktop, active, signature, onCurrentProject]);

  function closeGallery() {
    if (closeTimer.current) return;
    if (reduced || !dialog.current?.open) return onClose();
    dialog.current.dataset.closing = "true";
    closeTimer.current = setTimeout(() => {
      closeTimer.current = null;
      onClose();
    }, 250);
  }
  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    },
    [],
  );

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

  useSpatialGallery(inWall, host, wall, signature, projects.length, setActive);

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
    delete modal.dataset.closing;
    const overflow = document.body.style.overflow;
    const opener = document.activeElement as HTMLElement | null;
    const scrollPosition = scrollY,
      path = location.pathname;
    const imageBox = opener?.querySelector("img")?.getBoundingClientRect();
    document.body.style.overflow = "hidden";
    modal.showModal();
    const expanded = modal.querySelector(".gallery-project-content > img")?.getBoundingClientRect();
    if (imageBox && expanded) {
      modal.style.setProperty(
        "--gallery-from-x",
        `${imageBox.x + imageBox.width / 2 - expanded.x - expanded.width / 2}px`,
      );
      modal.style.setProperty(
        "--gallery-from-y",
        `${imageBox.y + imageBox.height / 2 - expanded.y - expanded.height / 2}px`,
      );
      modal.style.setProperty(
        "--gallery-from-scale",
        String(Math.min(1, imageBox.width / expanded.width)),
      );
    }
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
      closeTimer.current = null;
      delete modal.dataset.closing;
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
        data-gallery-kind={inWall ? "spatial" : inSequence ? "sequence" : "list"}
        style={{ "--print-count": projects.length } as CSSProperties}
      >
        <div
          className="project-gallery-stage"
          role={inWall || inSequence ? "region" : undefined}
          tabIndex={inSequence ? -1 : undefined}
          aria-label={
            inWall ? "Spatial project gallery" : inSequence ? "Project scroll sequence" : undefined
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
          {(phone || desktop || spatialDesktop) && (
            <div className="project-view-switch" role="group" aria-label="Project presentation">
              <button
                aria-pressed={!list && !reduced}
                disabled={reduced}
                onClick={() => {
                  setList(false);
                  onClose();
                }}
              >
                {desktop && !spatialDesktop ? "Scroll" : "Gallery"}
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
            <div className="project-gallery-wall" ref={wall}>
              {projects.map((project, index) => {
                const item = renderProject(project, inWall);
                return inWall && isValidElement<{ style?: CSSProperties }>(item)
                  ? cloneElement(item, { style: initialSpatialStyle(index) })
                  : item;
              })}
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
        onCancel={(event) => {
          event.preventDefault();
          closeGallery();
        }}
        onClose={onClose}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeGallery();
        }}
      >
        {openProject && (
          <div className="gallery-project-content">
            <button
              className="gallery-project-close"
              aria-label="Close project"
              onClick={closeGallery}
            >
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
