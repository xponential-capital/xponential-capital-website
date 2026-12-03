import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { recordHit, sydneyDay } from "@/lib/analytics/store";

const BOT = /bot|crawl|spider|slurp|preview|monitor|headless|lighthouse|facebookexternalhit|curl|wget/i;

export async function POST(req: Request) {
  try {
    const ua = req.headers.get("user-agent") ?? "";
    if (BOT.test(ua)) return new NextResponse(null, { status: 204 });

    const body = (await req.json().catch(() => ({}))) as { p?: string; r?: string; w?: number };
    const p = typeof body.p === "string" ? body.p.slice(0, 200) : "";
    if (!p.startsWith("/") || p.startsWith("/admin") || p.startsWith("/api")) return new NextResponse(null, { status: 204 });

    const host = req.headers.get("host") ?? "";
    let referrer = "";
    if (typeof body.r === "string" && body.r) {
      try {
        const u = new URL(body.r);
        if (u.host !== host) referrer = u.host.replace(/^www\./, "").slice(0, 100);
      } catch {}
    }

    const w = Number(body.w) || 1200;
    const device = w < 768 ? "mobile" : w < 1100 ? "tablet" : "desktop";
    const country = (req.headers.get("x-vercel-ip-country") ?? "").slice(0, 2).toUpperCase();

    // Anonymous visitor id: rotates daily, can't be reversed to an IP.
    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
    const day = sydneyDay();
    const salt = process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || "xpc";
    const visitor = crypto.createHash("sha256").update(`${day}|${ip}|${ua}|${salt}`).digest("hex").slice(0, 16);

    await recordHit({ day, path: p.replace(/\/+$/, "") || "/", visitor, referrer, country, device });
  } catch {
    // Never fail the visitor's page because of analytics.
  }
  return new NextResponse(null, { status: 204 });
}
