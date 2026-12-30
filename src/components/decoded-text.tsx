/** Real text is always in flow; decorative pixel layers never alter its wording or dimensions. */
export function DecodedText({ text }: { text: string }) {
  return (
    <span className="decoded-text pixel-text" data-original={text}>
      <span className="pixel-text-ink">{text}</span>
      <span className="pixel-text-dots" aria-hidden="true">
        {text}
      </span>
      <span className="pixel-text-window" aria-hidden="true">
        <span className="pixel-text-grain">{text}</span>
      </span>
    </span>
  );
}
