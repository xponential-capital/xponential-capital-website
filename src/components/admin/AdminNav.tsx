"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon, type IconName } from "./Icon";

const items: { href: string; label: string; icon: IconName }[] = [
  { href: "/admin", label: "Analytics", icon: "dashboard" },
  { href: "/admin/pages", label: "Pages", icon: "pages" },
  { href: "/admin/insights", label: "Insights", icon: "insights" },
  { href: "/admin/media", label: "Images", icon: "media" },
];

export function AdminNav() {
  const path = usePathname();
  const router = useRouter();
  return (
    <nav className="adm-nav" aria-label="Admin">
      <ul>
        {items.map((it) => {
          const active = it.href === "/admin" ? path === "/admin" : path.startsWith(it.href);
          return (
            <li key={it.href}>
              <Link href={it.href} aria-current={active ? "page" : undefined}>
                <Icon name={it.icon} />
                <span>{it.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <ul className="adm-nav-secondary">
        <li>
          <a href="/" target="_blank" rel="noreferrer">
            <Icon name="external" />
            <span>View website</span>
          </a>
        </li>
        <li>
          <button
            type="button"
            onClick={async () => {
              await fetch("/api/admin/logout", { method: "POST" });
              router.replace("/admin/login");
            }}
          >
            <Icon name="logout" />
            <span>Sign out</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
