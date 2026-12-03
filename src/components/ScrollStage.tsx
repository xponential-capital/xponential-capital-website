"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, type ReactNode } from "react";
import { setupAutoplay, type AutoplayOptions } from "@/lib/autoplay";

// A tall scroll track with a pinned 3D scene and chapters of text that fade in
// and out as the visitor scrolls. Used by Areas & Insights, Team and Contact.

const scenes = {
  areas: dynamic(() => import("./scenes/AreasScene").then((m) => m.AreasScene), { ssr: false }),
  team: dynamic(() => import("./scenes/TeamScene").then((m) => m.TeamScene), { ssr: false }),
  contact: dynamic(() => import("./scenes/ContactScene").then((m) => m.ContactScene), { ssr: false }),
};

export type SceneName = keyof typeof scenes;

export type Chapter = {
  /** Start and end, as shares of the track (0 to 1). An end above 1 keeps it on screen. */
  at: [number, number];
  node: ReactNode;
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export function ScrollStage({
  scene,
  sceneProps,
  intro,
  chapters,
  height,
  note,
  className = "",
  autoplay,
}: {
  scene: SceneName;
  sceneProps: Record<string, unknown>;
  intro: ReactNode;
  chapters: Chapter[];
  height: number;
  note?: string;
  className?: string;
  /** Play the stage by itself on a first visit, with a Skip button. */
  autoplay?: AutoplayOptions;
}) {
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const introEl = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const Scene = scenes[scene] as React.ComponentType<{ progress: React.MutableRefObject<number> } & Record<string, unknown>>;

  useEffect(() => {
    const onScroll = () => {
      const tr = track.current;
      if (!tr) return;
      const len = Math.max(1, tr.offsetHeight - window.innerHeight);
      const s = clamp01((window.scrollY - tr.offsetTop) / len);
      progress.current = s;
      if (introEl.current) {
        const o = 1 - smooth(0.02, 0.07, s);
        introEl.current.style.opacity = String(o);
        introEl.current.style.visibility = o < 0.01 ? "hidden" : "visible";
      }
      chapters.forEach((c, i) => {
        const node = items.current[i];
        if (!node) return;
        const [a, b] = c.at;
        const o = Math.min(smooth(a, a + 0.03, s), 1 - smooth(b - 0.03, b, s));
        node.style.opacity = String(o);
        node.style.transform = `translateY(${(1 - o) * (s < a + 0.03 ? 22 : -22)}px)`;
        node.style.visibility = o < 0.01 ? "hidden" : "visible";
        node.style.pointerEvents = o > 0.6 ? "auto" : "none";
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [chapters]);

  useEffect(() => {
    if (!autoplay || !track.current) return;
    return setupAutoplay(track.current, autoplay);
  }, [autoplay]);

  return (
    <div
      className={`stage-track ${className}`}
      ref={track}
      style={{ height: `${height}vh` }}
      data-scene={scene}
      data-props={JSON.stringify(sceneProps)}
      data-autoplay={autoplay ? JSON.stringify(autoplay) : undefined}
    >
      <div className="stage-sticky">
        <Scene progress={progress} {...sceneProps} />
        <div className="stage-shade" aria-hidden="true" />
        <div className="stage-intro" ref={introEl}>
          <div className="wrap">{intro}</div>
        </div>
        <ol className="stage-chapters">
          {chapters.map((c, i) => (
            <li
              key={i}
              data-at={c.at.join(",")}
              ref={(n) => {
                items.current[i] = n;
              }}
              style={{ opacity: 0, visibility: "hidden" }}
            >
              <div className="wrap">{c.node}</div>
            </li>
          ))}
        </ol>
        {note && <p className="story-note">{note}</p>}
      </div>
    </div>
  );
}
