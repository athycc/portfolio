import { Fragment, type CSSProperties } from "react";
import { DecodedText } from "./decoded-text";

/** Original, accessible word masks; the unenhanced text is always visible. */
export function RevealWords({ text, copy = false }: { text: string; copy?: boolean }) {
  return (
    <span className={"reveal-words" + (copy ? " pixel-copy" : "")}>
      <span className="sr-only">{text}</span>
      {text.split(" ").map((word, index) => (
        <Fragment key={index}>
          <span className="reveal-word-mask" aria-hidden="true">
            <span className="reveal-word" style={{ "--word-index": index } as CSSProperties}>
              <DecodedText text={word} />
            </span>
          </span>{" "}
        </Fragment>
      ))}
    </span>
  );
}

/** Body copy stays in normal flow and readable while the decorative pixels resolve. */
export function RevealCopy({ text }: { text: string }) {
  return <RevealWords text={text} copy />;
}
