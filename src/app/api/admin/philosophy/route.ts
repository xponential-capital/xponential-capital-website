import { NextResponse } from "next/server";
import { assertAdminRequest } from "@/lib/admin/auth";
import { writeFile, storageMode } from "@/lib/admin/storage";

export async function PUT(req: Request) {
  const denied = await assertAdminRequest(req);
  if (denied) return NextResponse.json({ error: denied }, { status: 401 });
  const { markdown } = (await req.json().catch(() => ({}))) as { markdown?: string };
  if (typeof markdown !== "string" || !markdown.trim()) {
    return NextResponse.json({ error: "The page can't be empty." }, { status: 400 });
  }
  try {
    await writeFile("content/philosophy.md", markdown.endsWith("\n") ? markdown : markdown + "\n", "Update philosophy page");
    return NextResponse.json({ ok: true, mode: storageMode });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Saving failed." }, { status: 500 });
  }
}
