"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Sends one anonymous page-view per page to /api/track. No cookies, no personal data. */
export function Tracker() {
  const pathname = usePathname();
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname === last.current) return;
    if (navigator.doNotTrack === "1") return;
    if (window.self !== window.top) return; // admin previews don't count
    const firstView = last.current === null;
    last.current = pathname;
    const body = JSON.stringify({
      p: pathname,
      // Only the first page of a visit carries the external referrer.
      r: firstView ? document.referrer : "",
      w: window.innerWidth,
    });
    try {
      if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }))) {
        fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } });
      }
    } catch {
      /* analytics must never break the page */
    }
  }, [pathname]);

  return null;
}
