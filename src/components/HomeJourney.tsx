"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AreaGallery } from "./AreaGallery";
import { setupAutoplay } from "@/lib/autoplay";
import { LogoReveal } from "./LogoReveal";
import { Reveal } from "./Reveal";

const PowersScene = dynamic(() => import("./PowersScene").then((m) => m.PowersScene), { ssr: false });

// The opening chapters, shown in turn as the camera pulls back through each power of ten.
// [start, end] are shares of the opening track; the last stays on screen as the track ends.
const CHAPTERS: { at: [number, number]; power?: string; title: string; body?: string }[] = [
  { at: [0.08, 0.17], power: "10⁰", title: "One Idea.", body: "Every company we back begins as a single conviction." },
  { at: [0.19, 0.3], power: "10¹", title: "Ten Conversations." },
  { at: [0.33, 0.45], power: "10²", title: "A Hundred Possibilities." },
  { at: [0.49, 0.6], power: "10³", title: "A Thousand Connections." },
  { at: [0.63, 0.74], power: "10⁴", title: "Ten Thousand Points of Progress." },
  { at: [0.77, 0.87], title: "Together, They Form a Curve." },
  // The last chapter is the animated logo (see LogoReveal)
  { at: [0.9, 9], title: "logo" },
];

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export type HomePost = {
  slug: string;
  title: string;
  date: string;
  typeLabel: string;
  summary: string;
  readingMinutes: number;
  draft: boolean;
};

type Props = {
  tagline: string;
  subtagline: string;
  missionLead: string;
  note: { text: string; name: string; role: string };
  principles: { title: string; body: string }[];
  areas: { slug: string; name: string; image: string }[];
  posts: HomePost[];
};

function Arrow() {
  return (
    <span className="circle-arrow" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </span>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-cta">
      <span>{children}</span>
      <Arrow />
    </Link>
  );
}

