"use client";
import { useMotionPreference } from "./use-reduced-motion";
import { useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { motion, useMotionValue, useSpring, type PanInfo } from "framer-motion";
import { deskCopy } from "@/data/desk-content";

type Item = {
  image?: string;
  id: string;
  label: string;
  className: string;
  angle: number;
  content: ReactNode;
  description: string;
};
function Draggable({
  item,
  bounds,
  onInspect,
  nextLayer,
}: {
  item: Item;
  bounds: RefObject<HTMLDivElement | null>;
  onInspect: (item: Item) => void;
  nextLayer: () => number;
}) {
  const x = useMotionValue(0),
    y = useMotionValue(0),
    tilt = useSpring(item.angle, { stiffness: 260, damping: 22 });
  const [layer, setLayer] = useState(2);
  const [held, setHeld] = useState(false);
  const moved = useRef(false);
  const reduced = useMotionPreference();
  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.shiftKey ? 30 : 12;
    const dx = event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
    const dy = event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0;
    if (dx || dy) {
      event.preventDefault();
      const box = event.currentTarget.getBoundingClientRect(),
        area = bounds.current!.getBoundingClientRect();
      x.set(x.get() + Math.max(area.left - box.left, Math.min(dx, area.right - box.right)));
      y.set(y.get() + Math.max(area.top - box.top, Math.min(dy, area.bottom - box.bottom)));
      setLayer(nextLayer());
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onInspect(item);
    }
  }
  function drag(_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (Math.abs(info.offset.x) + Math.abs(info.offset.y) > 5) moved.current = true;
    if (!reduced) tilt.set(item.angle + Math.max(-8, Math.min(8, info.velocity.x / 90)));
  }
  return (
    <motion.div
      className={"desk-object " + item.className}
      data-object={item.id}
      data-dragging={held}
      role="button"
      tabIndex={0}
      aria-label={
        ["note", "id-card", "bouldering", "community"].includes(item.id)
          ? undefined
          : item.label + ". Drag or use arrow keys to move. Press Enter for details."
      }
      aria-describedby="drag-instructions"
      style={{ x, y, rotate: tilt, zIndex: layer }}
      drag
      dragConstraints={bounds}
      dragElastic={0}
      dragMomentum={!reduced}
      dragTransition={{ power: 0.15, timeConstant: 220, bounceStiffness: 380, bounceDamping: 28 }}
      animate={{ scale: held && !reduced ? 1.04 : 1 }}
      onPointerDown={() => {
        moved.current = false;
        setLayer(nextLayer());
      }}
      onDragStart={() => setHeld(true)}
      onDrag={drag}
      onDragEnd={() => {
        setHeld(false);
        tilt.set(item.angle);
      }}
      onKeyDown={keyboard}
      onClick={() => {
        if (!moved.current) onInspect(item);
      }}
    >
      {item.content}
    </motion.div>
  );
}

