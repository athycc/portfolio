"use client";

/** The early head script owns the deadline, so hydration can never start a late overlay. */
export function VisitLoader() {
  return (
    <div className="visit-loader" role="status" aria-label="Opening portfolio">
      <span className="loader-title">Cath</span>
      <span className="loader-number" aria-hidden="true">
        <small>%</small>
      </span>
      <span className="loader-track" aria-hidden="true">
        <span />
      </span>
      <button
        data-skip-intro
        onClick={() => {
          delete document.documentElement.dataset.opening;
        }}
      >
        Skip introduction
      </button>
    </div>
  );
}
