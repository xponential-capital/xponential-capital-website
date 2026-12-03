"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

/** A live, scaled-down view of the public page beside the editor. */
export function Preview({ path, title, reloadKey }: { path: string; title: string; reloadKey: number }) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [manual, setManual] = useState(0);
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const ro = new ResizeObserver(() => el.style.setProperty("--s", String(el.clientWidth / 1280)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [device]);
  return (
    <aside className="preview" aria-label={`Preview of ${title}`}>
      <div className="preview-bar">
        <span className="preview-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="preview-url">{path}</span>
        <div className="seg small">
          <button type="button" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")} aria-label="Desktop preview">
            <Icon name="desktop" size={16} />
          </button>
          <button type="button" aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")} aria-label="Phone preview">
            <Icon name="mobile" size={16} />
          </button>
        </div>
        <button type="button" className="icon-btn" onClick={() => setManual((m) => m + 1)} aria-label="Reload preview">
          <Icon name="refresh" size={16} />
        </button>
      </div>
      <div ref={frame} className={`preview-frame ${device}`}>
        <iframe key={`${reloadKey}-${manual}`} src={path} title={`${title} preview`} loading="lazy" />
      </div>
      <p className="adm-muted small">Shows the live page. After publishing, changes appear here once the site has updated.</p>
    </aside>
  );
}
