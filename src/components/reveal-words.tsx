import type { CSSProperties } from "react";

/** Original, accessible word masks; the unenhanced text is always visible. */
export function RevealWords({ text }: { text: string }) {
  return (
    <span className="reveal-words">
      <span className="sr-only">{text}</span>
      {text.split(" ").map((word, index) => (
        <span key={index} aria-hidden="true">
          <span className="reveal-word-mask">
            <span className="reveal-word" style={{ "--word-index": index } as CSSProperties}>
              {word}
            </span>
          </span>{" "}
        </span>
      ))}
    </span>
  );
}
