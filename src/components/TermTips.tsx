"use client";

import { useEffect } from "react";

/**
 * Keeps glossary definitions on screen: when a highlighted term is hovered,
 * focused or tapped, its definition is nudged sideways (or flipped below) if
 * it would run off the edge of the window.
 */
export function TermTips() {
  useEffect(() => {
    const place = (term: HTMLElement) => {
      const tip = term.querySelector<HTMLElement>(".term-tip");
      if (!tip) return;
      tip.style.setProperty("--shift", "0px");
      term.classList.remove("below");
      const r = tip.getBoundingClientRect();
      const pad = 12;
      let shift = 0;
      if (r.left < pad) shift = pad - r.left;
      else if (r.right > window.innerWidth - pad) shift = window.innerWidth - pad - r.right;
      tip.style.setProperty("--shift", `${shift}px`);
      if (r.top < 90) term.classList.add("below");
    };
    const onOver = (e: Event) => {
      const term = (e.target as HTMLElement).closest?.(".term") as HTMLElement | null;
      if (term) place(term);
    };
    document.addEventListener("mouseover", onOver);
    document.addEventListener("focusin", onOver);
    return () => {
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("focusin", onOver);
    };
  }, []);
  return null;
}
