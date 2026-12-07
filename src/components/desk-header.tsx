"use client";
import { useEffect, useRef, useState } from "react";

export function DeskHeader() {
  const [theme, setTheme] = useState("system");
  const [clock, setClock] = useState("MANILA, PH");
  const [dial, setDial] = useState({ hour: 0, minute: 0, second: 0 });
  const [active, setActive] = useState("about");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const update = () => {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Manila",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
      }).formatToParts(new Date());
      const number = (type: string) => Number(parts.find((part) => part.type === type)?.value || 0);
      setDial({
        hour: number("hour") * 30 + number("minute") / 2,
        minute: number("minute") * 6,
        second: number("second") * 6,
      });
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
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", scroll);
      cancelAnimationFrame(frame);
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
        "desk-topbar" + (menuOpen ? " is-menu-open" : "") + (scrolled ? " is-scrolled" : "")
      }
      onKeyDown={(event) => {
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
      <nav id="main-navigation" className="desk-pill top-navigation" aria-label="Main navigation">
        {["about", "work", "life"].map((id) => (
          <a
            key={id}
            href={"/#" + id}
            onClick={() => setMenuOpen(false)}
            aria-current={active === id ? "location" : undefined}
          >
            {id[0].toUpperCase() + id.slice(1)}
          </a>
        ))}
      </nav>
      <div className="topbar-right">
        <time
          className="manila-clock"
          aria-label={clock + " · Philippine Standard Time, UTC plus eight"}
          suppressHydrationWarning
        >
          <svg className="clock-face" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
            <circle cx="16" cy="16" r="14" />
            <path d="M16 3v2m13 11h-2M16 29v-2M3 16h2" />
            <path
              className="clock-hour"
              d="M16 16V9"
              transform={"rotate(" + dial.hour + " 16 16)"}
            />
            <path d="M16 16V6" transform={"rotate(" + dial.minute + " 16 16)"} />
            <path
              className="clock-second"
              d="M16 19V5"
              transform={"rotate(" + dial.second + " 16 16)"}
            />
            <circle className="clock-center" cx="16" cy="16" r="1.5" />
          </svg>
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
