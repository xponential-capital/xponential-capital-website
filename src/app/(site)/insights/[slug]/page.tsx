import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cadences, formatDate, getPost, getPosts, postTypes } from "@/lib/content";
import { BackLink } from "@/components/BackLink";
import { areas, disclaimer, founder } from "@/lib/site";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.summary,
    openGraph: { type: "article", title: post.title, description: post.summary, publishedTime: post.date },
  };
}

export default async function PostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const related = getPosts()
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({ p, score: p.sectors.filter((s) => post.sectors.includes(s)).length + (p.type === post.type ? 0.5 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((x) => x.p);

  const back = post.type === "report" ? "/reports" : "/articles";
  const backLabel = post.type === "report" ? "Back to Reports" : "Back to Articles";

  return (
    <>
      <header className="page-head">
        <div className="wrap narrow">
          <BackLink href={back}>{backLabel}</BackLink>
          <p className="breadcrumb">
            {post.type === "report" ? cadences[post.cadence ?? "quarterly"] : postTypes[post.type].label}
            {post.period ? ` · ${post.period}` : ""}
            {post.ticker ? <span className="ticker">{post.ticker}</span> : null}
            {post.draft && <span className="draft-tag">Draft</span>}
          </p>
          <h1 className="post-h1">{post.title}</h1>
          <p className="byline">
            {founder.name} · {formatDate(post.date)}
            {post.updated && post.updated > post.date ? ` · Updated ${formatDate(post.updated)}` : ""} · {post.readingMinutes} min read
          </p>
          {post.type === "report" && post.pdf && (
            <div className="actions">
              <a href={post.pdf} className="button button-glow" target="_blank" rel="noopener noreferrer" download>
                Download PDF
              </a>
            </div>
          )}
          {post.sectors.length > 0 && (
            <p className="tags">
              {post.sectors.map((s) => (
                <Link key={s} href={`/areas/${s}`} className="tag">
                  {areas.find((a) => a.slug === s)?.name ?? s}
                </Link>
              ))}
            </p>
          )}
        </div>
      </header>

      <article className="wrap narrow article-body" dangerouslySetInnerHTML={{ __html: post.html }} />

      <div className="wrap narrow">
        <p className="disclaimer article-disclaimer">{disclaimer}</p>
        <div className="back-row">
          <BackLink href={back}>{backLabel}</BackLink>
        </div>
      </div>

      {related.length > 0 && (
        <section className="wrap section-tight" aria-labelledby="related-title">
          <h2 id="related-title" className="section-label">
            Keep Reading
          </h2>
          <ul className="post-cards">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`/insights/${r.slug}`} className="post-card">
                  <span className="post-meta">
                    {postTypes[r.type].label} · {r.readingMinutes} min read
                  </span>
                  <span className="post-title">{r.title}</span>
                  <span className="post-summary">{r.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
