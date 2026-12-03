import type { Metadata } from "next";
import Link from "next/link";
import { TextLink } from "@/components/HomeJourney";
import { ScrollStage, type Chapter } from "@/components/ScrollStage";
import { book, founder, founderNote } from "@/lib/site";
import { hasPublicFile } from "@/lib/images";

export const metadata: Metadata = {
  title: "Team",
  description: `${founder.name}, ${founder.role} of Xponential Capital.`,
};

// The founder's story, told over a castle drawn in the air (after her book),
// which comes to rest on two stones: the will and the way.
export default function TeamPage() {
  const hasPhoto = hasPublicFile(founder.photo);
  const bioStart = 0.24;
  const bioEnd = 0.53;
  const step = (bioEnd - bioStart) / Math.max(1, founder.bio.length);

  const chapters: Chapter[] = [
    {
      at: [0.08, 0.22],
      node: (
        <div className="stage-copy">
          <p className="story-label">{founder.role}</p>
          <h2>{founder.name}</h2>
        </div>
      ),
    },
    ...founder.bio.map((p, i) => ({
      at: [bioStart + i * step, bioStart + (i + 1) * step - 0.01] as [number, number],
      node: (
        <div className="stage-copy">
          <p className="stage-lead">{p}</p>
        </div>
      ),
    })),
    ...(book.excerpt[0]
      ? [
          {
            at: [0.55, 0.66] as [number, number],
            node: (
              <figure className="stage-copy stage-quote">
                <p className="story-label">From {book.title}</p>
                <blockquote>
                  <p>{book.excerpt[0]}</p>
                </blockquote>
              </figure>
            ),
          },
        ]
      : []),
    ...(book.excerpt[1]
      ? [
          {
            at: [0.68, 0.85] as [number, number],
            node: (
              <figure className="stage-copy stage-quote">
                <blockquote>
                  <p>{book.excerpt[1]}</p>
                </blockquote>
              </figure>
            ),
          },
        ]
      : []),
    {
      at: [0.88, 9],
      node: (
        <figure className="stage-copy stage-quote">
          <blockquote>
            <p>{founderNote.text}</p>
          </blockquote>
          <figcaption>{founderNote.name}</figcaption>
          <div className="stage-actions">
            <TextLink href="/mission#book">Read the Book</TextLink>
            <TextLink href="/contact">Get in Touch</TextLink>
          </div>
        </figure>
      ),
    },
  ];

  return (
    <>
      <ScrollStage
        scene="team"
        sceneProps={{}}
        height={620}
        autoplay={{ key: "xpc-team-intro", seconds: 20, skipTo: "#founder" }}
        intro={
          <>
            <h1>Our Founder</h1>
            <p className="lead">The person behind Xponential Capital, and the book that set out its purpose.</p>
            <p className="scroll-hint">Scroll to begin</p>
          </>
        }
        chapters={chapters}
      />

      <section id="founder" className="section" aria-labelledby="founder-heading">
        <div className="wrap feature">
          <div>
            {hasPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={founder.photo} alt={`Portrait of ${founder.name}`} className="portrait" width={440} height={587} />
            ) : (
              <div className="portrait-fallback" aria-hidden="true">
                TE
              </div>
            )}
          </div>
          <div className="feature-body">
            <h2 id="founder-heading">{founder.name}</h2>
            <p style={{ color: "var(--gold)", marginTop: "-0.6rem" }}>{founder.role}</p>
            <p>
              Founder of Xponential Capital and author of {book.title}.
            </p>
            <div className="actions">
              <Link href="/mission#book" className="button">
                See the Book
              </Link>
              <Link href="/contact" className="button">
                Get in Touch
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
