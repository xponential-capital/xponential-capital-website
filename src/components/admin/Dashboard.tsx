"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Summary } from "@/lib/analytics/summary";
import { Icon, type IconName } from "./Icon";
import { TrafficChart } from "./TrafficChart";
import { WorldMap } from "./WorldMap";

type PageRow = { path: string; views: number; label: string; thumb: string };
type CountryRow = { code: string; views: number; name: string; numeric: string; flag: string };
type AreaRow = { slug: string; name: string; image: string; views: number };

const fmt = (n: number) => n.toLocaleString("en-AU");

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-AU", { hour: "numeric", hourCycle: "h23", timeZone: "Australia/Sydney" }).format(new Date()));
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function Change({ now, before }: { now: number; before: number }) {
  if (!before) return <span className="chg chg-flat">New</span>;
  const pct = Math.round(((now - before) / before) * 100);
  const up = pct >= 0;
  return (
    <span className={`chg ${up ? "chg-up" : "chg-down"}`} title={`Previous period: ${fmt(before)}`}>
      <Icon name={up ? "up" : "down"} size={13} />
      {Math.abs(pct)}%
    </span>
  );
}

function Favicon({ host }: { host: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span className="favicon favicon-letter" aria-hidden="true">{host[0]?.toUpperCase()}</span>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="favicon" src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`} alt="" loading="lazy" onError={() => setFailed(true)} />
  );
}

function Spark({ values }: { values: number[] }) {
  const max = Math.max(1, ...values);
  const w = 120;
  const h = 36;
  const step = values.length > 1 ? w / (values.length - 1) : w;
  const pts = values.map((v, i) => `${(i * step).toFixed(1)},${(h - 3 - (v / max) * (h - 6)).toFixed(1)}`);
  return (
    <svg className="spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <polygon points={`0,${h} ${pts.join(" ")} ${w},${h}`} className="spark-fill" />
      <polyline points={pts.join(" ")} className="spark-line" />
    </svg>
  );
}

function Kpi(props: { icon: IconName; label: string; value: string; now: number; before: number; spark?: number[]; pic?: React.ReactNode }) {
  return (
    <div className="kpi">
      <div className="kpi-top">
        <span className="kpi-icon">
          <Icon name={props.icon} size={22} />
        </span>
        <Change now={props.now} before={props.before} />
      </div>
      <p className="kpi-value">{props.value}</p>
      <p className="kpi-label">{props.label}</p>
      {props.spark ? <Spark values={props.spark} /> : props.pic}
    </div>
  );
}

const DEVICE_META: { key: "desktop" | "mobile" | "tablet"; label: string; icon: IconName; color: string }[] = [
  { key: "desktop", label: "Desktop", icon: "desktop", color: "var(--c1)" },
  { key: "mobile", label: "Phone", icon: "mobile", color: "var(--c2)" },
  { key: "tablet", label: "Tablet", icon: "tablet", color: "var(--c3)" },
];

export function Dashboard({
  summary: s,
  pages,
  countries,
  areaViews,
}: {
  summary: Summary;
  pages: PageRow[];
  countries: CountryRow[];
  areaViews: AreaRow[];
}) {
  const [showTable, setShowTable] = useState(false);
  const deviceTotal = s.devices.desktop + s.devices.mobile + s.devices.tablet || 1;
  const pageMax = Math.max(1, ...pages.map((p) => p.views));
  const refMax = Math.max(1, ...s.referrers.map((r) => r.views));
  const countryMax = Math.max(1, ...countries.map((c) => c.views));
  const areaMax = Math.max(1, ...areaViews.map((a) => a.views));
  const refTotal = s.referrers.reduce((t, r) => t + r.views, 0);
  const topCountry = countries[0];

  const directShare = useMemo(() => {
    const visitsWithRef = refTotal;
    const visitorDays = s.series.reduce((t, d) => t + d.visitors, 0);
    return visitorDays ? Math.max(0, Math.round(((visitorDays - visitsWithRef) / visitorDays) * 100)) : 0;
  }, [refTotal, s.series]);

  return (
    <div className="dash">
      <header className="adm-head">
        <div>
          <h1>{greeting()}, Temiremi</h1>
          <p className="adm-muted">Here's who visited Xponential Capital in the last {s.rangeDays} days.</p>
        </div>
        <nav className="seg" aria-label="Date range">
          {[7, 30, 90].map((d) => (
            <Link key={d} href={`/admin?range=${d}`} aria-current={s.rangeDays === d ? "true" : undefined}>
              {d} days
            </Link>
          ))}
        </nav>
      </header>

      {s.sample && (
        <div className="banner">
          <Icon name="chart" size={22} />
          <div>
            <strong>You're looking at sample data.</strong>{" "}
            {s.backend === "none"
              ? "Real visitor numbers appear here once analytics storage is connected (see the README: Upstash Redis on Vercel, free)."
              : "Real visitor numbers replace it as soon as your first visits come in."}
          </div>
        </div>
      )}

      <section className="kpis" aria-label="Key numbers">
        <Kpi icon="users" label="Visitors" value={fmt(s.totals.visitors)} now={s.totals.visitors} before={s.previous.visitors} spark={s.series.map((d) => d.visitors)} />
        <Kpi icon="eye" label="Page Views" value={fmt(s.totals.views)} now={s.totals.views} before={s.previous.views} spark={s.series.map((d) => d.views)} />
        <Kpi
          icon="layers"
          label="Pages per Visit"
          value={s.totals.pagesPerVisit.toFixed(1)}
          now={s.totals.pagesPerVisit}
          before={s.previous.pagesPerVisit}
          pic={
            <div className="stack-pic" aria-hidden="true">
              {Array.from({ length: Math.min(6, Math.max(1, Math.round(s.totals.pagesPerVisit))) }).map((_, i) => (
                <span key={i} style={{ transform: `translate(${i * 10}px, ${-i * 4}px)` }} />
              ))}
            </div>
          }
        />
        <Kpi
          icon="globe"
          label="Countries"
          value={fmt(s.totals.countries)}
          now={s.totals.countries}
          before={s.previous.countries}
          pic={
            <p className="kpi-flags" aria-hidden="true">
              {countries.slice(0, 6).map((c) => c.flag).join(" ")}
            </p>
          }
        />
      </section>

      <section className="card span-2" aria-labelledby="traffic-title">
        <div className="card-head">
          <h2 id="traffic-title">Visitors Over Time</h2>
          <button type="button" className="adm-link" onClick={() => setShowTable((v) => !v)}>
            {showTable ? "Show chart" : "Show as table"}
          </button>
        </div>
        {showTable ? (
          <div className="table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Day</th>
                  <th className="num">Visitors</th>
                  <th className="num">Page views</th>
                </tr>
              </thead>
              <tbody>
                {[...s.series].reverse().map((d) => (
                  <tr key={d.day}>
                    <td>{new Date(`${d.day}T00:00:00`).toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" })}</td>
                    <td className="num">{fmt(d.visitors)}</td>
                    <td className="num">{fmt(d.views)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <TrafficChart series={s.series} />
        )}
      </section>

      <section className="card span-2 map-card" aria-labelledby="map-title">
        <div className="card-head">
          <h2 id="map-title">Where Visitors Are</h2>
          {topCountry && (
            <p className="adm-muted">
              Most visits from {topCountry.flag} {topCountry.name}
            </p>
          )}
        </div>
        <div className="map-layout">
          <WorldMap countries={countries} />
          <ol className="rank">
            {countries.slice(0, 8).map((c) => (
              <li key={c.code}>
                <span className="rank-flag" aria-hidden="true">{c.flag}</span>
                <span className="rank-name">{c.name}</span>
                <span className="rank-bar">
                  <span style={{ width: `${(c.views / countryMax) * 100}%` }} />
                </span>
                <span className="rank-num">{fmt(c.views)}</span>
              </li>
            ))}
            {countries.length === 0 && <li className="adm-muted">No country data yet.</li>}
          </ol>
        </div>
      </section>

      <section className="card" aria-labelledby="pages-title">
        <div className="card-head">
          <h2 id="pages-title">Most Viewed Pages</h2>
        </div>
        <ol className="thumbs">
          {pages.slice(0, 7).map((p) => (
            <li key={p.path}>
              <a href={p.path} target="_blank" rel="noreferrer" className="thumb-row">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.thumb} alt="" className="thumb" loading="lazy" />
                <span className="thumb-text">
                  <span className="thumb-label">{p.label}</span>
                  <span className="thumb-bar">
                    <span style={{ width: `${(p.views / pageMax) * 100}%` }} />
                  </span>
                </span>
                <span className="rank-num">{fmt(p.views)}</span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section className="card" aria-labelledby="devices-title">
        <div className="card-head">
          <h2 id="devices-title">Devices</h2>
        </div>
        <div className="devices">
          {DEVICE_META.map((d) => {
            const pct = Math.round((s.devices[d.key] / deviceTotal) * 100);
            return (
              <div key={d.key} className="device">
                <span className="device-icon" style={{ color: d.color }}>
                  <Icon name={d.icon} size={44} />
                </span>
                <span className="device-pct">{pct}%</span>
                <span className="device-label">{d.label}</span>
              </div>
            );
          })}
        </div>
        <div className="segbar" role="img" aria-label={DEVICE_META.map((d) => `${d.label} ${Math.round((s.devices[d.key] / deviceTotal) * 100)}%`).join(", ")}>
          {DEVICE_META.map((d) => (
            <span key={d.key} style={{ flexGrow: s.devices[d.key], background: d.color }} title={`${d.label}: ${fmt(s.devices[d.key])}`} />
          ))}
        </div>
        <ul className="legend">
          {DEVICE_META.map((d) => (
            <li key={d.key}>
              <span className="swatch" style={{ background: d.color }} /> {d.label}
            </li>
          ))}
        </ul>
      </section>

      <section className="card" aria-labelledby="sources-title">
        <div className="card-head">
          <h2 id="sources-title">How People Find You</h2>
          <p className="adm-muted">{directShare}% typed your address or used a bookmark</p>
        </div>
        <ol className="rank">
          {s.referrers.map((r) => (
            <li key={r.host}>
              <Favicon host={r.host} />
              <span className="rank-name">{r.host}</span>
              <span className="rank-bar">
                <span style={{ width: `${(r.views / refMax) * 100}%` }} />
              </span>
              <span className="rank-num">{fmt(r.views)}</span>
            </li>
          ))}
          {s.referrers.length === 0 && <li className="adm-muted">No other sites have sent visitors yet.</li>}
        </ol>
      </section>

      <section className="card" aria-labelledby="areas-title">
        <div className="card-head">
          <h2 id="areas-title">Interest by Area</h2>
          <Link href="/admin/pages/areas" className="adm-link">
            Edit areas
          </Link>
        </div>
        <ul className="area-tiles">
          {areaViews.map((a) => (
            <li key={a.slug} style={{ backgroundImage: `url(${a.image})` }}>
              <span className="area-tile-name">{a.name}</span>
              <span className="area-tile-num">{fmt(a.views)} views</span>
              <span className="area-tile-bar">
                <span style={{ width: `${(a.views / areaMax) * 100}%` }} />
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
