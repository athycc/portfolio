"use client";
import type { CSSProperties } from "react";
import { keyboardGroups, skillMatches } from "@/data/desk-content";
import { keyAppearance } from "@/data/keyboard";

type Props = {
  tools: readonly string[];
  skill: string;
  sound: boolean;
  onPress: (name: string) => void;
  onHover: (name: string) => void;
  onSound: () => void;
  onClear: () => void;
};
export function SkillsKeyboard({ tools, skill, sound, onPress, onHover, onSound, onClear }: Props) {
  return (
    <div className="keyboard-case colored-keyboard">
      <div className="keyboard-cable" aria-hidden="true" />
      <div className="keyboard-function-row">
        <button
          className="hardware-key escape-key"
          onClick={onClear}
          aria-label="Reset selected project"
        >
          esc
        </button>
        <span className="hardware-model">CN—034 / CURIOUS KEYS</span>
        <div className="keyboard-leds" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
      </div>
      {keyboardGroups.map((group) => (
        <div
          className="keyboard-group"
          key={group.name}
          role="group"
          aria-label={group.name + " keys"}
        >
          <span className="key-group-label">{group.name}</span>
          <div className="key-row">
            {group.keys.map(([name, label]) => {
              const used = skillMatches(name, tools),
                look = keyAppearance[name] || { face: "#eee" };
              return (
                <button
                  className={"skill-key" + (used ? " is-lit" : "")}
                  key={name}
                  aria-label={name}
                  aria-pressed={skill === name}
                  onClick={() => onPress(name)}
                  onMouseEnter={() => onHover(name)}
                  onFocus={() => onHover(name)}
                  style={
                    { "--key-face": look.face, "--key-ink": look.ink || "#202020" } as CSSProperties
                  }
                >
                  <span className="key-face-content">
                    {look.icon ? (
                      <img
                        src={"/desk/icons/" + look.icon + ".svg"}
                        alt=""
                        width="25"
                        height="25"
                        loading="lazy"
                      />
                    ) : (
                      <span className="key-fallback-logo" aria-hidden="true">
                        {name === "Power BI" ? "▥" : name === "shadcn/ui" ? "╱" : label}
                      </span>
                    )}
                    <span className="key-short">{label}</span>
                  </span>
                  <span className="key-tooltip" role="tooltip">
                    {name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div className="keyboard-modifier-row">
        <span className="hardware-key" aria-hidden="true">
          ctrl
        </span>
        <span className="hardware-key" aria-hidden="true">
          alt
        </span>
        <button
          className="hardware-key spacebar"
          onClick={onClear}
          aria-label="Clear project highlighting"
        >
          CONNECT THE DOTS
        </button>
        <span className="hardware-key" aria-hidden="true">
          fn
        </span>
        <span className="hardware-key" aria-hidden="true">
          ← ↓ →
        </span>
      </div>
      <div className="keyboard-bottom">
        <span>CATH / A WORK IN PROGRESS</span>
        <button onClick={onSound} aria-pressed={sound} aria-label="Enable keyboard sound">
          SOUND {sound ? "ON" : "OFF"}
        </button>
      </div>
    </div>
  );
}
