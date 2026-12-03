// Timing shared by the scroll stages and the pages that write their chapters.
// Kept free of three.js so pages can import it without loading 3D code.

/**
 * Areas & Insights: the camera starts at the base of the line, rests at each
 * area in turn, then pulls back for a wide view. With n areas there are n + 2
 * resting points, evenly spaced through the scroll.
 */
export function areaStops(n: number) {
  const segs = n + 1;
  return { segs, at: (k: number) => k / segs };
}

/** Chapter window around resting point k (the camera is still for this stretch). */
export function areaWindow(k: number, n: number): [number, number] {
  const { segs, at } = areaStops(n);
  const s = at(k);
  return [s - 0.3 / segs, k === segs ? 9 : s + 0.32 / segs];
}

/**
 * Mission: where each milestone sits along the story line, by date.
 * The line runs from February 2019 to a few years past today; "Tomorrow" sits near the end.
 */
export const STORY_START = 2019 + 1 / 12;
export const STORY_END = 2031;
const toT = (year: number) => 0.02 + (0.93 * (year - STORY_START)) / (STORY_END - STORY_START);
export const yearAtT = (t: number) => STORY_START + ((t - 0.02) / 0.93) * (STORY_END - STORY_START);

export function parseStoryDate(date: string | undefined): number | null {
  const m = /^(\d{4})(?:-(\d{1,2}))?/.exec((date ?? "").trim());
  if (!m) return null;
  return Number(m[1]) + (m[2] ? (Number(m[2]) - 1) / 12 : 0);
}

export function storyStops(milestones: { date?: string }[], now = new Date()) {
  const today = now.getFullYear() + now.getMonth() / 12;
  return milestones.map((m, i) => {
    const y = parseStoryDate(m.date);
    if (y !== null) return Math.max(0.02, Math.min(0.95, toT(y)));
    if (i === milestones.length - 1 && i > 0) return 0.97;
    return Math.min(0.95, toT(today));
  });
}

export const todayT = (now = new Date()) => Math.min(0.95, toT(now.getFullYear() + now.getMonth() / 12));
