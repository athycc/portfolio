import type { CSSProperties } from "react";

/** Decorative nested panels disappear completely after an editorial section enters. */
export function SectionWipe({
  direction = "horizontal",
}: {
  direction?: "horizontal" | "vertical";
}) {
  return (
    <div className="scene-wipe" data-direction={direction} aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => (
        <i key={index} style={{ "--layer": index } as CSSProperties} />
      ))}
    </div>
  );
}
