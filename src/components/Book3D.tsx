"use client";

import { useRef } from "react";

type Props = { cover: string; title: string; author: string };

/**
 * The book as an object: the real cover on the front, an olive-and-gold spine drawn from the
 * cover's own colours, and page edges. It tilts to follow the cursor and turns to show the spine.
 */
export function Book3D({ cover, title, author }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(e: React.PointerEvent) {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${40 - x * 40}deg`);
    el.style.setProperty("--rx", `${-y * 12}deg`);
  }
  function onLeave() {
    const el = ref.current;
    if (!el) return;
    el.style.removeProperty("--ry");
    el.style.removeProperty("--rx");
  }

  return (
    <div className="book3d-stage" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="book3d" ref={ref} role="img" aria-label={`${title} by ${author}`}>
        <div className="book3d-face book3d-front">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover} alt="" draggable={false} />
          <span className="book3d-sheen" />
        </div>
        <div className="book3d-face book3d-spine">
          <span className="book3d-spine-author">{author}</span>
          <span className="book3d-spine-title">{title}</span>
        </div>
        <div className="book3d-face book3d-pages" />
        <div className="book3d-face book3d-top" />
        <div className="book3d-face book3d-back" />
      </div>
      <div className="book3d-shadow" aria-hidden="true" />
    </div>
  );
}
