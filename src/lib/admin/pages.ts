import { areas } from "@/lib/site";
import { getPosts } from "@/lib/content";

// The site's pages as the admin shows them: name, picture and where to edit.

export type AdminPage = { key: string; label: string; path: string; thumb: string; editHref: string; blurb: string };

export const adminPages: AdminPage[] = [
  { key: "home", label: "Home", path: "/", thumb: "/admin/thumbs/home.jpg", editHref: "/admin/pages/home", blurb: "Tagline, founder's note, quote and disclaimer" },
  { key: "mission", label: "Mission: Story and Mission", path: "/mission", thumb: "/admin/thumbs/mission.jpg", editHref: "/admin/pages/mission", blurb: "The scrolling story, mission statement and how we invest" },
  { key: "philosophy", label: "Mission: Philosophy", path: "/mission#philosophy", thumb: "/admin/thumbs/philosophy.jpg", editHref: "/admin/pages/philosophy", blurb: "Your investment philosophy, in long form" },
  { key: "team", label: "Team", path: "/team", thumb: "/admin/thumbs/team.jpg", editHref: "/admin/pages/team", blurb: "Founder bio and portrait" },
  { key: "book", label: "Mission: The Book", path: "/mission#book", thumb: "/admin/thumbs/book.jpg", editHref: "/admin/pages/book", blurb: "Castles in the Air: cover, excerpt and link" },
  { key: "contact", label: "Contact", path: "/contact", thumb: "/admin/thumbs/contact.jpg", editHref: "/admin/pages/contact", blurb: "Contact page wording" },
  { key: "areas", label: "Areas & Insights: Areas", path: "/insights#areas", thumb: "/admin/thumbs/areas.jpg", editHref: "/admin/pages/areas", blurb: "Six areas: images, theses and companies" },
  { key: "insights", label: "Areas & Insights: Posts", path: "/insights", thumb: "/admin/thumbs/insights.jpg", editHref: "/admin/insights", blurb: "Reports, market views, sector notes and letters" },
];

/** Friendly name and picture for a tracked path. */
export function describePage(path: string): { label: string; thumb: string } {
  // Pages merged into Mission and Areas & Insights in November 2026
  const legacy: Record<string, string> = { "/philosophy": "philosophy", "/book": "book", "/areas": "areas" };
  const page = adminPages.find((p) => p.path === path || p.key === legacy[path]);
  if (page) return { label: page.label, thumb: page.thumb };
  const area = areas.find((a) => path === `/areas/${a.slug}`);
  if (area) return { label: area.name, thumb: area.image };
  if (path.startsWith("/insights/")) {
    const post = getPosts({ includeDrafts: true }).find((p) => path === `/insights/${p.slug}`);
    const img = post?.sectors[0] ? areas.find((a) => a.slug === post.sectors[0])?.image : undefined;
    return { label: post?.title ?? path.replace("/insights/", ""), thumb: img ?? "/admin/thumbs/insights.jpg" };
  }
  return { label: path, thumb: "/admin/thumbs/home.jpg" };
}
