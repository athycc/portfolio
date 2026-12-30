"use client";
import {
  type ReactNode,
  type CSSProperties,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  cloneElement,
  isValidElement,
} from "react";
import type { Project } from "@/data/portfolio";
import { useMotionPreference } from "./use-reduced-motion";
import { useSpatialGallery, initialSpatialStyle } from "./use-spatial-gallery";
import { motionTiming } from "@/lib/motion";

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
  const [view, setView] = useState<"scroll" | "gallery" | "list">("scroll"),
    [active, setActive] = useState(0),
    [overview, setOverview] = useState<number | null>(null);
  const host = useRef<HTMLDivElement>(null),
    wall = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const inWall =
    (phone || spatialDesktop || view === "gallery") &&
    view !== "list" &&
    overview === null &&
    !reduced &&
    projects.length > 0;
  const inSequence =
    desktop &&
    !spatialDesktop &&
    view === "scroll" &&
    overview === null &&
    !reduced &&
    projects.length > 0;
  const previousSequence = useRef("");
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const imageAnimation = useRef<Animation | null>(null);
  const galleryOpener = useRef<HTMLElement | null>(null);
  const signature = projects.map((p) => p.id).join("|");
  const previousView = useRef(view);
  const handoffScroll = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (handoffScroll.current === null) return;
    window.scrollTo({ top: handoffScroll.current, behavior: "instant" });
    handoffScroll.current = null;
  }, [overview]);
  // Reuse the same project nodes at the end, reserving the completed scroll journey.
  // Scrolling back over that boundary restores the gallery without a page jump.
  useEffect(() => {
    setOverview(null);
    if (view === "list" || reduced || projects.length < 2 || !host.current) return;
    const root = host.current;
    let finale = false,
      boundary = 0,
      inset = 0,
      frame = 0;
    function read() {
      frame = 0;
      const stage = root.querySelector<HTMLElement>(".project-gallery-stage")!;
      if (!finale) {
        inset = parseFloat(getComputedStyle(stage).top) || 0;
        boundary = root.offsetHeight - stage.offsetHeight + 80;
        root.dataset.finaleBoundary = String(boundary);
        root.dataset.finaleInset = String(inset);
      }
      const travelled = inset - root.getBoundingClientRect().top;
      if (!finale && travelled >= boundary) {
        finale = true;
        handoffScroll.current = scrollY;
        setOverview(boundary);
      } else if (finale && travelled < boundary - 24) {
        finale = false;
        handoffScroll.current = scrollY;
        setOverview(null);
      }
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    window.addEventListener("scroll", queue, { passive: true });
    queue();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
    };
  }, [view, reduced, signature, phone, desktop, projects.length]);
  useEffect(() => {
    if (overview === null || reduced || !wall.current) return;
    const animations = [...wall.current.children].map((item, index) =>
      item.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: motionTiming.reveal * 1000,
        delay: Math.min(index, 5) * motionTiming.stagger * 1000,
        easing: "cubic-bezier(.22,1,.36,1)",
      }),
    );
    return () => animations.forEach((animation) => animation.cancel());
  }, [overview, reduced]);
  useEffect(() => {
    if (previousView.current === view) return;
    previousView.current = view;
    if (view === "list") return;
    const frame = requestAnimationFrame(() => move(active, true));
    return () => cancelAnimationFrame(frame);
  }, [view]);
  useEffect(() => {
    if (inWall || spatialDesktop)
      onCurrentProject(inWall ? projects[Math.min(active, projects.length - 1)]?.id || null : null);
  }, [inWall, spatialDesktop, active, signature, onCurrentProject]);

  function closeGallery() {
    if (closeTimer.current) return;
    if (reduced || !dialog.current?.open) return onClose();
    const modal = dialog.current;
    imageAnimation.current?.cancel();
    modal.dataset.closing = "true";
    const image = modal.querySelector<HTMLElement>(".gallery-project-content > img");
    const origin = galleryOpener.current?.querySelector("img")?.getBoundingClientRect();
    if (image && origin) {
      const box = image.getBoundingClientRect();
      imageAnimation.current = image.animate(
        [
          { transform: "none", opacity: 1 },
          {
            transform: `translate3d(${origin.x + origin.width / 2 - box.x - box.width / 2}px,${origin.y + origin.height / 2 - box.y - box.height / 2}px,0) scale(${origin.width / Math.max(1, box.width)})`,
            opacity: 0.8,
          },
        ],
        {
          duration: motionTiming.content * 1000,
          easing: "cubic-bezier(.22,1,.36,1)",
          fill: "forwards",
        },
      );
    }
    closeTimer.current = setTimeout(() => {
      closeTimer.current = null;
      onClose();
    }, motionTiming.content * 1000);
  }
  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    },
    [],
  );

  function move(index: number, instant = false) {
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
      behavior: reduced || instant ? "instant" : "smooth",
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
      current = -1,
      position = 0,
      target = 0,
      previous = 0;
    function readTarget() {
      const span = Math.max(1, element.offsetHeight - stage.offsetHeight);
      target = Math.max(
        0,
        Math.min(
          projects.length - 1,
          ((parseFloat(getComputedStyle(stage).top) - element.getBoundingClientRect().top) / span) *
            (projects.length - 1),
        ),
      );
    }
    function update(now: number) {
      frame = 0;
      const dt = Math.min(120, now - (previous || now - 16));
      previous = now;
      position += (target - position) * (1 - Math.exp(-dt / 85));
      if (Math.abs(position - target) < 0.001) position = target;
      const progress = position;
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
        slot.style.setProperty("--project-shift", (distance * 76).toFixed(2) + "px");
        slot.style.setProperty("--project-turn", (distance * -2).toFixed(2) + "deg");
        slot.style.setProperty("--project-slide", (distance * 92).toFixed(2) + "px");
        slot.style.setProperty("--project-depth", (-Math.abs(distance) * 230).toFixed(2) + "px");
        slot.style.setProperty("--project-yaw", (distance * -14).toFixed(2) + "deg");
        slot.style.setProperty("--project-copy-shift", (distance * 26).toFixed(2) + "px");
        slot.style.setProperty(
          "--project-copy-opacity",
          String(Math.max(0, Math.min(1, (0.5 - Math.abs(distance)) / 0.22))),
        );
        slot.style.opacity = String(opacity);
      });
      if (nearest !== current) {
        current = nearest;
        setActive(nearest);
        onCurrentProject(projects[nearest].id);
      }
      if (position !== target) frame = requestAnimationFrame(update);
    }
    const queue = () => {
      readTarget();
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    readTarget();
    position = target;
    queue();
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
        for (const name of ["slide", "depth", "yaw", "copy-shift", "copy-opacity"])
          slot.style.removeProperty("--project-" + name);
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
    galleryOpener.current = opener;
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
      const image = modal.querySelector<HTMLElement>(".gallery-project-content > img");
      if (image && !reduced) {
        image.dataset.imageTransition = "expanding";
        imageAnimation.current = image.animate(
          [
            {
              transform: `translate3d(${imageBox.x + imageBox.width / 2 - expanded.x - expanded.width / 2}px,${imageBox.y + imageBox.height / 2 - expanded.y - expanded.height / 2}px,0) scale(${imageBox.width / Math.max(1, expanded.width)})`,
              opacity: 0.7,
            },
            { transform: "none", opacity: 1 },
          ],
          { duration: motionTiming.content * 1000, easing: "cubic-bezier(.22,1,.36,1)" },
        );
        imageAnimation.current.onfinish = () => {
          image.dataset.imageTransition = "settled";
        };
      }
    }
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
      closeTimer.current = null;
      imageAnimation.current?.cancel();
      imageAnimation.current = null;
      galleryOpener.current = null;
      delete modal.dataset.closing;
      modal.close();
      document.body.style.overflow = overflow;
      // Browsers can scroll a transformed wall button into view when restoring modal focus.
      if (location.pathname === path && opener?.isConnected) {
        window.scrollTo({ top: scrollPosition, behavior: "instant" });
        opener.focus({ preventScroll: true });
      }
    };
  }, [inWall, openProject, reduced]);

  return (
    <>
      <div
        ref={host}
        className={
          "project-gallery" +
          (inWall ? " is-gallery-wall" : inSequence ? " is-project-sequence" : "") +
          (overview !== null ? " is-gallery-overview" : "")
        }
        data-gallery-kind={inWall ? "spatial" : inSequence ? "sequence" : "list"}
        data-gallery-finale={overview !== null ? "list" : "gallery"}
        style={
          {
            "--print-count": projects.length,
            ...(overview !== null ? { paddingTop: overview } : {}),
          } as CSSProperties
        }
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
                aria-pressed={
                  overview === null &&
                  ((view === "scroll" && !reduced) || (!desktop && view === "gallery" && !reduced))
                }
                disabled={reduced}
                onClick={() => {
                  setOverview(null);
                  setView("scroll");
                  onClose();
                  requestAnimationFrame(() => move(active, true));
                }}
              >
                {desktop && !spatialDesktop ? "Scroll" : "Gallery"}
              </button>
              {desktop && !spatialDesktop && (
                <button
                  aria-pressed={overview === null && view === "gallery" && !reduced}
                  disabled={reduced}
                  onClick={() => {
                    setOverview(null);
                    setView("gallery");
                    onClose();
                  }}
                >
                  Gallery
                </button>
              )}
              <button
                aria-pressed={view === "list" || reduced || overview !== null}
                onClick={() => {
                  if (host.current)
                    window.scrollTo({
                      top: scrollY + host.current.getBoundingClientRect().top,
                      behavior: "instant",
                    });
                  setView("list");
                  setOverview(null);
                  onClose();
                }}
              >
                List
              </button>
            </div>
          )}
          <div className="project-gallery-camera">
            {overview !== null && (
              <p className="sr-only" role="status">
                All {projects.length} projects. Scroll up to return to the gallery.
              </p>
            )}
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
