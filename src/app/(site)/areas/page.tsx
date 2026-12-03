import type { Metadata } from "next";
import Link from "next/link";
import { AreaGallery } from "@/components/AreaGallery";
import { BackLink } from "@/components/BackLink";
import { areas } from "@/lib/site";

export const metadata: Metadata = {
  title: "Areas of Interest",
  description: areas.map((a) => a.name).join(", ") + ".",
};

export default function AreasPage() {
  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <BackLink href="/insights" />
          <h1>Areas of Interest</h1>
          <p className="lead">Technology at the frontlines of change, where progress compounds. Open an area for our thesis and the companies on our radar.</p>
        </div>
      </header>
      <section className="section-tight" aria-label="All areas">
        <AreaGallery areas={areas.map((a) => ({ slug: a.slug, name: a.name, image: a.image }))} bleed />
      </section>
      <section className="wrap section-tight">
        <ul className="area-summaries">
          {areas.map((a) => (
            <li key={a.slug}>
              <h2>
                <Link href={`/areas/${a.slug}`}>{a.name}</Link>
              </h2>
              <p>{a.summary}</p>
              {a.companies.length > 0 && <p className="area-radar">{a.companies.map((c) => c.name).join(" · ")}</p>}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
