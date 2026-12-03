import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { areas } from "./site";

// Posts live in /content/insights as Markdown files. See content/README.md.

export type PostType = "market-view" | "sector-note" | "company-note" | "idea" | "letter" | "report";

export const postTypes: Record<PostType, { label: string; plural: string }> = {
  "sector-note": { label: "Sector Note", plural: "Sector Notes" },
  "company-note": { label: "Company Note", plural: "Company Notes" },
  "market-view": { label: "Market View", plural: "Market Views" },
  letter: { label: "Letter", plural: "Letters" },
  idea: { label: "Idea", plural: "Ideas" },
  report: { label: "Report", plural: "Reports" },
};

/** How often a report is published. */
export type Cadence = "quarterly" | "half-yearly" | "annual" | "special";

export const cadences: Record<Cadence, string> = {
  quarterly: "Quarterly Report",
  "half-yearly": "Half-Yearly Report",
  annual: "Annual Report",
  special: "Special Report",
};

export type PostMeta = {
  slug: string;
  title: string;
  date: string; // ISO yyyy-mm-dd
  /** Last revised, when later than the date first published */
  updated?: string;
  type: PostType;
  sectors: string[]; // area slugs
  summary: string;
  draft: boolean;
  readingMinutes: number;
  /** Company notes: the listing, e.g. "NASDAQ: NVDA" */
  ticker?: string;
  /** Reports only */
  cadence?: Cadence;
  period?: string; // e.g. "Q3 2026" or "FY2026"
  pdf?: string; // e.g. "/files/annual-report-2026.pdf"
};

export type Post = PostMeta & { html: string };

const ROOT = path.join(process.cwd(), "content");
const POSTS_DIR = path.join(ROOT, "insights");

// Drafts show while developing locally, and in preview builds with SHOW_DRAFTS=1.
const showDrafts = process.env.NODE_ENV !== "production" || process.env.SHOW_DRAFTS === "1";

marked.setOptions({ gfm: true });

// ---------- Glossary ----------
// In any post or page, [[GPU]] or [[graphics chips|GPU]] marks a term. It is shown in
// gold, and hovering (or tapping) it shows the definition from content/glossary.json.

type GlossaryEntry = { term: string; definition: string };
let glossaryCache: Record<string, GlossaryEntry> | null = null;

export function getGlossary(): Record<string, GlossaryEntry> {
  if (glossaryCache && process.env.NODE_ENV === "production") return glossaryCache;
  const file = path.join(process.cwd(), "content", "glossary.json");
  const raw = fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, GlossaryEntry>) : {};
  const out: Record<string, GlossaryEntry> = {};
  for (const [k, v] of Object.entries(raw)) out[k.toLowerCase()] = v;
  glossaryCache = out;
  return out;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function glossarize(md: string) {
  const g = getGlossary();
  return md.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_m, shown: string, key?: string) => {
    const entry = g[(key ?? shown).trim().toLowerCase()];
    if (!entry) return shown;
    return `<span class="term" tabindex="0">${esc(shown)}<span class="term-tip" role="tooltip"><strong>${esc(entry.term)}</strong> ${esc(entry.definition)}</span></span>`;
  });
}

function readingMinutes(text: string) {
  return Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 220));
}

function toDateString(d: unknown): string {
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return String(d ?? "").slice(0, 10);
}

function parse(file: string): Post {
  return parsePost(fs.readFileSync(path.join(POSTS_DIR, file), "utf8"), file.replace(/\.md$/, ""));
}

/** Parse a post's Markdown text (used by the admin to read the latest saved version). */
export function parsePost(raw: string, slug: string): Post & { body: string } {
  const { data, content } = matter(raw);
  const type = (data.type in postTypes ? data.type : "market-view") as PostType;
  const sectors = (Array.isArray(data.sectors) ? data.sectors : []).filter((s: string) =>
    areas.some((a) => a.slug === s),
  );
  return {
    slug,
    title: String(data.title ?? slug),
    date: toDateString(data.date),
    ...(data.updated ? { updated: toDateString(data.updated) } : {}),
    type,
    sectors,
    summary: String(data.summary ?? ""),
    draft: Boolean(data.draft),
    readingMinutes: readingMinutes(content),
    ...(data.ticker ? { ticker: String(data.ticker) } : {}),
    ...(type === "report"
      ? {
          cadence: (String(data.cadence ?? "") in cadences ? data.cadence : "quarterly") as Cadence,
          period: String(data.period ?? ""),
          pdf: typeof data.pdf === "string" && data.pdf.startsWith("/") ? data.pdf : undefined,
        }
      : {}),
    html: marked.parse(glossarize(content)) as string,
    body: content.replace(/^\n+/, ""),
  };
}

export function getPosts(opts: { includeDrafts?: boolean } = {}): PostMeta[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .map(parse)
    .filter((p) => opts.includeDrafts || showDrafts || !p.draft)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .map(({ html: _html, ...meta }) => { delete (meta as { body?: string }).body; return meta; });
}

export function getPost(slug: string): Post | null {
  const file = `${slug}.md`;
  if (!/^[a-z0-9-]+$/.test(slug) || !fs.existsSync(path.join(POSTS_DIR, file))) return null;
  const post = parse(file);
  if (post.draft && !showDrafts) return null;
  return post;
}

export function getPostsForSector(slug: string): PostMeta[] {
  return getPosts().filter((p) => p.sectors.includes(slug));
}

export type Page = { title: string; summary: string; html: string; headings: { id: string; text: string }[] };

/** A standalone Markdown page in /content, e.g. philosophy.md. Adds ids to h2s for the contents list. */
export function getPage(name: string): Page {
  const raw = fs.readFileSync(path.join(ROOT, `${name}.md`), "utf8");
  const { data, content } = matter(raw);
  const headings: Page["headings"] = [];
  const html = (marked.parse(glossarize(content)) as string).replace(/<h2>(.*?)<\/h2>/g, (_m, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, "");
    const id = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    headings.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { title: String(data.title ?? name), summary: String(data.summary ?? ""), html, headings };
}

export function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" });
}
