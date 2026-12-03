import { NextResponse } from "next/server";
import { adminPassword, checkPassword, createSession } from "@/lib/admin/auth";

export async function POST(req: Request) {
  if (!adminPassword()) {
    return NextResponse.json({ error: "The admin isn't set up. Add ADMIN_PASSWORD in Vercel." }, { status: 503 });
  }
  const { password } = (await req.json().catch(() => ({}))) as { password?: string };
  // Small fixed delay slows down password guessing.
  await new Promise((r) => setTimeout(r, 600));
  if (!password || !checkPassword(password)) {
    return NextResponse.json({ error: "That password isn't right. Try again." }, { status: 401 });
  }
  await createSession();
  return NextResponse.json({ ok: true });
}
