import type { Metadata } from "next";
import { BackLink } from "@/components/BackLink";
import { InsightsList } from "@/components/InsightsList";
import Link from "next/link";
import { articleRows, articleTypes, ideaCards } from "@/lib/listings";
import { areas } from "@/lib/site";

export const metadata: Metadata = {
  title: "Articles",
  description: "Company notes, sector notes, ideas and letters from Xponential Capital.",
};

export default function ArticlesPage() {
  const ideas = ideaCards();
  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <BackLink href="/insights" />
          <h1>Articles</h1>
          <p className="lead">Notes on the companies and sectors we follow, ideas we would like to see built, and letters from the founder.</p>
        </div>
      </header>
      <section className="wrap section-tight insights-articles" aria-label="All articles">
        <InsightsList posts={articleRows()} types={articleTypes} sectors={areas.map((a) => ({ value: a.slug, label: a.name }))} />
      </section>
      {ideas.length > 0 && (
        <section className="wrap section-tight ideas" aria-labelledby="ideas-h">
          <h2 id="ideas-h">Ideas</h2>
          <p className="lead ideas-lead">Things we would like to see in the world, set out honestly, with the reasons they are hard.</p>
          <ul className="post-cards">
            {ideas.map((i) => (
              <li key={i.slug}>
                <Link href={`/insights/${i.slug}`} className="post-card idea-card">
                  <span className="post-meta">Idea</span>
                  <span className="post-title">{i.title}</span>
                  <span className="post-summary">{i.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
