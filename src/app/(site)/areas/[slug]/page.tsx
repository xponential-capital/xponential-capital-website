import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/BackLink";
import { areas, bgImage } from "@/lib/site";
import { getPostsForSector, postTypes } from "@/lib/content";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return areas.map((a) => ({ slug: a.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const area = areas.find((a) => a.slug === slug);
  if (!area) return {};
  return { title: area.name, description: area.summary, openGraph: { images: [area.image] } };
}

export default async function AreaPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const index = areas.findIndex((a) => a.slug === slug);
  if (index === -1) notFound();

  const area = areas[index];
  const prev = areas[(index - 1 + areas.length) % areas.length];
  const next = areas[(index + 1) % areas.length];
  const posts = getPostsForSector(area.slug);

  return (
    <>
      <header className="area-hero" style={{ backgroundImage: bgImage(area.image) }}>
        <div className="wrap area-hero-inner">
          <BackLink href="/areas">Back to Areas of Interest</BackLink>
          <h1 className="area-hero-title">{area.name}</h1>
          <p className="lead">{area.summary}</p>
        </div>
      </header>

      <section className="wrap section-tight area-layout">
        <div className="article-body">
          {area.thesis.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
        <aside className="radar" aria-labelledby="radar-heading">
          <h2 id="radar-heading" className="section-label">
            On Our Radar
          </h2>
          {area.companies.length > 0 ? (
            <ul>
              {area.companies.map((c) => (
                <li key={c.url}>
                  <a href={c.url} target="_blank" rel="noopener noreferrer">
                    {c.name}
                    <span>Visit site</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="note">
              We're building our watchlist in this field. Founders working in {area.name.toLowerCase()} are
              welcome to <Link href="/contact">get in touch</Link>.
            </p>
          )}
          <p className="note">Companies listed are ones we follow, not recommendations.</p>
        </aside>
      </section>

      <section className="wrap section-tight" aria-labelledby="area-insights">
        <h2 id="area-insights" className="section-label">
          Our Thinking on {area.name}
        </h2>
        {posts.length > 0 ? (
          <ul className="post-cards">
            {posts.map((p) => (
              <li key={p.slug}>
                <Link href={`/insights/${p.slug}`} className="post-card">
                  <span className="post-meta">
                    {postTypes[p.type].label} · {p.readingMinutes} min read
                    {p.draft && <span className="draft-tag">Draft</span>}
                  </span>
                  <span className="post-title">{p.title}</span>
                  <span className="post-summary">{p.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="note">
            No notes on {area.name.toLowerCase()} yet. <Link href="/articles">Browse all articles</Link>.
          </p>
        )}
      </section>

      <div className="wrap back-row">
        <BackLink href="/areas">Back to Areas of Interest</BackLink>
      </div>

      <nav className="wrap pager" aria-label="More areas">
        <Link href={`/areas/${prev.slug}`}>
          <small>Previous</small>
          <strong>{prev.name}</strong>
        </Link>
        <Link href={`/areas/${next.slug}`} className="next">
          <small>Next</small>
          <strong>{next.name}</strong>
        </Link>
      </nav>
    </>
  );
}