export function HomeJourney(p: Props) {
  const progress = useRef(0);
  const track = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const chapters = useRef<(HTMLDivElement | null)[]>([]);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    document.documentElement.classList.add("is-home");
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const tr = track.current;
      const trackTop = tr ? tr.offsetTop : 0;
      const trackLen = tr ? Math.max(1, tr.offsetHeight - window.innerHeight) : 1;
      const y = window.scrollY;
      const q = clamp01((y - trackTop) / trackLen);
      const afterLen = Math.max(1, max - (trackTop + trackLen));
      const r = clamp01((y - trackTop - trackLen) / afterLen);
      progress.current = q < 1 ? q * 0.5 : 0.5 + r * 0.5;
      setPct(max > 0 ? y / max : 0);

      if (intro.current) {
        const o = 1 - smooth(0.02, 0.07, q);
        intro.current.style.opacity = String(o);
        intro.current.style.visibility = o < 0.01 ? "hidden" : "visible";
      }
      CHAPTERS.forEach((c, i) => {
        const node = chapters.current[i];
        if (!node) return;
        const o = Math.min(smooth(c.at[0], c.at[0] + 0.03, q), 1 - smooth(c.at[1] - 0.03, c.at[1], q));
        node.style.opacity = String(o);
        node.style.transform = `translateY(${(1 - o) * (q < c.at[0] + 0.03 ? 24 : -24)}px)`;
        node.style.visibility = o < 0.01 ? "hidden" : "visible";
        // Start the logo animation once it is in view; reset it when it leaves, so it plays again
        if (o > 0.6) node.classList.add("is-on");
        else if (o < 0.02) node.classList.remove("is-on");
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      document.documentElement.classList.remove("is-home");
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // First visit: play the opening by itself, stopping on the logo
  useEffect(() => {
    if (!track.current) return;
    return setupAutoplay(track.current, { key: "xpc-home-intro", seconds: 18, skipTo: "end" });
  }, []);

  return (
    <div className="journey">
      <PowersScene progress={progress} />
      <div className="journey-shade" aria-hidden="true" />
      <Reveal />

      <div className="scroll-meter" aria-hidden="true">
        <span style={{ transform: `scaleY(${pct})` }} />
      </div>

      {/* Opening: one point of light, then powers of ten, then the curve */}
      <div className="powers-track" ref={track}>
        <div className="powers-sticky">
          <section className="j-intro" ref={intro} aria-label="Xponential Capital">
            <h1 className="sr-only">Xponential Capital. {p.tagline}</h1>
            <p className="scroll-hint">Scroll to explore</p>
          </section>
          {CHAPTERS.map((c, i) => (
            <div
              key={c.title}
              className={`powers-chapter ${c.power ? "" : "is-statement"} ${c.title === "logo" ? "is-logo" : ""}`}
              ref={(n) => {
                chapters.current[i] = n;
              }}
              style={{ opacity: 0, visibility: "hidden" }}
            >
              <div className="wrap">
                {c.power && (
                  <p className="powers-power" aria-label={`Ten to the power of ${i}`}>
                    {c.power}
                  </p>
                )}
                {c.title === "logo" ? (
                  <LogoReveal tagline={p.tagline} />
                ) : c.power ? (
                  <h2 className="j-statement">{c.title}</h2>
                ) : (
                  <p className="j-statement">{c.title}</p>
                )}
                {c.body && <p className="powers-body">{c.body}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>

      <section className="j-block j-short">
        <div className="wrap j-right">
          <div className="j-copy" data-reveal>
            <p>{p.missionLead}</p>
            <TextLink href="/mission">Our Mission</TextLink>
          </div>
        </div>
      </section>

      <section className="j-block">
        <div className="wrap">
          <p className="j-statement" data-reveal>
            {p.subtagline.replace(/\.$/, "")}.
          </p>
        </div>
      </section>

      {/* Founder's note */}
      <section className="j-block j-short" aria-labelledby="note-title">
        <div className="wrap">
          <figure className="j-note" data-reveal>
            <h2 id="note-title" className="j-eyebrow">
              A Note From the Founder
            </h2>
            <blockquote>
              <p>{p.note.text}</p>
            </blockquote>
            <figcaption>
              <span>{p.note.name}</span>
              <span>{p.note.role}</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Areas of Interest: edge-to-edge gallery */}
      <section className="j-areas" aria-labelledby="areas-title">
        <div className="wrap j-head" data-reveal>
          <h2 id="areas-title" className="j-title">
            Areas of Interest
          </h2>
          <TextLink href="/areas">All Areas</TextLink>
        </div>
        <AreaGallery areas={p.areas} bleed />
      </section>

      {/* How we invest */}
      <section className="j-block j-short" aria-labelledby="invest-title">
        <div className="wrap">
          <h2 id="invest-title" className="j-title" data-reveal>
            How We Invest
          </h2>
          <ol className="j-principles">
            {p.principles.map((pr, i) => (
              <li key={pr.title} data-reveal style={{ transitionDelay: `${i * 0.12}s` }}>
                <span className="diamond" aria-hidden="true">
                  <span>{i + 1}</span>
                </span>
                <h3>{pr.title}</h3>
                <p>{pr.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Latest thinking */}
      <section className="j-block j-short" aria-labelledby="thinking-title">
        <div className="wrap">
          <div className="j-head" data-reveal>
            <h2 id="thinking-title" className="j-title">
              Latest Thinking
            </h2>
            <TextLink href="/articles">All Articles</TextLink>
          </div>
          {p.posts.length > 0 ? (
            <ul className="post-cards">
              {p.posts.map((post) => (
                <li key={post.slug} data-reveal>
                  <Link href={`/insights/${post.slug}`} className="post-card">
                    <span className="post-meta">
                      {post.typeLabel} · {post.readingMinutes} min read
                      {post.draft && <span className="draft-tag">Draft</span>}
                    </span>
                    <span className="post-title">{post.title}</span>
                    <span className="post-summary">{post.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty" data-reveal>
              <p>Our first market views and sector notes are on the way.</p>
              <TextLink href="/mission#philosophy">Read Our Philosophy</TextLink>
            </div>
          )}
        </div>
      </section>

      {/* Summit */}
      <section className="j-block j-summit" aria-labelledby="contact-title">
        <div className="wrap">
          <h2 id="contact-title" className="j-statement" data-reveal>
            Building something at the frontier?
          </h2>
          <div className="j-actions" data-reveal>
            <Link href="/contact" className="button button-glow">
              Get in Touch
            </Link>
            <TextLink href="/mission#book">Read the Founder&apos;s Book</TextLink>
          </div>
        </div>
      </section>
    </div>
  );
}
