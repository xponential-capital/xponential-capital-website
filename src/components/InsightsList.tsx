"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type Item = {
  slug: string;
  title: string;
  dateLabel: string;
  type: string;
  typeLabel: string;
  sectors: string[];
  sectorNames: string[];
  summary: string;
  readingMinutes: number;
  draft: boolean;
};

type Option = { value: string; label: string };

export function InsightsList({ posts, types, sectors }: { posts: Item[]; types: Option[]; sectors: Option[] }) {
  const [type, setType] = useState("all");
  const [sector, setSector] = useState("all");

  const shown = useMemo(
    () =>
      posts.filter(
        (p) => (type === "all" || p.type === type) && (sector === "all" || p.sectors.includes(sector)),
      ),
    [posts, type, sector],
  );

  return (
    <>
      <div className="filters">
        <div className="chips" role="group" aria-label="Filter by type">
          {[{ value: "all", label: "All" }, ...types].map((t) => (
            <button
              key={t.value}
              type="button"
              className="chip"
              aria-pressed={type === t.value}
              onClick={() => setType(t.value)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <label className="select">
          <span className="visually-hidden">Filter by sector</span>
          <select value={sector} onChange={(e) => setSector(e.target.value)}>
            <option value="all">All sectors</option>
            {sectors.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {shown.length > 0 ? (
        <ul className="post-list">
          {shown.map((p) => (
            <li key={p.slug}>
              <Link href={`/insights/${p.slug}`} className="post-row">
                <span className="post-meta">
                  {p.typeLabel} · {p.dateLabel} · {p.readingMinutes} min read
                  {p.draft && <span className="draft-tag">Draft</span>}
                </span>
                <span className="post-title">{p.title}</span>
                <span className="post-summary">{p.summary}</span>
                {p.sectorNames.length > 0 && (
                  <span className="tags">
                    {p.sectorNames.map((n) => (
                      <span key={n} className="tag">
                        {n}
                      </span>
                    ))}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty">
          <p>
            {posts.length === 0
              ? "Our first market views and sector notes are on the way."
              : "No posts match these filters yet."}
          </p>
          {posts.length > 0 && (
            <button
              type="button"
              className="button"
              onClick={() => {
                setType("all");
                setSector("all");
              }}
            >
              Show all posts
            </button>
          )}
        </div>
      )}
    </>
  );
}
