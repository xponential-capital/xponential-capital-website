import { NextResponse } from "next/server";
import { assertAdminRequest } from "@/lib/admin/auth";
import { writeFile, storageMode } from "@/lib/admin/storage";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" };
const MAX = 4 * 1024 * 1024; // Vercel limits request bodies to about 4.5 MB

/** Upload an image to public/images/uploads. Returns its public URL. */
export async function POST(req: Request) {
  const denied = await assertAdminRequest(req);
  if (denied) return NextResponse.json({ error: denied }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return NextResponse.json({ error: "Use a JPG, PNG or WebP image, or a PDF." }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: ext === "pdf" ? "That PDF is over 4 MB. Compress it (for example in Preview: File > Export > Reduce File Size) and try again." : "That image is over 4 MB. Resize it and try again." }, { status: 400 });

  const base = String(form?.get("name") ?? file.name.replace(/\.[^.]+$/, ""))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40) || "image";
  const name = `${base}-${Date.now().toString(36)}.${ext}`;

  try {
    const dir = ext === "pdf" ? "files" : "images/uploads";
    await writeFile(`public/${dir}/${name}`, Buffer.from(await file.arrayBuffer()), `Upload ${ext === "pdf" ? "PDF" : "image"} ${name}`);
    return NextResponse.json({ ok: true, url: `/${dir}/${name}`, mode: storageMode });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Upload failed." }, { status: 500 });
  }
}
