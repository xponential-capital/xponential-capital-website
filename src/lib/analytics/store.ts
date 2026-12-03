import fs from "node:fs";
import path from "node:path";

// Page-view analytics, stored per day.
// Production: Upstash Redis (free tier; add it from the Vercel Marketplace and the
// KV_REST_API_URL / KV_REST_API_TOKEN variables are set for you).
// Local development: a JSON file in .data/ so everything works without an account.

export type Hit = {
  day: string; // yyyy-mm-dd, Sydney time
  path: string;
  visitor: string; // anonymous daily hash
  referrer: string; // host, or "" for direct
  country: string; // ISO alpha-2 or ""
  device: "desktop" | "mobile" | "tablet";
};

export type DayStats = {
  day: string;
  views: number;
  visitors: number;
  pages: Record<string, number>;
  referrers: Record<string, number>;
  countries: Record<string, number>;
  devices: Record<string, number>;
};

export type RangeStats = { days: DayStats[]; uniqueVisitors: number };

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const TTL = 60 * 60 * 24 * 400; // keep ~13 months

export const analyticsBackend: "redis" | "file" | "none" =
  URL_ && TOKEN ? "redis" : process.env.VERCEL ? "none" : "file";

// ---------- Redis (Upstash REST) ----------
async function redis(commands: (string | number)[][]): Promise<unknown[]> {
  const res = await fetch(`${URL_}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Analytics store error ${res.status}`);
  const out = (await res.json()) as { result: unknown; error?: string }[];
  return out.map((r) => r.result);
}

const k = (day: string, name: string) => `xpc:${day}:${name}`;

function pairsToRecord(v: unknown): Record<string, number> {
  const rec: Record<string, number> = {};
  if (Array.isArray(v)) for (let i = 0; i < v.length; i += 2) rec[String(v[i])] = Number(v[i + 1]);
  return rec;
}

// ---------- Local file ----------
const FILE = path.join(process.cwd(), ".data", "analytics.json");
type FileDay = Omit<DayStats, "visitors" | "day"> & { visitorIds: string[] };
type FileDB = Record<string, FileDay>;
function readFile(): FileDB {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch {
    return {};
  }
}
function writeFile(db: FileDB) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(db));
}

// ---------- Public API ----------
export async function recordHit(h: Hit) {
  if (analyticsBackend === "redis") {
    const cmds: (string | number)[][] = [
      ["INCR", k(h.day, "views")],
      ["PFADD", k(h.day, "visitors"), h.visitor],
      ["HINCRBY", k(h.day, "pages"), h.path, 1],
      ["HINCRBY", k(h.day, "devices"), h.device, 1],
    ];
    if (h.referrer) cmds.push(["HINCRBY", k(h.day, "referrers"), h.referrer, 1]);
    if (h.country) cmds.push(["HINCRBY", k(h.day, "countries"), h.country, 1]);
    for (const n of ["views", "visitors", "pages", "devices", "referrers", "countries"]) cmds.push(["EXPIRE", k(h.day, n), TTL]);
    await redis(cmds);
    return;
  }
  if (analyticsBackend === "file") {
    const db = readFile();
    const d = (db[h.day] ??= { views: 0, visitorIds: [], pages: {}, referrers: {}, countries: {}, devices: {} });
    d.views++;
    if (!d.visitorIds.includes(h.visitor)) d.visitorIds.push(h.visitor);
    d.pages[h.path] = (d.pages[h.path] ?? 0) + 1;
    d.devices[h.device] = (d.devices[h.device] ?? 0) + 1;
    if (h.referrer) d.referrers[h.referrer] = (d.referrers[h.referrer] ?? 0) + 1;
    if (h.country) d.countries[h.country] = (d.countries[h.country] ?? 0) + 1;
    writeFile(db);
  }
}

export async function getRange(days: string[]): Promise<RangeStats> {
  if (analyticsBackend === "redis") {
    const cmds: (string | number)[][] = [];
    for (const d of days) {
      cmds.push(["GET", k(d, "views")], ["PFCOUNT", k(d, "visitors")]);
      for (const n of ["pages", "referrers", "countries", "devices"]) cmds.push(["HGETALL", k(d, n)]);
    }
    cmds.push(["PFCOUNT", ...days.map((d) => k(d, "visitors"))]);
    const r = await redis(cmds);
    const out: DayStats[] = days.map((day, i) => {
      const o = i * 6;
      return {
        day,
        views: Number(r[o] ?? 0),
        visitors: Number(r[o + 1] ?? 0),
        pages: pairsToRecord(r[o + 2]),
        referrers: pairsToRecord(r[o + 3]),
        countries: pairsToRecord(r[o + 4]),
        devices: pairsToRecord(r[o + 5]),
      };
    });
    return { days: out, uniqueVisitors: Number(r[r.length - 1] ?? 0) };
  }
  const db = analyticsBackend === "file" ? readFile() : {};
  const all = new Set<string>();
  const out = days.map((day) => {
    const d = db[day];
    d?.visitorIds.forEach((v) => all.add(v));
    return {
      day,
      views: d?.views ?? 0,
      visitors: d?.visitorIds.length ?? 0,
      pages: d?.pages ?? {},
      referrers: d?.referrers ?? {},
      countries: d?.countries ?? {},
      devices: d?.devices ?? {},
    };
  });
  return { days: out, uniqueVisitors: all.size };
}

/** yyyy-mm-dd in Sydney time. */
export function sydneyDay(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Sydney" }).format(date);
}

/** The last n days (oldest first), ending today in Sydney. */
export function lastDays(n: number, end = new Date()) {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) out.push(sydneyDay(new Date(end.getTime() - i * 86400000)));
  return out;
}
