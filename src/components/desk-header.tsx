"use client";
import { useEffect, useState } from "react";

export function DeskHeader() {
  const [theme, setTheme] = useState("system");
  const [clock, setClock] = useState("MANILA, PH");
  const [active, setActive] = useState("about");
  useEffect(() => {
    const update = () =>
      setClock(
        new Intl.DateTimeFormat("en-PH", {
          timeZone: "Asia/Manila",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }).format(new Date()) + " · MANILA",
      );
    update();
    const timer = setInterval(update, 30000);
    setTheme(document.documentElement.dataset.theme || "system");
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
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
    <header className="desk-topbar">
      <a href="/#about" className="desk-monogram" aria-label="CN · Cath Notado, back to About">
        cn
      </a>
      <nav className="desk-pill top-navigation" aria-label="Main navigation">
        {["about", "work", "life"].map((id) => (
          <a key={id} href={"/#" + id} aria-current={active === id ? "location" : undefined}>
            {id[0].toUpperCase() + id.slice(1)}
          </a>
        ))}
      </nav>
      <div className="topbar-right">
        <time suppressHydrationWarning>{clock}</time>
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
