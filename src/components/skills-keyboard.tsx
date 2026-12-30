"use client";
import { useEffect, useRef, useState, type KeyboardEvent, type CSSProperties } from "react";
import { useInView } from "framer-motion";
import { skillMatches } from "@/data/desk-content";
import { keyboardKeys, keyInk, type KeyDefinition } from "./keyboard-3d/model";
import type { KeyboardEngine } from "./keyboard-3d/scene";
import { useMotionPreference } from "./use-reduced-motion";

type Props = {
  tools: readonly string[];
  skill: string;
  selectedSkill?: string;
  sound: boolean;
  audioReady: boolean;
  onHoverSound: () => void;
  onPress: (name: string) => void;
  onHover: (name: string) => void;
  onSound: () => void;
  onClear: () => void;
};

export function SkillsKeyboard(props: Props) {
  const host = useRef<HTMLDivElement>(null),
    engine = useRef<KeyboardEngine | null>(null);
  const near = useInView(host, { margin: "400px", once: true });
  const reduced = useMotionPreference();
  const [mode, setMode] = useState<"loading" | "webgl" | "fallback">("loading");
  const [textControls, setTextControls] = useState(false),
    [expanded, setExpanded] = useState(false);
  const [focused, setFocused] = useState(0);
  const [legend, setLegend] = useState("");
  const current = useRef(props);
  current.current = props;
  useEffect(() => {
    const element = host.current;
    if (!element || !near || textControls) return;
    const controller = new AbortController();
    const { signal } = controller;
    setMode("loading");
    let openingObserver: MutationObserver | undefined;
    let startFrame = 0,
      fallback = 0,
      started = false;
    const start = () => {
      if (started || signal.aborted) return;
      started = true;
      openingObserver?.disconnect();
      clearTimeout(fallback);
      startFrame = requestAnimationFrame(() => {
        void load();
      });
    };
    const load = async () => {
      try {
        const { createKeyboardScene } = await import("./keyboard-3d/scene");
        if (signal.aborted) return;
        const instance = await createKeyboardScene(
          element,
          () => {
            if (!signal.aborted) {
              engine.current?.destroy();
              engine.current = null;
              setMode("fallback");
            }
          },
          signal,
        );
        if (signal.aborted) {
          instance.destroy();
          return;
        }
        engine.current = instance;
        instance.update({
          tools: current.current.tools,
          skill: current.current.selectedSkill || "",
          reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
        });
        setMode("webgl");
      } catch {
        if (!signal.aborted) setMode("fallback");
      }
    };
    // Let the intro deadline and first content paint finish before compiling WebGL.
    if (document.documentElement.dataset.opening === "true") {
      openingObserver = new MutationObserver(() => {
        if (document.documentElement.dataset.opening !== "true") start();
      });
      openingObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-opening"],
      });
      fallback = window.setTimeout(start, 1200);
    } else start();
    return () => {
      controller.abort();
      openingObserver?.disconnect();
      cancelAnimationFrame(startFrame);
      clearTimeout(fallback);
      engine.current?.destroy();
      engine.current = null;
    };
  }, [near, textControls]);
  useEffect(() => {
    engine.current?.update({ tools: props.tools, skill: props.selectedSkill || "", reduced });
  }, [props.tools, props.selectedSkill, reduced, mode]);
  useEffect(() => {
    if (!expanded) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Tab") {
        const buttons = [
          ...host.current!.querySelectorAll<HTMLButtonElement>('button:not([tabindex="-1"])'),
        ];
        const first = buttons[0],
          last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
      if (event.key === "Escape") {
        setExpanded(false);
        host.current?.querySelector<HTMLButtonElement>(".keyboard-expand")?.focus();
      }
    };
    window.addEventListener("keydown", escape);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", escape);
    };
  }, [expanded]);
  function press(key: KeyDefinition) {
    engine.current?.press(key.name);
    if (key.action === "clear") props.onClear();
    else props.onPress(key.name);
  }
  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === "Enter" || event.key === " ")
      engine.current?.press(keyboardKeys[index].name, true);
    let next = index;
    if (event.key === "ArrowLeft") next = Math.max(0, index - 1);
    else if (event.key === "ArrowRight") next = Math.min(keyboardKeys.length - 1, index + 1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = keyboardKeys.length - 1;
    else if (event.key === "Escape") {
      props.onClear();
      return;
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      const key = keyboardKeys[index],
        direction = event.key === "ArrowUp" ? -1 : 1;
      const candidates = keyboardKeys
        .map((k, i) => ({ k, i }))
        .filter(({ k }) => (k.z - key.z) * direction > 0.5)
        .sort(
          (a, b) =>
            Math.abs(a.k.z - key.z) +
            Math.abs(a.k.x - key.x) * 0.7 -
            Math.abs(b.k.z - key.z) -
            Math.abs(b.k.x - key.x) * 0.7,
        );
      next = candidates[0]?.i ?? index;
    } else return;
    event.preventDefault();
    host.current?.querySelectorAll<HTMLButtonElement>("[data-key-name]")[next]?.focus();
  }
  const webgl = mode === "webgl" && !textControls;
  const loading = mode === "loading" && !textControls;
  return (
    <div
      ref={host}
      className={
        "keyboard-3d" +
        (webgl ? " is-webgl" : loading ? " is-loading" : " is-fallback") +
        (expanded ? " is-expanded" : "")
      }
      role={expanded ? "dialog" : undefined}
      aria-modal={expanded ? true : undefined}
      aria-label={expanded ? "Enlarged technology keyboard" : undefined}
      data-renderer={webgl ? "webgl" : mode === "loading" && !textControls ? "loading" : "fallback"}
    >
      <div className="keyboard-view-controls">
        <button
          className="keyboard-expand"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
        >
          {expanded ? "Close enlarged view" : "Enlarge keyboard"}
        </button>
        <button onClick={() => setTextControls(!textControls)} aria-pressed={textControls}>
          {textControls ? "Use 3D view" : "Use text controls"}
        </button>
        <button
          className="keyboard-sound-toggle"
          onClick={props.onSound}
          aria-pressed={props.sound}
          aria-label="Enable keyboard sound"
          title={props.sound && props.audioReady ? "Mute keyboard sound" : "Enable keyboard sound"}
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <path d="M11 5 6 9H3v6h3l5 4Z" />
            {props.sound ? (
              <path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />
            ) : (
              <path d="m16 9 6 6m0-6-6 6" />
            )}
          </svg>
        </button>
      </div>
      <div className="keyboard-scene">
        <div className="keyboard-canvas" />
        <div
          className="key-hit-layer"
          role="group"
          aria-label="Technology keyboard"
          aria-describedby="keyboard-help"
        >
          {keyboardKeys.map((key, index) => (
            <button
              key={key.name}
              className={
                "key-hit" +
                (skillMatches(key.name, props.tools) || props.selectedSkill === key.name
                  ? " is-lit"
                  : "")
              }
              data-key-name={key.name}
              aria-description={key.category}
              aria-label={key.name}
              title={key.name}
              aria-pressed={key.action ? undefined : props.selectedSkill === key.name}
              tabIndex={index === focused ? 0 : -1}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                engine.current?.press(key.name, true);
              }}
              onPointerUp={() => engine.current?.release(key.name)}
              onPointerCancel={() => engine.current?.release(key.name)}
              onKeyUp={() => engine.current?.release(key.name)}
              onClick={() => press(key)}
              onPointerEnter={(event) => {
                setLegend(key.action ? key.label : key.name);
                if (event.pointerType === "mouse") props.onHoverSound();
                engine.current?.hover(key.name);
                if (!key.action) props.onHover(key.name);
              }}
              onPointerLeave={() => {
                engine.current?.hover("");
                setLegend("");
              }}
              onFocus={() => {
                setLegend(key.action ? key.label : key.name);
                setFocused(index);
                engine.current?.hover(key.name);
                if (!key.action) props.onHover(key.name);
              }}
              onBlur={() => {
                engine.current?.hover("");
                setLegend("");
              }}
              onKeyDown={(event) => navigate(event, index)}
              style={{ "--cap-color": key.color, "--cap-ink": keyInk(key.color) } as CSSProperties}
            >
              <span className="key-face-content">
                {key.icon && (
                  <img
                    src={"/desk/icons/ink/" + key.icon + ".svg"}
                    alt=""
                    width="26"
                    height="26"
                    loading={near ? "eager" : "lazy"}
                  />
                )}
                <span className="key-short">{key.action ? key.label : key.name}</span>
              </span>
            </button>
          ))}
        </div>
        {webgl && (
          <output className="keyboard-key-caption" aria-hidden="true">
            {legend}
          </output>
        )}
      </div>
      <p id="keyboard-help" className="sr-only">
        Use arrow keys to move between technologies and Enter to select.
      </p>
      {mode === "fallback" && !textControls && (
        <p className="keyboard-fallback-note">
          3D is unavailable on this device. All technologies and project connections work here.
        </p>
      )}
    </div>
  );
}
