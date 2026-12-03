"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef } from "react";
import { setupAutoplay } from "@/lib/autoplay";
import type { Milestone } from "@/lib/site";

const StoryScene = dynamic(() => import("./StoryScene").then((m) => m.StoryScene), { ssr: false });

import { STORY_START, storyStops, todayT, yearAtT } from "@/lib/stage";
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Share of the track before the line starts, and after it finishes.
const LEAD = 0.07;
const TAIL = 0.08;

/**
 * The opening of the Mission page: the company's story told as a line that
 * compounds. Scrolling draws the line; each milestone is a chapter.
 */
export function StoryJourney({ heading, intro, milestones }: { heading: string; intro: string; milestones: Milestone[] }) {
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const introEl = useRef<HTMLDivElement>(null);
  const chapters = useRef<(HTMLLIElement | null)[]>([]);
  const labels = useMemo(() => milestones.map((m) => m.label), [milestones]);
  const stops = useMemo(() => storyStops(milestones), [milestones]);
  const yearEl = useRef<HTMLSpanElement>(null);
  const daysEl = useRef<HTMLSpanElement>(null);
  const counterEl = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const n = milestones.length;
    const onScroll = () => {
      const tr = track.current;
      if (!tr) return;
      const len = Math.max(1, tr.offsetHeight - window.innerHeight);
      const s = clamp01((window.scrollY - tr.offsetTop) / len);
      const t = clamp01((s - LEAD) / (1 - LEAD - TAIL));
      progress.current = t;

      // Counter: the year on the line, and days since the first investment
      if (counterEl.current && yearEl.current && daysEl.current) {
        const now = todayT();
        const tomorrowFrom = n > 1 ? stops[n - 1] - 0.025 : 2;
        counterEl.current.style.opacity = t > 0.005 ? "1" : "0";
        const sinceStart = Math.round((Date.now() - Date.UTC(2019, 1, 1)) / 864e5);
        if (t < tomorrowFrom) {
          const y = yearAtT(Math.max(0.02, Math.min(t, now)));
          yearEl.current.textContent = String(Math.floor(y));
          const days = t >= now ? sinceStart : Math.max(0, Math.round((y - STORY_START) * 365.25));
          daysEl.current.textContent = `${days.toLocaleString("en-AU")} days since February 2019`;
        } else {
          yearEl.current.textContent = "Tomorrow";
          daysEl.current.textContent = `${sinceStart.toLocaleString("en-AU")} days, and counting`;
        }
      }
      if (introEl.current) {
        const o = 1 - smooth(LEAD * 0.6, LEAD + 0.02, s);
        introEl.current.style.opacity = String(o);
        introEl.current.style.visibility = o < 0.01 ? "hidden" : "visible";
      }
      milestones.forEach((_, i) => {
        const node = chapters.current[i];
        if (!node) return;
        const a = stops[i] - 0.005;
        const b = i === n - 1 ? 9 : stops[i + 1] - 0.025;
        const o = Math.min(smooth(a, a + 0.035, t), 1 - smooth(b - 0.035, b, t));
        node.style.opacity = String(o);
        node.style.transform = `translateY(${(1 - o) * (t < a + 0.035 ? 22 : -22)}px)`;
        node.style.visibility = o < 0.01 ? "hidden" : "visible";
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [milestones, stops]);

  useEffect(() => {
    if (!track.current) return;
    return setupAutoplay(track.current, { key: "xpc-mission-intro", seconds: 20, skipTo: "#mission" });
  }, []);

  return (
    <div className="story-track" ref={track} id="story" style={{ height: `${220 + milestones.length * 95}vh` }}>
      <div className="story-sticky">
        <StoryScene progress={progress} labels={labels} stops={stops} />
        <div className="story-shade" aria-hidden="true" />

        <div className="story-intro" ref={introEl}>
          <div className="wrap">
            <h1>{heading}</h1>
            <p className="lead">{intro}</p>
            <nav className="jump" aria-label="On this page">
              <a href="#mission">Mission</a>
              <a href="#philosophy">Philosophy</a>
              <a href="#book">The Book</a>
            </nav>
            <p className="scroll-hint">Scroll to watch it compound</p>
          </div>
        </div>

        <ol className="story-chapters">
          {milestones.map((m, i) => (
            <li
              key={m.label + i}
              ref={(n) => {
                chapters.current[i] = n;
              }}
              style={{ opacity: 0, visibility: "hidden" }}
            >
              <div className="wrap">
                <p className="story-label">{m.label}</p>
                <h2>{m.title}</h2>
                <p>{m.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="story-counter" ref={counterEl} aria-hidden="true">
          <span className="story-counter-year" ref={yearEl}>
            2019
          </span>
          <span className="story-counter-days" ref={daysEl}>
            0 days since February 2019
          </span>
        </div>
        <p className="story-note">Illustrative curve, not a record of performance.</p>
      </div>
    </div>
  );
}
