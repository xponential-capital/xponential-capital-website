import { cadences, formatDate, getPosts, postTypes } from "@/lib/content";
import { areas } from "@/lib/site";

// Shapes the posts for the Reports and Articles pages.

export function reportCards() {
  return getPosts()
    .filter((p) => p.type === "report")
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      dateLabel: formatDate(p.date),
      cadence: p.cadence ?? "quarterly",
      cadenceLabel: cadences[p.cadence ?? "quarterly"],
      period: p.period ?? "",
      summary: p.summary,
      pdf: p.pdf,
      draft: p.draft,
    }));
}

export function articleRows() {
  return getPosts()
    .filter((p) => p.type !== "report" && p.type !== "idea")
    .map((p) => ({
      ...p,
      dateLabel: formatDate(p.date),
      typeLabel: postTypes[p.type].label,
      sectorNames: p.sectors.map((s) => areas.find((a) => a.slug === s)?.name ?? s),
    }));
}

export const articleTypes = Object.entries(postTypes)
  .filter(([value]) => value !== "report" && value !== "idea")
  .map(([value, t]) => ({ value, label: t.plural }));

export function ideaCards() {
  return getPosts()
    .filter((p) => p.type === "idea")
    .map((p) => ({ slug: p.slug, title: p.title, summary: p.summary, dateLabel: formatDate(p.date) }));
}
