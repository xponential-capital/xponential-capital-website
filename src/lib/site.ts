// Site wording and images live in content/site.json, which the admin edits.
// This module gives the rest of the code typed access to it.

import data from "../../content/site.json";

export type Company = { name: string; url: string };

export type Area = {
  slug: string;
  name: string;
  summary: string;
  thesis: string[];
  companies: Company[];
  image: string;
};

/** date: "2019", "2023-11" and so on. Leave it blank for "Today", and on the last milestone for "Tomorrow". */
export type Milestone = { label: string; date?: string; title: string; body: string };

export type SiteContent = {
  site: {
    name: string;
    tagline: string;
    subtagline: string;
    founded: number;
    location: string;
    description: string;
  };
  quote: { text: string; author: string };
  mission: { lead: string; paragraphs: string[]; principles: { icon?: string; title: string; body: string }[] };
  story: { heading: string; intro: string; milestones: Milestone[] };
  areas: Area[];
  founderNote: { text: string; name: string; role: string };
  founder: { name: string; role: string; bio: string[]; photo: string };
  book: { title: string; author: string; amazonUrl: string; cover: string; excerpt: string[] };
  disclaimer: string;
  contact: { heading: string; intro: string; body: string };
};

const content = data as SiteContent;

export const site = {
  ...content.site,
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://xponential-capital.vercel.app",
};

// The top bar shows every page. Mission holds the story, philosophy and book;
// Areas & Insights holds the areas of interest, reports and articles.
export const nav = [
  { href: "/mission", label: "Mission", match: ["/mission"] },
  { href: "/insights", label: "Areas & Insights", match: ["/insights", "/areas", "/reports", "/articles"] },
  { href: "/team", label: "Team", match: ["/team"] },
  { href: "/contact", label: "Contact", match: ["/contact"] },
];

export const quote = content.quote;
export const mission = content.mission;
export const story = content.story;
export const areas = content.areas;
export const founderNote = content.founderNote;
export const founder = content.founder;
export const book = content.book;
export const disclaimer = content.disclaimer;
export const contact = content.contact;

/**
 * The area photos live in public/images/areas/photos/ (downloaded by
 * `npm run fetch-images`). If one is missing, show the drawn image beside it.
 */
export function fallbackImage(src: string) {
  if (src.includes("/areas/photos/")) return src.replace("/areas/photos/", "/areas/");
  // Photos linked from Unsplash fall back to the drawn image for that area.
  const area = content.areas.find((a) => a.image === src);
  return area && /^https?:/.test(src) ? `/images/areas/${area.slug}.jpg` : src;
}

/** CSS background with the fallback layered underneath. */
export function bgImage(src: string) {
  const fb = fallbackImage(src);
  return fb === src ? `url(${src})` : `url(${src}), url(${fb})`;
}
