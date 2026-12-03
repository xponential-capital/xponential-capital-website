"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { nav } from "@/lib/site";

// Every page sits in one row along the top. On narrow screens the row moves
// under the logo and can be swiped sideways.
export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="wrap header-inner">
        <Link href="/" className="header-logo" aria-label="Xponential Capital home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="header-nav">
          <ul>
            {nav.map((n) => {
              const active = n.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
              return (
                <li key={n.href}>
                  <Link href={n.href} className={`header-link ${active ? "active" : ""}`} aria-current={active ? "page" : undefined}>
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
