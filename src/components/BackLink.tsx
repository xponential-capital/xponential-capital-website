import Link from "next/link";

/** "Back to Areas & Insights", with a left arrow in a ring. */
export function BackLink({ href, children = "Back to Areas & Insights", className = "" }: { href: string; children?: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={`back-link ${className}`}>
      <span className="circle-arrow" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 12H5M11 6l-6 6 6 6" />
        </svg>
      </span>
      <span>{children}</span>
    </Link>
  );
}
