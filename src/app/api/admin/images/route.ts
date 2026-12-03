import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin/auth";
import { listImages } from "@/lib/admin/storage";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Sign in again to continue." }, { status: 401 });
  return NextResponse.json({ images: listImages().filter((i) => !i.url.startsWith("/admin/")) });
}
