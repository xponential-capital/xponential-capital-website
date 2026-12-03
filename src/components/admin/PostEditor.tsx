"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon, type IconName } from "./Icon";
import { MarkdownEditor } from "./MarkdownEditor";
import { SaveBar, type SaveState } from "./SaveBar";

type Post = { slug: string; title: string; date: string; type: string; sectors: string[]; summary: string; draft: boolean; body: string; cadence: string; period: string; pdf: string };

const TYPES: { value: string; label: string; icon: IconName; help: string }[] = [
  { value: "market-view", label: "Market View", icon: "chart", help: "Your read on the wider market" },
  { value: "sector-note", label: "Sector Note", icon: "note", help: "A deep dive on one area" },
  { value: "letter", label: "Letter", icon: "letter", help: "A note from the founder" },
  { value: "report", label: "Report", icon: "book", help: "Quarterly, half-yearly or annual" },
];

const CADENCES = [
  { value: "quarterly", label: "Quarterly", example: "Q3 2026" },
  { value: "half-yearly", label: "Half-Yearly", example: "H1 2026" },
  { value: "annual", label: "Annual", example: "FY2026" },
  { value: "special", label: "Special", example: "November 2026" },
];

const slugify = (s: string) => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 80);

export function PostEditor({ initial, isNew, areas }: { initial: Post; isNew: boolean; areas: { slug: string; name: string; image: string }[] }) {
  const router = useRouter();
  const [p, setP] = useState<Post>(initial);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [dirty, setDirty] = useState(isNew);
  const [state, setState] = useState<SaveState>({ kind: "idle" });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState("");

  async function uploadPdf(file: File) {
    setPdfBusy(true);
    setPdfError("");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("name", p.slug || slugify(p.title) || "report");
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const j = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    setPdfBusy(false);
    if (!res.ok || !j.url) return setPdfError(j.error ?? "Upload failed. Try again.");
    set("pdf", j.url);
  }

  const set = <K extends keyof Post>(k: K, v: Post[K]) => {
    setP((prev) => {
      const next = { ...prev, [k]: v };
      if (k === "title" && !slugTouched) next.slug = slugify(String(v));
      return next;
    });
    setDirty(true);
    setState({ kind: "idle" });
  };

  async function save() {
    if (!p.title.trim()) return setState({ kind: "error", message: "Give the post a title first." });
    setState({ kind: "saving" });
    const res = await fetch("/api/admin/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...p, originalSlug: isNew ? undefined : initial.slug }),
    });
    const j = (await res.json().catch(() => ({}))) as { error?: string; slug?: string; mode?: string };
    if (!res.ok) return setState({ kind: "error", message: j.error ?? "Saving failed." });
    setDirty(false);
    setState({ kind: "saved", mode: j.mode ?? "local" });
    if (j.slug && (isNew || j.slug !== initial.slug)) router.replace(`/admin/insights/${j.slug}`);
    else router.refresh();
  }

  async function remove() {
    const res = await fetch(`/api/admin/posts?slug=${encodeURIComponent(initial.slug)}`, { method: "DELETE" });
    if (res.ok) router.replace("/admin/insights");
    else setState({ kind: "error", message: "Deleting failed. Try again." });
  }

  return (
    <div className="editor-wide">
      <section className="card post-meta-card">
        <div className="field-row">
          <label className="field-label" htmlFor="post-title">Title</label>
          <input id="post-title" className="adm-input adm-input-lg" value={p.title} placeholder="What we look for in fintech" onChange={(e) => set("title", e.target.value)} />
        </div>
        <div className="grid-2">
          <div className="field-row">
            <label className="field-label" htmlFor="post-slug">Web address</label>
            <div className="prefix-input">
              <span>/insights/</span>
              <input id="post-slug" className="adm-input" value={p.slug} onChange={(e) => { setSlugTouched(true); set("slug", slugify(e.target.value)); }} />
            </div>
          </div>
          <div className="field-row">
            <label className="field-label" htmlFor="post-date">Publish date</label>
            <input id="post-date" type="date" className="adm-input" value={p.date} onChange={(e) => set("date", e.target.value)} />
          </div>
        </div>

        <fieldset className="field-row">
          <legend className="field-label">Type</legend>
          <div className="type-pick">
            {TYPES.map((t) => (
              <button key={t.value} type="button" aria-pressed={p.type === t.value} onClick={() => set("type", t.value)}>
                <Icon name={t.icon} size={26} />
                <strong>{t.label}</strong>
                <span>{t.help}</span>
              </button>
            ))}
          </div>
        </fieldset>

        {p.type === "report" && (
          <div className="report-fields">
            <fieldset className="field-row">
              <legend className="field-label">Report period</legend>
              <div className="seg cadence-pick" role="group" aria-label="How often">
                {CADENCES.map((c) => (
                  <button key={c.value} type="button" aria-pressed={p.cadence === c.value} onClick={() => set("cadence", c.value)}>
                    {c.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="grid-2">
              <div className="field-row">
                <label className="field-label" htmlFor="post-period">Period shown on the cover</label>
                <input
                  id="post-period"
                  className="adm-input"
                  value={p.period}
                  placeholder={CADENCES.find((c) => c.value === p.cadence)?.example}
                  onChange={(e) => set("period", e.target.value)}
                />
              </div>
              <div className="field-row">
                <span className="field-label">PDF (optional)</span>
                {p.pdf ? (
                  <div className="toggle-row">
                    <a href={p.pdf} target="_blank" rel="noreferrer" className="adm-link">
                      <Icon name="book" size={16} /> {p.pdf.split("/").pop()}
                    </a>
                    <button type="button" className="adm-btn adm-btn-ghost" onClick={() => set("pdf", "")}>
                      Remove
                    </button>
                  </div>
                ) : (
                  <label className="adm-btn" style={{ justifySelf: "start" }}>
                    <Icon name="upload" size={16} /> {pdfBusy ? "Uploading…" : "Upload PDF"}
                    <input type="file" accept="application/pdf" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadPdf(f); e.target.value = ""; }} />
                  </label>
                )}
                {pdfError && <p className="adm-error">{pdfError}</p>}
                <p className="adm-muted small">Readers can download it from the report page. Up to 4 MB.</p>
              </div>
            </div>
          </div>
        )}

        <fieldset className="field-row">
          <legend className="field-label">Sectors</legend>
          <p className="adm-muted small">The post also appears on these area pages.</p>
          <div className="sector-pick">
            {areas.map((a) => {
              const on = p.sectors.includes(a.slug);
              return (
                <button
                  key={a.slug}
                  type="button"
                  aria-pressed={on}
                  style={{ backgroundImage: `url(${a.image})` }}
                  onClick={() => set("sectors", on ? p.sectors.filter((s) => s !== a.slug) : [...p.sectors, a.slug])}
                >
                  <span>{a.name}</span>
                  {on && <Icon name="check" size={18} />}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="field-row">
          <label className="field-label" htmlFor="post-summary">Summary</label>
          <p className="adm-muted small">One or two sentences, shown on cards and in Google.</p>
          <textarea id="post-summary" className="adm-input" rows={2} value={p.summary} onChange={(e) => set("summary", e.target.value)} />
        </div>

        <div className="field-row">
          <span className="field-label">Visibility</span>
          <div className="toggle-row">
            <button type="button" className="toggle" role="switch" aria-checked={!p.draft} onClick={() => set("draft", !p.draft)}>
              <span />
            </button>
            <span>{p.draft ? "Draft: only visible here in the admin" : "Published: visible on the website"}</span>
          </div>
        </div>
      </section>

      <section className="card">
        <h2 className="card-title">Post</h2>
        <MarkdownEditor value={p.body} onChange={(v) => set("body", v)} label="Post text" />
      </section>

      {!isNew && (
        <section className="card danger">
          {confirmDelete ? (
            <div className="toggle-row">
              <span>Delete “{initial.title}”? This removes it from the website.</span>
              <button type="button" className="adm-btn adm-btn-danger" onClick={remove}>
                <Icon name="trash" size={16} /> Delete post
              </button>
              <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setConfirmDelete(false)}>
                Keep it
              </button>
            </div>
          ) : (
            <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setConfirmDelete(true)}>
              <Icon name="trash" size={16} /> Delete this post
            </button>
          )}
        </section>
      )}

      <SaveBar
        dirty={dirty}
        state={state}
        onSave={save}
        saveLabel={p.draft ? "Save draft" : "Publish"}
        viewHref={!isNew && !p.draft ? `/insights/${initial.slug}` : undefined}
      />
    </div>
  );
}
