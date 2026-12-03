"use client";

import { useEffect, useRef, useState } from "react";

type Point = { day: string; views: number; visitors: number };

const fmt = (n: number) => n.toLocaleString("en-AU");
const dayLabel = (d: string, long = false) =>
  new Date(`${d}T00:00:00`).toLocaleDateString("en-AU", long ? { weekday: "long", day: "numeric", month: "long" } : { day: "numeric", month: "short" });

function niceMax(v: number) {
  if (v <= 5) return 5;
  const mag = 10 ** Math.floor(Math.log10(v));
  const n = v / mag;
  return (n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag;
}

/** Visitors (gold area) and page views (blue line) on one shared count axis, with a hover crosshair. */
export function TrafficChart({ series }: { series: Point[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(800);
  const [hover, setHover] = useState<number | null>(null);
  const h = 280;
  const pad = { l: 44, r: 92, t: 16, b: 30 };

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const narrow = w < 520;
  if (narrow) pad.r = 16;
  const max = niceMax(Math.max(1, ...series.map((p) => Math.max(p.views, p.visitors))));
  const iw = w - pad.l - pad.r;
  const ih = h - pad.t - pad.b;
  const x = (i: number) => pad.l + (series.length > 1 ? (i / (series.length - 1)) * iw : iw / 2);
  const y = (v: number) => pad.t + ih - (v / max) * ih;
  const line = (k: "views" | "visitors") => series.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p[k]).toFixed(1)}`).join(" ");
  const area = `${line("visitors")} L${x(series.length - 1)} ${y(0)} L${x(0)} ${y(0)} Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(max * f));
  const labelEvery = Math.ceil(series.length / (narrow ? 4 : 7));
  const last = series.length - 1;
  const hp = hover !== null ? series[hover] : null;

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const r = (e.currentTarget as SVGRectElement).getBoundingClientRect();
    const px = e.clientX - r.left;
    const i = Math.round((px / r.width) * (series.length - 1));
    setHover(Math.max(0, Math.min(series.length - 1, i)));
  };

  return (
    <div className="traffic" ref={box}>
      <ul className="legend">
        <li>
          <span className="swatch" style={{ background: "var(--c1)" }} /> Visitors
        </li>
        <li>
          <span className="swatch line" style={{ background: "var(--c2)" }} /> Page views
        </li>
      </ul>
      <svg width={w} height={h} role="img" aria-label={`Visitors and page views per day over ${series.length} days`}>
        <defs>
          <linearGradient id="visGrad" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--c1)" stopOpacity="0.45" />
            <stop offset="1" stopColor="var(--c1)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} className="grid" />
            <text x={pad.l - 8} y={y(t) + 4} className="axis" textAnchor="end">
              {fmt(t)}
            </text>
          </g>
        ))}
        {series.map((p, i) =>
          i % labelEvery === 0 || i === last ? (
            <text key={p.day} x={x(i)} y={h - 8} className="axis" textAnchor={i === 0 ? "start" : i === last ? "end" : "middle"}>
              {dayLabel(p.day)}
            </text>
          ) : null,
        )}
        <path d={area} fill="url(#visGrad)" />
        <path d={line("visitors")} className="ln ln-1" />
        <path d={line("views")} className="ln ln-2" />
        {!narrow && series.length > 0 && (
          <>
            <text x={x(last) + 10} y={y(series[last].views) + 4} className="end-label">
              {fmt(series[last].views)} views
            </text>
            <text x={x(last) + 10} y={y(series[last].visitors) + 4} className="end-label">
              {fmt(series[last].visitors)} visitors
            </text>
          </>
        )}
        {hp && hover !== null && (
          <g pointerEvents="none">
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + ih} className="crosshair" />
            <circle cx={x(hover)} cy={y(hp.visitors)} r={5} className="dot dot-1" />
            <circle cx={x(hover)} cy={y(hp.views)} r={5} className="dot dot-2" />
          </g>
        )}
        <rect
          x={pad.l}
          y={pad.t}
          width={Math.max(0, iw)}
          height={ih}
          fill="transparent"
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
        />
      </svg>
      {hp && hover !== null && (
        <div className="tip" style={{ left: Math.min(Math.max(x(hover), 90), w - 90), top: 8 }}>
          <strong>{dayLabel(hp.day, true)}</strong>
          <span>
            <i style={{ background: "var(--c1)" }} /> {fmt(hp.visitors)} visitors
          </span>
          <span>
            <i style={{ background: "var(--c2)" }} /> {fmt(hp.views)} page views
          </span>
        </div>
      )}
    </div>
  );
}
