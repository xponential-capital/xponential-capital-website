import Link from "next/link";
import { bgImage } from "@/lib/site";

export type HubCard = { href: string; title: string; body: string; count: string; images?: string[]; motif?: "curve" | "lines" };

/** Three large boxes leading to Areas of Interest, Reports and Articles. */
export function HubCards({ cards }: { cards: HubCard[] }) {
  return (
    <ul className="hub-cards">
      {cards.map((c) => (
        <li key={c.href}>
          <Link href={c.href} className="hub-card">
            <span className="hub-art" aria-hidden="true">
              {c.images ? (
                <span className="hub-mosaic">
                  {c.images.slice(0, 6).map((src) => (
                    <span key={src} style={{ backgroundImage: bgImage(src) }} />
                  ))}
                </span>
              ) : c.motif === "curve" ? (
                <svg viewBox="0 0 200 90" preserveAspectRatio="none">
                  <path d="M0 86 C 90 84, 140 70, 200 4" fill="none" stroke="#f2c57c" strokeWidth="1.6" />
                  <path d="M0 86 L 200 62" fill="none" stroke="#9aa0aa" strokeWidth="1" strokeDasharray="3 4" />
                </svg>
              ) : (
                <svg viewBox="0 0 200 90" preserveAspectRatio="none">
                  {[14, 30, 46, 62, 78].map((y, i) => (
                    <line key={y} x1="0" x2={200 - i * 26} y1={y} y2={y} stroke={i === 0 ? "#f2c57c" : "rgba(241,232,221,0.35)"} strokeWidth={i === 0 ? 2 : 1} />
                  ))}
                </svg>
              )}
            </span>
            <span className="hub-count">{c.count}</span>
            <span className="hub-title">{c.title}</span>
            <span className="hub-body">{c.body}</span>
            <span className="circle-arrow hub-arrow" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
