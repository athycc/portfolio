"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { motion, useAnimationControls } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { useMotionPreference } from "./use-reduced-motion";
import { motionTiming } from "@/lib/motion";

const { ease } = motionTiming;
const normalize = (path: string) => path.replace(/\/$/, "") || "/";

export function PageTransitions() {
  const pathname = usePathname(),
    router = useRouter(),
    reduced = useMotionPreference();
  const controls = useAnimationControls();
  const busy = useRef(false),
    pending = useRef<{ path: string; hash: string } | null>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousPath = useRef(pathname);
  const [phase, setPhase] = useState("idle"),
    [label, setLabel] = useState("");
  useEffect(() => {
    const changed = previousPath.current !== pathname;
    previousPath.current = pathname;
    if (!changed || busy.current || reduced) return;
    const page = document.querySelector<HTMLElement>(".desk-site");
    const animation = page?.animate(
      [
        { transform: "translate3d(0,-24px,0) scale(.985)", opacity: 0.6 },
        { transform: "none", opacity: 1 },
      ],
      { duration: motionTiming.content * 1000, easing: "cubic-bezier(.22,1,.36,1)" },
    );
    return () => animation?.cancel();
  }, [pathname, reduced]);

  const reveal = useCallback(async () => {
    if (timeout.current) clearTimeout(timeout.current);
    timeout.current = null;
    pending.current = null;
    setPhase("reveal");
    document.documentElement.classList.remove("is-positioning-view");
    await controls.start({ y: "110%", transition: { duration: motionTiming.routeReveal, ease } });
    busy.current = false;
    setPhase("idle");
  }, [controls]);

  useEffect(() => {
    document.documentElement.dataset.navigationPhase = phase;
    return () => {
      delete document.documentElement.dataset.navigationPhase;
    };
  }, [phase]);

  useEffect(() => {
    const destination = pending.current;
    if (destination?.path !== normalize(pathname)) return;
    let frame = 0;
    // Wait for the incoming section to mount before uncovering or moving focus.
    const ready = () => {
      if (pending.current !== destination) return;
      const target = destination.hash
        ? document.getElementById(decodeURIComponent(destination.hash.slice(1)))
        : document.getElementById("main-content");
      if (!target) {
        frame = requestAnimationFrame(ready);
        return;
      }
      frame = requestAnimationFrame(() => {
        document.documentElement.classList.add("is-positioning-view");
        if (destination.hash) target.scrollIntoView({ behavior: "instant", block: "start" });
        const heading = target.querySelector<HTMLElement>("h1,h2") || target;
        heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
        frame = requestAnimationFrame(() => void reveal());
      });
    };
    frame = requestAnimationFrame(ready);
    return () => cancelAnimationFrame(frame);
  }, [pathname, reveal]);

  useEffect(() => {
    if (reduced) {
      controls.stop();
      controls.set({ y: "110%" });
      if (timeout.current) clearTimeout(timeout.current);
      pending.current = null;
      busy.current = false;
      setPhase("idle");
      document.documentElement.classList.remove("is-positioning-view");
      return;
    }
    function click(event: MouseEvent) {
      // OS preference changes can precede React's effect cleanup by one frame.
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const link = (event.target as Element)?.closest<HTMLAnchorElement>("a[href]");
      if (
        !link ||
        link.target === "_blank" ||
        link.hasAttribute("download") ||
        link.classList.contains("skip-link")
      )
        return;
      const url = new URL(link.href, location.href);
      if (
        url.origin !== location.origin ||
        !["http:", "https:"].includes(url.protocol) ||
        /\.[a-z0-9]+$/i.test(url.pathname)
      )
        return;
      const samePage = normalize(url.pathname) === normalize(location.pathname);
      const target =
        samePage && url.hash
          ? document.getElementById(decodeURIComponent(url.hash.slice(1)))
          : null;
      if (samePage && !target) return;
      event.preventDefault();
      if (busy.current) return;
      busy.current = true;
      setLabel(
        target
          ? { about: "About", work: "Work", life: "Life", contact: "Let’s talk" }[target.id] ||
              "Cath"
          : url.pathname.startsWith("/projects/")
            ? "Project notes"
            : url.pathname === "/projects"
              ? "Work"
              : url.pathname === "/life"
                ? "Life"
                : "Cath",
      );
      setPhase("cover");
      controls.set({ y: "-110%" });
      void controls
        .start({ y: "0%", transition: { duration: motionTiming.routeCover, ease } })
        .then(() => {
          if (!busy.current) return;
          // A native dialog occupies the top layer; close it once the curtain covers the page.
          document
            .querySelectorAll<HTMLDialogElement>("dialog[open]")
            .forEach((dialog) => dialog.close());
          if (target) {
            history.pushState(null, "", url.pathname + url.search + url.hash);
            // Measure anchors in their final layout while the curtain covers the outgoing scale.
            document.documentElement.classList.add("is-positioning-view");
            target.scrollIntoView({ behavior: "instant", block: "start" });
            const heading = target.querySelector<HTMLElement>("h1,h2") || target;
            heading.setAttribute("tabindex", "-1");
            heading.focus({ preventScroll: true });
            void reveal();
          } else {
            pending.current = { path: normalize(url.pathname), hash: url.hash };
            setPhase("covered");
            timeout.current = setTimeout(() => void reveal(), 5000);
            router.push(url.pathname + url.search + url.hash);
          }
        });
    }
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [reduced, controls, reveal, router]);

  useEffect(
    () => () => {
      if (timeout.current) clearTimeout(timeout.current);
      controls.stop();
      document.documentElement.classList.remove("is-positioning-view");
    },
    [controls],
  );
  return (
    <div className="page-curtain-stage" data-phase={phase} aria-hidden="true">
      <motion.div className="page-curtain" initial={{ y: "110%" }} animate={controls}>
        <div className="curtain-card-stack">
          {[0, 1, 2].map((index) => (
            <i key={index} style={{ "--layer": index } as CSSProperties} />
          ))}
        </div>
        <div className="curtain-bands">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="curtain-pixels">
          {Array.from({ length: 96 }, (_, index) => (
            <i
              key={index}
              style={
                {
                  "--pixel-index": (index % 12) + Math.floor(index / 12),
                  "--pixel-row": Math.floor(index / 12),
                } as CSSProperties
              }
            />
          ))}
        </div>
        <span>{label}</span>
      </motion.div>
    </div>
  );
}
