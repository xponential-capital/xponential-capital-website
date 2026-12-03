import { NextResponse } from "next/server";
import matter from "gray-matter";
import { assertAdminRequest } from "@/lib/admin/auth";
import { deleteFile, writeFile, storageMode } from "@/lib/admin/storage";
import { areas } from "@/lib/site";

type Body = {
  originalSlug?: string;
  slug?: string;
  title?: string;
  date?: string;
  type?: string;
  sectors?: string[];
  summary?: string;
  draft?: boolean;
  body?: string;
  cadence?: string;
  period?: string;
  pdf?: string;
};

const TYPES = ["market-view", "sector-note", "letter", "report"];
const CADENCES = ["quarterly", "half-yearly", "annual", "special"];
const slugify = (s: string) =>
  s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 80);

/** Create or update a post. Renaming the slug moves the file. */
export async function POST(req: Request) {
  const denied = await assertAdminRequest(req);
  if (denied) return NextResponse.json({ error: denied }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as Body;

  const title = (b.title ?? "").trim();
  if (!title) return NextResponse.json({ error: "Give the post a title." }, { status: 400 });
  const slug = slugify(b.slug || title);
  if (!slug) return NextResponse.json({ error: "The web address needs letters or numbers." }, { status: 400 });
  const date = /^\d{4}-\d{2}-\d{2}$/.test(b.date ?? "") ? b.date! : new Date().toISOString().slice(0, 10);
  const type = TYPES.includes(b.type ?? "") ? b.type! : "market-view";
  const sectors = (b.sectors ?? []).filter((s) => areas.some((a) => a.slug === s));

  const front: Record<string, unknown> = {
    title,
    date,
    type,
    sectors,
    summary: (b.summary ?? "").trim(),
    draft: Boolean(b.draft),
  };
  if (type === "report") {
    front.cadence = CADENCES.includes(b.cadence ?? "") ? b.cadence : "quarterly";
    front.period = (b.period ?? "").trim().slice(0, 40);
    if (b.pdf && /^\/files\/[a-z0-9-]+\.pdf$/.test(b.pdf)) front.pdf = b.pdf;
  }
  const file = matter.stringify((b.body ?? "").trim() + "\n", front);

  try {
    await writeFile(`content/insights/${slug}.md`, file, `${b.originalSlug ? "Update" : "Add"} post: ${title}`);
    if (b.originalSlug && b.originalSlug !== slug && /^[a-z0-9-]+$/.test(b.originalSlug)) {
      await deleteFile(`content/insights/${b.originalSlug}.md`, `Rename post to ${slug}`);
    }
    return NextResponse.json({ ok: true, slug, mode: storageMode });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Saving failed." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const denied = await assertAdminRequest(req);
  if (denied) return NextResponse.json({ error: denied }, { status: 401 });
  const slug = new URL(req.url).searchParams.get("slug") ?? "";
  if (!/^[a-z0-9-]+$/.test(slug)) return NextResponse.json({ error: "Unknown post." }, { status: 400 });
  try {
    await deleteFile(`content/insights/${slug}.md`, `Delete post ${slug}`);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Deleting failed." }, { status: 500 });
  }
}
