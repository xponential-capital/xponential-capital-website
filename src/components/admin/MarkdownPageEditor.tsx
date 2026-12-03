"use client";

import { useState } from "react";
import { MarkdownEditor } from "./MarkdownEditor";
import { SaveBar, type SaveState } from "./SaveBar";

// Splits the front matter (title, summary) from the body so both can be edited plainly.
function split(raw: string) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { title: "", summary: "", body: raw };
  const get = (k: string) => (m[1].match(new RegExp(`^${k}:\\s*(.*)$`, "m"))?.[1] ?? "").replace(/^["']|["']$/g, "");
  return { title: get("title"), summary: get("summary"), body: m[2].replace(/^\n+/, "") };
}
const q = (s: string) => JSON.stringify(s);

export function MarkdownPageEditor({ initial, title: pageTitle }: { initial: string; title: string }) {
  const start = split(initial);
  const [title, setTitle] = useState(start.title || pageTitle);
  const [summary, setSummary] = useState(start.summary);
  const [body, setBody] = useState(start.body);
  const [dirty, setDirty] = useState(false);
  const [state, setState] = useState<SaveState>({ kind: "idle" });
  const touch = () => {
    setDirty(true);
    setState({ kind: "idle" });
  };

  async function save() {
    setState({ kind: "saving" });
    const markdown = `---\ntitle: ${q(title)}\nsummary: ${q(summary)}\n---\n\n${body.trim()}\n`;
    const res = await fetch("/api/admin/philosophy", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ markdown }) });
    const j = (await res.json().catch(() => ({}))) as { error?: string; mode?: string };
    if (!res.ok) return setState({ kind: "error", message: j.error ?? "Saving failed." });
    setDirty(false);
    setState({ kind: "saved", mode: j.mode ?? "local" });
  }

  return (
    <div className="editor-wide">
      <section className="card">
        <div className="field-row">
          <label className="field-label" htmlFor="ph-title">Page title</label>
          <input id="ph-title" className="adm-input" value={title} onChange={(e) => { setTitle(e.target.value); touch(); }} />
        </div>
        <div className="field-row">
          <label className="field-label" htmlFor="ph-summary">Line under the title</label>
          <input id="ph-summary" className="adm-input" value={summary} onChange={(e) => { setSummary(e.target.value); touch(); }} />
        </div>
      </section>
      <section className="card">
        <h2 className="card-title">Page Text</h2>
        <p className="adm-muted small">Each heading becomes an entry in the page's contents list. Replace the "Prompt:" boxes with your own words.</p>
        <MarkdownEditor value={body} onChange={(v) => { setBody(v); touch(); }} label="Philosophy page text" />
      </section>
      <SaveBar dirty={dirty} state={state} onSave={save} viewHref="/mission#philosophy" />
    </div>
  );
}
