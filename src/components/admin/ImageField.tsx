"use client";

import { useRef, useState } from "react";
import { Icon } from "./Icon";

type Img = { url: string; size: number };

// Uploaded images aren't on the live site until it redeploys, so remember a local preview.
const localPreviews = new Map<string, string>();

export function ImageField({
  id,
  value,
  onChange,
  shape = "landscape",
}: {
  id: string;
  value: string;
  onChange: (url: string) => void;
  shape?: "portrait" | "landscape" | "book";
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [library, setLibrary] = useState<Img[] | null>(null);
  const [broken, setBroken] = useState(false);
  const src = localPreviews.get(value) ?? value;

  async function upload(file: File) {
    setBusy(true);
    setError("");
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const j = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    setBusy(false);
    if (!res.ok || !j.url) {
      setError(j.error ?? "Upload failed. Try again.");
      return;
    }
    localPreviews.set(j.url, URL.createObjectURL(file));
    setBroken(false);
    onChange(j.url);
  }

  async function openLibrary() {
    const res = await fetch("/api/admin/images");
    const j = (await res.json().catch(() => ({ images: [] }))) as { images: Img[] };
    setLibrary(j.images);
  }

  return (
    <div className={`imgfield ${shape}`}>
      <div
        className="imgfield-pic"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) upload(f);
        }}
      >
        {value && !broken ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" onError={() => setBroken(true)} />
        ) : (
          <span className="imgfield-empty">
            <Icon name="media" size={32} />
            {value ? "Image not found" : "No image yet"}
          </span>
        )}
        {busy && <span className="imgfield-busy">Uploading…</span>}
      </div>
      <div className="imgfield-actions">
        <button type="button" className="adm-btn" onClick={() => input.current?.click()} disabled={busy}>
          <Icon name="upload" size={16} /> Upload new image
        </button>
        <button type="button" className="adm-btn adm-btn-ghost" onClick={openLibrary}>
          <Icon name="grid" size={16} /> Choose from library
        </button>
        <input
          ref={input}
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) upload(f);
            e.target.value = "";
          }}
        />
        <p className="adm-muted small">Or drag an image onto the picture. JPG, PNG or WebP, up to 4 MB.</p>
        {error && <p className="adm-error">{error}</p>}
      </div>

      {library && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Choose an image">
          <div className="modal-card">
            <div className="card-head">
              <h2>Choose an Image</h2>
              <button type="button" className="icon-btn" onClick={() => setLibrary(null)} aria-label="Close">
                <Icon name="close" />
              </button>
            </div>
            <ul className="lib-grid">
              {library.map((img) => (
                <li key={img.url}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(img.url);
                      setBroken(false);
                      setLibrary(null);
                    }}
                    aria-label={`Use ${img.url}`}
                    className={img.url === value ? "selected" : ""}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.url} alt="" loading="lazy" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
