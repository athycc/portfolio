"use client";
import { useEffect, useRef, useState } from "react";
import { MotionToggle } from "./ambient-motion";
import { DecodedText } from "./decoded-text";

export function DeskHeader() {
  const [theme, setTheme] = useState("system");
  const [clock, setClock] = useState("MANILA, PH");
  const [active, setActive] = useState("about");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const navigation = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!menuOpen) return;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    const siblings = [...document.querySelectorAll<HTMLElement>("main,footer")];
    const inert = siblings.map((element) => element.inert);
    const closeOnResize = () => {
      if (innerWidth >= 800) setMenuOpen(false);
    };
    root.style.overflow = "hidden";
    siblings.forEach((element) => {
      element.inert = true;
    });
    const frame = requestAnimationFrame(() =>
      navigation.current?.querySelector<HTMLAnchorElement>("a")?.focus(),
    );
    window.addEventListener("resize", closeOnResize);
    return () => {
      root.style.overflow = overflow;
      siblings.forEach((element, index) => {
        element.inert = inert[index];
      });
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", closeOnResize);
    };
  }, [menuOpen]);
  useEffect(() => {
    const update = () => {
      setClock(
        new Intl.DateTimeFormat("en-PH", {
          timeZone: "Asia/Manila",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        }).format(new Date()) + " · MANILA",
      );
    };
    update();
    const timer = setInterval(update, 1000);
    setTheme(document.documentElement.dataset.theme || "system");
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    let frame = 0;
    let idle: ReturnType<typeof setTimeout>;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 80);
      const sections = ["about", "work", "life"].filter((id) => document.getElementById(id));
      if (!sections.length) {
        setActive(location.pathname.startsWith("/projects") ? "work" : "about");
        return;
      }
      let current = "about";
      for (const id of sections) {
        if (document.getElementById(id)!.getBoundingClientRect().top < innerHeight * 0.35)
          current = id;
      }
      setActive(current);
    };
    const scroll = () => {
      setScrolling(true);
      clearTimeout(idle);
      idle = setTimeout(() => setScrolling(false), 220);
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", scroll);
      cancelAnimationFrame(frame);
      clearTimeout(idle);
    };
  }, []);
  function toggle() {
    const dark =
      document.documentElement.dataset.theme === "dark" ||
      (!document.documentElement.dataset.theme &&
        matchMedia("(prefers-color-scheme: dark)").matches);
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try {
      localStorage.setItem("cath-theme", next);
    } catch {}
  }
  return (
    <header
      className={
        "desk-topbar" +
        (menuOpen ? " is-menu-open" : "") +
        (scrolled ? " is-scrolled" : "") +
        (scrolling ? " is-scrolling" : "")
      }
      onKeyDown={(event) => {
        if (menuOpen && event.key === "Tab") {
          const controls = [
            menuButton.current!,
            ...navigation.current!.querySelectorAll<HTMLAnchorElement>("a"),
          ];
          const first = controls[0],
            last = controls[controls.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
        if (event.key === "Escape") {
          setMenuOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <a href="/#about" className="desk-monogram" aria-label="CN · Cath Notado, back to About">
        cn
      </a>
      <button
        ref={menuButton}
        className="mobile-menu-toggle"
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={menuOpen}
        aria-controls="main-navigation"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <span aria-hidden="true" />
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </button>
      <nav
        ref={navigation}
        id="main-navigation"
        className="desk-pill top-navigation"
        aria-label="Main navigation"
      >
        {["about", "work", "life"].map((id) => (
          <a
            key={id}
            href={"/#" + id}
            onClick={() => setMenuOpen(false)}
            aria-current={active === id ? "location" : undefined}
            aria-label={id[0].toUpperCase() + id.slice(1)}
          >
            <span
              aria-hidden="true"
              className="nav-label"
              data-label={id[0].toUpperCase() + id.slice(1)}
            >
              <DecodedText text={id[0].toUpperCase() + id.slice(1)} />
            </span>
          </a>
        ))}
      </nav>
      <div className="topbar-right">
        <MotionToggle />
        <time
          className="manila-clock"
          aria-label={clock + " · Philippine Standard Time, UTC plus eight"}
          suppressHydrationWarning
        >
          <span>
            <small>MANILA · UTC+08</small>
            <span className="clock-digits">{clock.replace(" · MANILA", "")}</span>
          </span>
        </time>
        <button
          className="theme-toggle"
          onClick={toggle}
          aria-label="Toggle light and dark mode"
          title="Change appearance"
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            {theme === "dark" ? (
              <>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
              </>
            ) : (
              <path d="M20 15.5A9 9 0 0 1 8.5 4 9 9 0 1 0 20 15.5Z" />
            )}
          </svg>
        </button>
      </div>
    </header>
  );
}
