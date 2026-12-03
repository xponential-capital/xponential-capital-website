import { NextResponse } from "next/server";
import { assertAdminRequest } from "@/lib/admin/auth";
import { readText, writeFile, storageMode } from "@/lib/admin/storage";

const SECTIONS = ["site", "quote", "mission", "story", "areas", "founderNote", "founder", "book", "disclaimer", "contact"] as const;
type Section = (typeof SECTIONS)[number];

/** Save one section of content/site.json. */
export async function PUT(req: Request) {
  const denied = await assertAdminRequest(req);
  if (denied) return NextResponse.json({ error: denied }, { status: 401 });

  const { section, value } = (await req.json().catch(() => ({}))) as { section?: Section; value?: unknown };
  if (!section || !SECTIONS.includes(section) || value === undefined) {
    return NextResponse.json({ error: "Nothing to save." }, { status: 400 });
  }

  try {
    const current = JSON.parse(await readText("content/site.json"));
    const prev = current[section];
    if (prev !== undefined && typeof prev !== typeof value) {
      return NextResponse.json({ error: "That content has the wrong shape." }, { status: 400 });
    }
    current[section] = value;
    await writeFile("content/site.json", JSON.stringify(current, null, 2) + "\n", `Update ${section}`);
    return NextResponse.json({ ok: true, mode: storageMode });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Saving failed." }, { status: 500 });
  }
}
