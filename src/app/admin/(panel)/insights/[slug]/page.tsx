import Link from "next/link";
import { notFound } from "next/navigation";
import { parsePost } from "@/lib/content";
import { readText } from "@/lib/admin/storage";
import { areas } from "@/lib/site";
import { PostEditor } from "@/components/admin/PostEditor";
import { Icon } from "@/components/admin/Icon";

export default async function EditPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const isNew = slug === "new";
  let initial = {
    slug: "",
    title: "",
    date: new Date().toISOString().slice(0, 10),
    type: "market-view",
    sectors: [] as string[],
    summary: "",
    draft: true,
    cadence: "quarterly",
    period: "",
    pdf: "",
    body: "Open with the point you want readers to leave with.\n\n## The context\n\n\n## What we think\n\n\n## What would change our mind\n",
  };
  if (!isNew) {
    if (!/^[a-z0-9-]+$/.test(slug)) notFound();
    let raw: string;
    try {
      raw = await readText(`content/insights/${slug}.md`);
    } catch {
      notFound();
    }
    const p = parsePost(raw, slug);
    initial = { slug, title: p.title, date: p.date, type: p.type, sectors: p.sectors, summary: p.summary, draft: p.draft, cadence: p.cadence ?? "quarterly", period: p.period ?? "", pdf: p.pdf ?? "", body: p.body };
  }

  return (
    <div>
      <Link href="/admin/insights" className="adm-back">
        <Icon name="arrowUp" size={16} className="rot-left" /> All posts
      </Link>
      <header className="adm-head">
        <h1>{isNew ? "New Post" : "Edit Post"}</h1>
      </header>
      <PostEditor initial={initial} isNew={isNew} areas={areas.map((a) => ({ slug: a.slug, name: a.name, image: a.image }))} />
    </div>
  );
}
