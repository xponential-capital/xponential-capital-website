import Link from "next/link";
import { Logo } from "./Logo";
import { areas, book, disclaimer, nav, site } from "@/lib/site";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Logo className="footer-logo" />
          <p>
            {site.tagline} {site.subtagline}
          </p>
        </div>
        <nav aria-label="Footer">
          <h2 className="footer-heading">Firm</h2>
          <ul>
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Areas of Interest">
          <h2 className="footer-heading">Areas</h2>
          <ul>
            {areas.map((a) => (
              <li key={a.slug}>
                <Link href={`/areas/${a.slug}`}>{a.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="footer-heading">Read</h2>
          <p>
            <a href={book.amazonUrl} target="_blank" rel="noopener noreferrer">
              {book.title} on Amazon
            </a>
          </p>
        </div>
      </div>
      <div className="wrap footer-base">
        <p className="disclaimer">{disclaimer}</p>
        <p>
          © {year} {site.name}. {site.location}.
        </p>
      </div>
    </footer>
  );
}
