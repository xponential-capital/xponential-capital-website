"use client";

import { useRef, useState } from "react";
import { Icon } from "./Icon";

type Img = { url: string; size: number };

const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

export function MediaLibrary({ images: initial }: { images: Img[] }) {
  const [images, setImages] = useState<(Img & { local?: string })[]>(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [copied, setCopied] = useState("");
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function upload(files: FileList | File[]) {
    setBusy(true);
    setMsg("");
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const j = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !j.url) {
        setMsg(j.error ?? `Couldn't upload ${file.name}.`);
        continue;
      }
      setImages((prev) => [{ url: j.url!, size: file.size, local: URL.createObjectURL(file) }, ...prev]);
    }
    setBusy(false);
  }

  return (
    <>
      <div
        className={`dropzone ${over ? "over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          if (e.dataTransfer.files.length) upload(e.dataTransfer.files);
        }}
      >
        <Icon name="upload" size={34} />
        <p>
          <strong>Drop images here</strong> or{" "}
          <button type="button" className="adm-link" onClick={() => input.current?.click()}>
            choose files
          </button>
        </p>
        <p className="adm-muted small">JPG, PNG or WebP, up to 4 MB each.</p>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => e.target.files && upload(e.target.files)} />
        {busy && <p role="status">Uploading…</p>}
        {msg && <p className="adm-error">{msg}</p>}
      </div>
      <ul className="lib-grid big">
        {images.map((img) => (
          <li key={img.url} className="lib-item">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.local ?? img.url} alt="" loading="lazy" />
            <div className="lib-meta">
              <span className="lib-name" title={img.url}>{img.url.split("/").pop()}</span>
              <span className="adm-muted small">{kb(img.size)}</span>
              <button
                type="button"
                className="icon-btn"
                aria-label={`Copy address of ${img.url}`}
                onClick={async () => {
                  await navigator.clipboard.writeText(img.url).catch(() => {});
                  setCopied(img.url);
                  setTimeout(() => setCopied(""), 1500);
                }}
              >
                <Icon name={copied === img.url ? "check" : "link"} size={16} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
