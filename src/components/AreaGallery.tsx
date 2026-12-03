import Link from "next/link";
import { bgImage } from "@/lib/site";

type Props = { areas: { slug: string; name: string; image: string }[]; bleed?: boolean };

/**
 * Six tall image panels side by side, as on the original site.
 * The panel under the pointer (or keyboard focus) widens; click opens the area.
 */
export function AreaGallery({ areas, bleed = true }: Props) {
  return (
    <ul className={bleed ? "gallery gallery-bleed" : "gallery"}>
      {areas.map((a) => (
        <li key={a.slug}>
          <Link href={`/areas/${a.slug}`} className="gallery-item">
            <span
              className="gallery-img"
              style={{ backgroundImage: bgImage(a.image) }}
              aria-hidden="true"
            />
            <span className="gallery-label">{a.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