export function DeskHero() {
  const bounds = useRef<HTMLDivElement>(null),
    layer = useRef(3),
    dialog = useRef<HTMLDialogElement>(null);
  const [inspected, setInspected] = useState<Item | null>(null);
  const items: Item[] = [
    {
      id: "laptop",
      image: "/desk/cutouts/laptop.webp",
      label: "Laptop",
      className: "object-laptop",
      angle: -7,
      description: "Software development, data, automation. Different tools on the same desk.",
      content: (
        <img
          src="/desk/cutouts/laptop.webp"
          alt="Open silver laptop"
          width="280"
          height="220"
          draggable={false}
        />
      ),
    },
    {
      id: "coffee",
      image: "/desk/cutouts/coffee.webp",
      label: "Coffee",
      className: "object-coffee",
      angle: 8,
      description: "A small pause between ideas.",
      content: (
        <img
          src="/desk/cutouts/coffee.webp"
          alt="Coffee cup with latte art"
          width="180"
          height="180"
          draggable={false}
        />
      ),
    },
    {
      id: "notebook",
      image: "/desk/cutouts/notebook.webp",
      label: "Notebook",
      className: "object-notebook",
      angle: 8,
      description: "A place to put the next what-if.",
      content: (
        <img
          src="/desk/cutouts/notebook.webp"
          alt="Notebook and pen"
          width="140"
          height="200"
          draggable={false}
        />
      ),
    },
    {
      id: "headphones",
      image: "/desk/cutouts/headphones.webp",
      label: "Headphones",
      className: "object-headphones",
      angle: 5,
      description: "A little space to focus.",
      content: (
        <img
          src="/desk/cutouts/headphones.webp"
          alt="White over-ear headphones"
          width="170"
          height="190"
          draggable={false}
        />
      ),
    },
    {
      id: "cat",
      image: "/desk/cutouts/cat.webp",
      label: "Cat photograph",
      className: "object-cat",
      angle: -4,
      description: "A cat I photographed. An excellent desk companion.",
      content: (
        <img
          src="/desk/cutouts/cat.webp"
          alt="Tabby cat photographed by Cath"
          width="180"
          height="200"
          draggable={false}
        />
      ),
    },
    {
      id: "bouldering",
      image: "/desk/photos/bouldering-960.webp",
      label: "Bouldering photo",
      className: "object-bouldering photo-object",
      angle: 7,
      description: "Finding the next hold. From my Life photo collection.",
      content: (
        <>
          <img
            src="/desk/photos/bouldering-480.webp"
            alt="Cath’s photograph at the bouldering gym"
            width="210"
            height="150"
            draggable={false}
          />
          <span>one hold at a time ↗</span>
        </>
      ),
    },
    {
      id: "community",
      image: "/desk/photos/aws-rtu-org-960.webp",
      label: "Community photo",
      className: "object-community photo-object",
      angle: -6,
      description: "AWS Student Builder Group Alpha at Rizal Technological University.",
      content: (
        <>
          <img
            src="/desk/photos/aws-rtu-org-480.webp"
            alt="AWS RTU organization group photograph"
            width="220"
            height="140"
            draggable={false}
          />
          <span>better, together.</span>
        </>
      ),
    },
    {
      id: "note",
      label: "Sticky note",
      className: "object-note",
      angle: -6,
      description: deskCopy.quote,
      content: (
        <>
          <span className="note-pin">✳</span>
          <p>{deskCopy.quote}</p>
          <span className="note-signature">a note to self.</span>
        </>
      ),
    },
    {
      id: "id-card",
      image: "/desk/id-portrait.webp",
      label: "Cath’s ID card",
      className: "object-id",
      angle: 6,
      description:
        "Catherine Notado · BS Information Technology · Rizal Technological University · Quezon City, Philippines.",
      content: (
        <>
          <img
            src="/desk/id-portrait.webp"
            alt="Cath’s studio portrait with a red backdrop"
            width="90"
            height="120"
            draggable={false}
          />
          <div>
            <span className="id-label">HELLO, MY NAME IS</span>
            <strong>
              Catherine
              <br />
              Notado
            </strong>
            <span>
              BS Information Technology
              <br />
              Rizal Technological University
            </span>
            <i>Cath</i>
          </div>
          <span className="id-star">✳</span>
        </>
      ),
    },
  ];
  function inspect(item: Item) {
    setInspected(item);
    dialog.current?.showModal();
  }
  return (
    <section id="about" className="desk-hero" aria-labelledby="intro-heading">
      <div className="desk-canvas" ref={bounds}>
        <div className="hero-statement">
          <p className="eyebrow">CURIOUS BY NATURE. HANDS-ON BY CHOICE.</p>
          <h1 id="intro-heading">
            Hi, I’m{" "}
            <span className="marked-name">
              Cath
              <svg viewBox="0 0 190 36" aria-hidden="true">
                <path d="M4 20C53 2 123 2 184 13M14 28C69 15 126 16 175 22" />
              </svg>
            </span>
            .<br />I connect the dots between{" "}
            <span className="underlined">business, data, and code</span>—turning <em>“what if?”</em>{" "}
            into what works.
          </h1>
          <p className="hero-disciplines">{deskCopy.disciplines}</p>
          <p className="hero-bio">{deskCopy.bio}</p>
        </div>
        {items.map((item) => (
          <Draggable
            key={item.id}
            item={item}
            bounds={bounds}
            onInspect={inspect}
            nextLayer={() => ++layer.current}
          />
        ))}
        <p id="drag-instructions" className="desk-hint">
          <span aria-hidden="true">↖</span> A little desk. A lot of possibilities.
          <br />
          <span>Drag things around, or use the arrow keys.</span>
        </p>
        <a href="#work" className="hero-scroll" title="Go to Work">
          SCROLL TO EXPLORE <span>↓</span>
        </a>
      </div>
      <dialog
        ref={dialog}
        className={"object-dialog" + (inspected?.image ? " has-image" : "")}
        aria-labelledby="object-detail-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <button
          className="dialog-close"
          onClick={() => dialog.current?.close()}
          aria-label="Close object details"
        >
          ×
        </button>
        <p className="eyebrow">ON MY DESK</p>
        {inspected?.image && (
          <figure className="object-preview">
            <img src={inspected.image} alt={inspected.label} />
          </figure>
        )}
        <h2 id="object-detail-title">{inspected?.label}</h2>
        <p>{inspected?.description}</p>
        <button className="text-button" onClick={() => dialog.current?.close()}>
          Back to the desk ↗
        </button>
      </dialog>
    </section>
  );
}
