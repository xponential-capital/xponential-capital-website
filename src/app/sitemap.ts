import type { MetadataRoute } from "next";
import { areas, site } from "@/lib/site";
import { getPosts } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/mission", "/team", "/contact", "/insights", "/areas", "/reports", "/articles", ...areas.map((a) => `/areas/${a.slug}`), ...getPosts().filter((p) => !p.draft).map((p) => `/insights/${p.slug}`)];
  return paths.map((p) => ({ url: `${site.url}${p}`, lastModified: new Date() }));
}
