import { HomeJourney } from "@/components/HomeJourney";
import { areas, founderNote, mission, site } from "@/lib/site";
import { getPosts, postTypes } from "@/lib/content";

export default function Home() {
  const posts = getPosts()
    .slice(0, 3)
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      date: p.date,
      typeLabel: postTypes[p.type].label,
      summary: p.summary,
      readingMinutes: p.readingMinutes,
      draft: p.draft,
    }));

  return (
    <HomeJourney
      tagline={site.tagline}
      subtagline={site.subtagline}
      missionLead={mission.lead}
      note={founderNote}
      principles={mission.principles}
      areas={areas.map((a) => ({ slug: a.slug, name: a.name, image: a.image }))}
      posts={posts}
    />
  );
}
