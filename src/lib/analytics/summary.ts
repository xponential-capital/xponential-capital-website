import { analyticsBackend, getRange, lastDays, type DayStats, type RangeStats } from "./store";

export type Summary = {
  rangeDays: number;
  sample: boolean;
  backend: typeof analyticsBackend;
  series: { day: string; views: number; visitors: number }[];
  totals: { views: number; visitors: number; pagesPerVisit: number; countries: number };
  previous: { views: number; visitors: number; pagesPerVisit: number; countries: number };
  pages: { path: string; views: number }[];
  referrers: { host: string; views: number }[];
  countries: { code: string; views: number }[];
  devices: { desktop: number; mobile: number; tablet: number };
};

function merge(days: DayStats[], key: "pages" | "referrers" | "countries" | "devices") {
  const out: Record<string, number> = {};
  for (const d of days) for (const [k, v] of Object.entries(d[key])) out[k] = (out[k] ?? 0) + v;
  return out;
}

const sorted = (rec: Record<string, number>) => Object.entries(rec).sort((a, b) => b[1] - a[1]);

function totals(r: RangeStats) {
  const views = r.days.reduce((s, d) => s + d.views, 0);
  const visitorDays = r.days.reduce((s, d) => s + d.visitors, 0);
  return {
    views,
    visitors: r.uniqueVisitors,
    pagesPerVisit: visitorDays ? Math.round((views / visitorDays) * 10) / 10 : 0,
    countries: Object.keys(merge(r.days, "countries")).length,
  };
}

export async function getSummary(rangeDays: number): Promise<Summary> {
  const days = lastDays(rangeDays);
  const prevDays = lastDays(rangeDays, new Date(Date.now() - rangeDays * 86400000));
  let cur: RangeStats;
  let prev: RangeStats;
  try {
    [cur, prev] = await Promise.all([getRange(days), getRange(prevDays)]);
  } catch {
    cur = { days: days.map(emptyDay), uniqueVisitors: 0 };
    prev = { days: prevDays.map(emptyDay), uniqueVisitors: 0 };
  }

  const sample = cur.days.every((d) => d.views === 0);
  if (sample) {
    cur = sampleRange(days, 1);
    prev = sampleRange(prevDays, 0.82);
  }

  const dev = merge(cur.days, "devices");
  return {
    rangeDays,
    sample,
    backend: analyticsBackend,
    series: cur.days.map((d) => ({ day: d.day, views: d.views, visitors: d.visitors })),
    totals: totals(cur),
    previous: totals(prev),
    pages: sorted(merge(cur.days, "pages")).slice(0, 60).map(([path, views]) => ({ path, views })),
    referrers: sorted(merge(cur.days, "referrers")).slice(0, 8).map(([host, views]) => ({ host, views })),
    countries: sorted(merge(cur.days, "countries")).map(([code, views]) => ({ code, views })),
    devices: { desktop: dev.desktop ?? 0, mobile: dev.mobile ?? 0, tablet: dev.tablet ?? 0 },
  };
}

function emptyDay(day: string): DayStats {
  return { day, views: 0, visitors: 0, pages: {}, referrers: {}, countries: {}, devices: {} };
}

// ---------- Sample data, shown until real visits arrive ----------
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

function sampleRange(days: string[], scale: number): RangeStats {
  const pages: [string, number][] = [
    ["/", 40], ["/insights", 21], ["/mission", 17], ["/areas/energy", 6],
    ["/areas/fintech", 6], ["/team", 5], ["/areas/space-exploration", 5], ["/areas/robotics", 4],
    ["/areas/semiconductors", 3], ["/areas/electric-vehicles", 2], ["/contact", 3],
  ];
  const refs: [string, number][] = [["google.com", 30], ["linkedin.com", 22], ["youtube.com", 12], ["x.com", 7], ["instagram.com", 6], ["bing.com", 3]];
  const countries: [string, number][] = [["AU", 46], ["US", 16], ["NG", 10], ["GB", 8], ["NZ", 5], ["CA", 4], ["SG", 3], ["IN", 3], ["DE", 2], ["ZA", 2], ["AE", 1]];
  const pick = (list: [string, number][], r: number) => {
    const total = list.reduce((s, x) => s + x[1], 0);
    let t = r * total;
    for (const [k, w] of list) if ((t -= w) <= 0) return k;
    return list[0][0];
  };
  const out = days.map((day, i) => {
    const r = rng(Number(day.replace(/-/g, "")) % 2147483646 || 7);
    const weekday = new Date(`${day}T00:00:00`).getDay();
    const trend = 1 + (i / days.length) * 0.5;
    const visitors = Math.round((18 + r() * 14) * trend * (weekday === 0 || weekday === 6 ? 0.7 : 1) * scale);
    const views = Math.round(visitors * (2.1 + r() * 0.9));
    const d: DayStats = { day, views, visitors, pages: {}, referrers: {}, countries: {}, devices: {} };
    for (let v = 0; v < views; v++) {
      const p = pick(pages, r());
      d.pages[p] = (d.pages[p] ?? 0) + 1;
    }
    for (let v = 0; v < visitors; v++) {
      if (r() < 0.62) {
        const h = pick(refs, r());
        d.referrers[h] = (d.referrers[h] ?? 0) + 1;
      }
      const c = pick(countries, r());
      d.countries[c] = (d.countries[c] ?? 0) + 1;
      const dv = r() < 0.55 ? "mobile" : r() < 0.9 ? "desktop" : "tablet";
      d.devices[dv] = (d.devices[dv] ?? 0) + 1;
    }
    return d;
  });
  return { days: out, uniqueVisitors: Math.round(out.reduce((s, d) => s + d.visitors, 0) * 0.82) };
}
