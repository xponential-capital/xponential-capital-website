import type { Metadata } from "next";
import Link from "next/link";
import { Book3D } from "@/components/Book3D";
import { GoldText } from "@/components/GoldText";
import { PrincipleIcon } from "@/components/PrincipleIcon";
import { StoryJourney } from "@/components/StoryJourney";
import { TocSpy } from "@/components/TocSpy";
import { getPage } from "@/lib/content";
import { hasPublicFile } from "@/lib/images";
import { book, mission, story } from "@/lib/site";

export const metadata: Metadata = {
  title: "Mission",
  description: mission.lead,
};

// One page for who we are: the story, the mission, the philosophy and the book.
export default function MissionPage() {
  const philosophy = getPage("philosophy");
  const hasCover = hasPublicFile(book.cover);

  return (
    <>
      <StoryJourney heading={story.heading} intro={story.intro} milestones={story.milestones} />

      <section id="mission" className="section mission-section" aria-labelledby="mission-heading">
        <div className="wrap mission-grid">
          <div className="mission-aside">
            <h2 id="mission-heading">Our Mission</h2>
            <svg className="mission-curve" viewBox="0 0 200 260" aria-hidden="true">
              <path d="M6 254 C 70 252, 120 230, 150 160 S 186 40, 194 8" />
              <circle cx="194" cy="8" r="4" />
            </svg>
          </div>
          <div className="mission-text">
            <p className="mission-lead">{mission.lead}</p>
            {mission.paragraphs.map((p) => (
              <p key={p.slice(0, 24)}>
                <GoldText text={p} />
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="section principles-section" aria-labelledby="principles-heading">
        <div className="wrap">
          <div className="section-head">
            <h2 id="principles-heading">How We Invest</h2>
            <p>Three convictions shape every company we follow, and every one we back.</p>
          </div>
          <ul className="principles principles-rich">
            {mission.principles.map((p) => (
              <li key={p.title}>
                <PrincipleIcon name={p.icon} />
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="philosophy" className="section" aria-labelledby="philosophy-heading">
        <div className="wrap">
          <div className="section-head">
            <h2 id="philosophy-heading">{philosophy.title}</h2>
            {philosophy.summary && <p>{philosophy.summary}</p>}
          </div>
        </div>
        <div className="wrap doc-layout">
          <nav className="toc toc-gold" id="philosophy-toc" aria-label="Philosophy contents">
            <p className="toc-title">In This Section</p>
            <ol>
              {philosophy.headings.map((h) => (
                <li key={h.id}>
                  <a href={`#${h.id}`}>{h.text}</a>
                </li>
              ))}
            </ol>
          </nav>
          <article className="article-body philosophy-body" dangerouslySetInnerHTML={{ __html: philosophy.html }} />
        </div>
        <TocSpy navId="philosophy-toc" />
      </section>

      <section id="book" className="section" aria-labelledby="book-heading">
        <div className="wrap">
          <div className="section-head">
            <h2 id="book-heading">The Book</h2>
            <p>
              {book.title}, by {book.author}. Written at 17, it sets out the conviction behind the firm.
            </p>
          </div>
          <div className="feature book-feature">
            <div>
              {hasCover ? (
                <Book3D cover={book.cover} title={book.title} author={book.author} />
              ) : (
                <div className="cover" role="img" aria-label={`Cover of ${book.title}`}>
                  <span className="cover-title">{book.title}</span>
                  <span className="cover-author">{book.author}</span>
                </div>
              )}
            </div>
            <div className="feature-body">
              <blockquote className="excerpt">
                {book.excerpt.map((p) => (
                  <p key={p.slice(0, 24)}>{p}</p>
                ))}
              </blockquote>
              <div className="actions">
                <a href={book.amazonUrl} className="button button-solid" target="_blank" rel="noopener noreferrer">
                  Buy on Amazon
                </a>
                <Link href="/team" className="button">
                  Meet the Team
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap cta-band">
        <p>Our thinking on specific markets and sectors is in our reports and articles.</p>
        <Link href="/insights" className="button button-glow">
          Areas &amp; Insights
        </Link>
      </section>
    </>
  );
}
