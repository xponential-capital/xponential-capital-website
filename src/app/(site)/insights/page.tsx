import type { Metadata } from "next";
import { TextLink } from "@/components/HomeJourney";
import { HubCards } from "@/components/HubCards";
import { ScrollStage, type Chapter } from "@/components/ScrollStage";
import { articleRows, reportCards } from "@/lib/listings";
import { areaWindow } from "@/lib/stage";
import { areas } from "@/lib/site";

export const metadata: Metadata = {
  title: "Areas & Insights",
  description: "Our areas of interest, with reports, market views, sector notes and letters from Xponential Capital.",
  alternates: { types: { "application/rss+xml": "/insights/rss.xml" } },
};

const plural = (n: number, one: string, many: string) => (n === 0 ? "Coming soon" : `${n} ${n === 1 ? one : many}`);

// A short film through the six areas, ending on three ways in:
// Areas of Interest, Reports and Articles, each its own page.
export default function InsightsPage() {
  const nReports = reportCards().length;
  const nArticles = articleRows().length;

  const chapters: Chapter[] = [
    ...areas.map((a, i) => ({
      at: areaWindow(i + 1, areas.length),
      node: (
        <div className="stage-copy">
          <p className="story-label">{`${i + 1} of ${areas.length}`}</p>
          <h2>{a.name}</h2>
          <p className="stage-lead">{a.summary}</p>
          {a.thesis[0] && <p>{a.thesis[0]}</p>}
          <TextLink href={`/areas/${a.slug}`}>{`Explore ${a.name}`}</TextLink>
        </div>
      ),
    })),
    {
      at: areaWindow(areas.length + 1, areas.length),
      node: (
        <div className="stage-hub">
          <h2>Where to Next</h2>
          <HubCards
            cards={[
              {
                href: "/areas",
                title: "Areas of Interest",
                body: "The six frontiers we follow, our thesis for each and the companies on our radar.",
                count: plural(areas.length, "area", "areas"),
                images: areas.map((a) => a.image),
              },
              {
                href: "/reports",
                title: "Reports",
                body: "Quarterly, half-yearly and annual reports on the portfolio and markets.",
                count: plural(nReports, "report", "reports"),
                motif: "curve",
              },
              {
                href: "/articles",
                title: "Articles",
                body: "Notes on the companies and sectors we follow, and ideas we would like to see built.",
                count: plural(nArticles, "article", "articles"),
                motif: "lines",
              },
            ]}
          />
        </div>
      ),
    },
  ];

  return (
    <ScrollStage
      scene="areas"
      sceneProps={{ images: areas.map((a) => a.image) }}
      height={(areas.length + 2) * 80}
      className="stage-insights"
      autoplay={{ key: "xpc-insights-intro", seconds: 22, skipTo: "end" }}
      intro={
        <>
          <h1>Areas &amp; Insights</h1>
          <p className="lead">
            The six frontiers we follow, our quarterly and annual reports, views on the market, notes on each sector,
            and letters from the founder.
          </p>
          <nav className="jump" aria-label="Go to">
            <a href="/areas">Areas of Interest</a>
            <a href="/reports">Reports</a>
            <a href="/articles">Articles</a>
          </nav>
          <p className="scroll-hint">Scroll to tour the six areas</p>
        </>
      }
      chapters={chapters}
    />
  );
}
