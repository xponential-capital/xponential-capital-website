import Link from "next/link";
import { notFound } from "next/navigation";
import matter from "gray-matter";
import { pageSchemas } from "@/lib/admin/schemas";
import { readText } from "@/lib/admin/storage";
import { ContentEditor } from "@/components/admin/ContentEditor";
import { MarkdownPageEditor } from "@/components/admin/MarkdownPageEditor";
import { Icon } from "@/components/admin/Icon";

export default async function EditPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;

  if (page === "philosophy") {
    const raw = await readText("content/philosophy.md");
    const { data } = matter(raw);
    return (
      <div>
        <Back />
        <header className="adm-head">
          <h1>Philosophy</h1>
        </header>
        <MarkdownPageEditor initial={raw} title={String(data.title ?? "Philosophy")} />
      </div>
    );
  }

  const schema = pageSchemas[page];
  if (!schema) notFound();
  const content = JSON.parse(await readText("content/site.json"));
  const initial = Object.fromEntries(schema.sections.map((s) => [s.section, content[s.section]]));

  return (
    <div>
      <Back />
      <header className="adm-head">
        <h1>{schema.title}</h1>
      </header>
      <ContentEditor title={schema.title} path={schema.path} sections={schema.sections} initial={initial} />
    </div>
  );
}

function Back() {
  return (
    <Link href="/admin/pages" className="adm-back">
      <Icon name="arrowUp" size={16} className="rot-left" /> All pages
    </Link>
  );
}
