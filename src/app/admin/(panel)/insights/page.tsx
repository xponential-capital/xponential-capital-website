import Link from "next/link";
import { getPosts, postTypes, formatDate } from "@/lib/content";
import { areas } from "@/lib/site";
import { Icon, type IconName } from "@/components/admin/Icon";

export const metadata = { title: "Insights" };

const typeIcon: Record<string, IconName> = { "market-view": "chart", "sector-note": "note", letter: "letter", report: "book" };

export default function InsightsAdmin() {
  const posts = getPosts({ includeDrafts: true });
  return (
    <div>
      <header className="adm-head">
        <div>
          <h1>Insights</h1>
          <p className="adm-muted">
            {posts.filter((p) => !p.draft).length} published · {posts.filter((p) => p.draft).length} drafts
          </p>
        </div>
        <Link href="/admin/insights/new" className="adm-btn adm-btn-primary">
          <Icon name="plus" size={16} /> New post
        </Link>
      </header>
      <ul className="post-grid">
        <li>
          <Link href="/admin/insights/new" className="post-tile post-tile-new">
            <Icon name="plus" size={36} />
            <span>Write a new post</span>
          </Link>
        </li>
        {posts.map((p) => {
          const cover = areas.find((a) => a.slug === p.sectors[0])?.image;
          return (
            <li key={p.slug}>
              <Link href={`/admin/insights/${p.slug}`} className="post-tile">
                <span className="post-tile-pic" style={cover ? { backgroundImage: `url(${cover})` } : undefined}>
                  {!cover && <Icon name={typeIcon[p.type]} size={42} />}
                  <span className={`status ${p.draft ? "status-draft" : "status-live"}`}>{p.draft ? "Draft" : "Published"}</span>
                </span>
                <span className="post-tile-body">
                  <span className="post-tile-type">
                    <Icon name={typeIcon[p.type]} size={15} /> {postTypes[p.type].label}
                  </span>
                  <span className="post-tile-title">{p.title}</span>
                  <span className="adm-muted small">
                    {formatDate(p.date)} · {p.readingMinutes} min read
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
