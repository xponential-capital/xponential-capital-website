"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type ReportItem = {
  slug: string;
  title: string;
  dateLabel: string;
  cadence: string;
  cadenceLabel: string;
  period: string;
  summary: string;
  pdf?: string;
  draft: boolean;
};

const FILTERS = [
  { value: "all", label: "All Reports" },
  { value: "quarterly", label: "Quarterly" },
  { value: "half-yearly", label: "Half-Yearly" },
  { value: "annual", label: "Annual" },
  { value: "special", label: "Special" },
];

/** A thin rising curve, drawn differently for each cadence, as a cover motif. */
function CoverCurve({ cadence }: { cadence: string }) {
  const k = cadence === "annual" ? 4.2 : cadence === "half-yearly" ? 3.4 : cadence === "special" ? 5 : 2.6;
  const pts = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const y = (Math.exp(k * t) - 1) / (Math.exp(k) - 1);
    return `${(t * 200).toFixed(1)},${(150 - y * 130).toFixed(1)}`;
  }).join(" ");
  return (
    <svg className="cover-curve" viewBox="0 0 200 160" preserveAspectRatio="none" aria-hidden="true">
      {[30, 70, 110, 150].map((y) => (
        <line key={y} x1="0" x2="200" y1={y} y2={y} />
      ))}
      <polyline points={pts} />
      <circle cx="200" cy="20" r="3" />
    </svg>
  );
}

export function ReportShelf({ reports }: { reports: ReportItem[] }) {
  const [filter, setFilter] = useState("all");
  const present = new Set(reports.map((r) => r.cadence));
  const options = FILTERS.filter((f) => f.value === "all" || present.has(f.value));
  const shown = useMemo(() => reports.filter((r) => filter === "all" || r.cadence === filter), [reports, filter]);

  if (reports.length === 0) {
    return (
      <div className="empty">
        <p>Our first quarterly and annual reports will be published here.</p>
      </div>
    );
  }

  return (
    <>
      {options.length > 2 && (
        <div className="chips report-filters" role="group" aria-label="Filter reports">
          {options.map((f) => (
            <button key={f.value} type="button" className="chip" aria-pressed={filter === f.value} onClick={() => setFilter(f.value)}>
              {f.label}
            </button>
          ))}
        </div>
      )}
      <ul className="report-shelf">
        {shown.map((r) => (
          <li key={r.slug}>
            <article className="report-card">
              <Link href={`/insights/${r.slug}`} className="report-cover" aria-label={`${r.title}, ${r.period}`}>
                <span className="report-kind">{r.cadenceLabel}</span>
                <span className="report-period">{r.period || r.dateLabel}</span>
                <CoverCurve cadence={r.cadence} />
                <span className="report-brand">Xponential Capital</span>
                {r.draft && <span className="draft-tag report-draft">Draft</span>}
              </Link>
              <div className="report-body">
                <h3>
                  <Link href={`/insights/${r.slug}`}>{r.title}</Link>
                </h3>
                <p className="report-date">Published {r.dateLabel}</p>
                {r.summary && <p className="report-summary">{r.summary}</p>}
                <div className="report-actions">
                  <Link href={`/insights/${r.slug}`} className="report-link">
                    Read Report
                  </Link>
                  {r.pdf && (
                    <a href={r.pdf} className="report-link" target="_blank" rel="noopener noreferrer" download>
                      Download PDF
                    </a>
                  )}
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </>
  );
}
