import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";
import { Dashboard } from "@/components/admin/Dashboard";
import { getSummary } from "@/lib/analytics/summary";
import { describePage } from "@/lib/admin/pages";
import { areas } from "@/lib/site";

countries.registerLocale(en);

export const metadata = { title: "Analytics" };

const flag = (code: string) =>
  /^[A-Z]{2}$/.test(code) ? String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)) : "🌐";

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const { range } = await searchParams;
  const days = [7, 30, 90].includes(Number(range)) ? Number(range) : 30;
  const s = await getSummary(days);

  const areaViews = areas.map((a) => ({
    slug: a.slug,
    name: a.name,
    image: a.image,
    views: s.pages.find((p) => p.path === `/areas/${a.slug}`)?.views ?? 0,
  }));

  return (
    <Dashboard
      summary={s}
      pages={s.pages.map((p) => ({ ...p, ...describePage(p.path) }))}
      countries={s.countries.map((c) => ({
        ...c,
        name: countries.getName(c.code, "en", { select: "alias" }) ?? c.code,
        numeric: countries.alpha2ToNumeric(c.code) ?? "",
        flag: flag(c.code),
      }))}
      areaViews={areaViews}
    />
  );
}
