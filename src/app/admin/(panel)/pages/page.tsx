import Link from "next/link";
import { adminPages } from "@/lib/admin/pages";
import { Icon } from "@/components/admin/Icon";

export const metadata = { title: "Pages" };

export default function PagesIndex() {
  return (
    <div>
      <header className="adm-head">
        <div>
          <h1>Pages</h1>
          <p className="adm-muted">Choose a page to edit its words and pictures.</p>
        </div>
      </header>
      <ul className="page-grid">
        {adminPages.map((p) => (
          <li key={p.key}>
            <Link href={p.editHref} className="page-card">
              <span className="page-card-pic">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.thumb} alt="" loading="lazy" />
                <span className="page-card-edit">
                  <Icon name="edit" size={16} /> Edit
                </span>
              </span>
              <span className="page-card-body">
                <span className="page-card-title">{p.label}</span>
                <span className="adm-muted small">{p.blurb}</span>
                <span className="page-card-path">{p.path}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
