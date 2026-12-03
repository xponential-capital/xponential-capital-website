"use client";

import { useRef, useState } from "react";
import type { Field, Section } from "@/lib/admin/schemas";
import { Icon } from "./Icon";
import { ImageField } from "./ImageField";
import { Preview } from "./Preview";
import { SaveBar, type SaveState } from "./SaveBar";

type Values = Record<string, unknown>;
type Obj = Record<string, unknown>;

function AutoText({ value, onChange, rows = 3, id }: { value: string; onChange: (v: string) => void; rows?: number; id?: string }) {
  return (
    <textarea
      id={id}
      className="adm-input"
      rows={Math.max(rows, Math.ceil((value?.length ?? 0) / 80) + 1)}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

function Paragraphs({ value, onChange, label }: { value: string[]; onChange: (v: string[]) => void; label: string }) {
  const list = value ?? [];
  return (
    <div className="list-field">
      {list.map((p, i) => (
        <div key={i} className="list-item">
          <span className="list-num" aria-hidden="true">{i + 1}</span>
          <AutoText value={p} onChange={(v) => onChange(list.map((x, j) => (j === i ? v : x)))} />
          <div className="list-tools">
            <button type="button" aria-label={`Move ${label} ${i + 1} up`} disabled={i === 0} onClick={() => { const n = [...list]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; onChange(n); }}>
              <Icon name="arrowUp" size={16} />
            </button>
            <button type="button" aria-label={`Move ${label} ${i + 1} down`} disabled={i === list.length - 1} onClick={() => { const n = [...list]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; onChange(n); }}>
              <Icon name="arrowDown" size={16} />
            </button>
            <button type="button" aria-label={`Remove ${label} ${i + 1}`} onClick={() => onChange(list.filter((_, j) => j !== i))}>
              <Icon name="trash" size={16} />
            </button>
          </div>
        </div>
      ))}
      <button type="button" className="adm-btn adm-btn-ghost" onClick={() => onChange([...list, ""])}>
        <Icon name="plus" size={16} /> Add paragraph
      </button>
    </div>
  );
}

function Pairs({ field, value, onChange }: { field: Extract<Field, { kind: "pairs" }>; value: Obj[]; onChange: (v: Obj[]) => void }) {
  const list = value ?? [];
  const [ak, al] = field.a;
  const [bk, bl] = field.b;
  return (
    <div className="list-field">
      {list.map((row, i) => (
        <div key={i} className="pair">
          <input className="adm-input" aria-label={`${al} ${i + 1}`} placeholder={al} value={String(row[ak] ?? "")} onChange={(e) => onChange(list.map((r, j) => (j === i ? { ...r, [ak]: e.target.value } : r)))} />
          {field.bKind === "textarea" ? (
            <AutoText value={String(row[bk] ?? "")} rows={2} onChange={(v) => onChange(list.map((r, j) => (j === i ? { ...r, [bk]: v } : r)))} />
          ) : (
            <input className="adm-input" type={field.bKind === "url" ? "url" : "text"} aria-label={`${bl} ${i + 1}`} placeholder={field.bKind === "url" ? "https://example.com" : bl} value={String(row[bk] ?? "")} onChange={(e) => onChange(list.map((r, j) => (j === i ? { ...r, [bk]: e.target.value } : r)))} />
          )}
          <button type="button" className="icon-btn" aria-label={`Remove ${al} ${i + 1}`} onClick={() => onChange(list.filter((_, j) => j !== i))}>
            <Icon name="trash" size={16} />
          </button>
        </div>
      ))}
      <button type="button" className="adm-btn adm-btn-ghost" onClick={() => onChange([...list, { [ak]: "", [bk]: "" }])}>
        <Icon name="plus" size={16} /> Add {al.toLowerCase()}
      </button>
    </div>
  );
}

function FieldInput({ field, value, onChange, idPrefix }: { field: Field; value: unknown; onChange: (v: unknown) => void; idPrefix: string }) {
  const id = `${idPrefix}-${field.key}`;
  return (
    <div className={`field-row field-${field.kind}`}>
      <label htmlFor={id} className="field-label">
        {field.label}
      </label>
      {field.help && <p className="adm-muted small">{field.help}</p>}
      {field.kind === "text" && <input id={id} className="adm-input" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />}
      {field.kind === "url" && <input id={id} type="url" className="adm-input" placeholder="https://" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />}
      {field.kind === "textarea" && <AutoText id={id} value={String(value ?? "")} onChange={onChange} />}
      {field.kind === "paragraphs" && <Paragraphs value={value as string[]} onChange={onChange} label={field.label.toLowerCase()} />}
      {field.kind === "pairs" && <Pairs field={field} value={value as Obj[]} onChange={onChange} />}
      {field.kind === "image" && <ImageField id={id} value={String(value ?? "")} onChange={onChange} shape={field.shape} />}
    </div>
  );
}

export function ContentEditor({ title, path, sections, initial }: { title: string; path: string; sections: Section[]; initial: Values }) {
  const [values, setValues] = useState<Values>(initial);
  const [dirty, setDirty] = useState<Set<string>>(new Set());
  const [state, setState] = useState<SaveState>({ kind: "idle" });
  const [openCard, setOpenCard] = useState<number | null>(0);
  const [previewKey, setPreviewKey] = useState(0);
  const saved = useRef(initial);

  const set = (section: string, v: unknown) => {
    setValues((prev) => ({ ...prev, [section]: v }));
    setDirty((d) => new Set(d).add(section));
    setState({ kind: "idle" });
  };

  async function save() {
    setState({ kind: "saving" });
    let mode = "local";
    for (const section of dirty) {
      const res = await fetch("/api/admin/site", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, value: values[section] }),
      });
      const j = (await res.json().catch(() => ({}))) as { error?: string; mode?: string };
      if (!res.ok) {
        setState({ kind: "error", message: j.error ?? "Saving failed. Try again." });
        return;
      }
      mode = j.mode ?? mode;
    }
    saved.current = values;
    setDirty(new Set());
    setState({ kind: "saved", mode });
    setTimeout(() => setPreviewKey((k) => k + 1), mode === "local" ? 600 : 0);
  }

  return (
    <div className="editor">
      <div className="editor-form">
        {sections.map((sec) => {
          const v = values[sec.section];
          return (
            <section key={sec.section + sec.title} className="card">
              <h2 className="card-title">{sec.title}</h2>
              {sec.help && <p className="adm-muted small">{sec.help}</p>}

              {sec.scalar && <AutoText value={String(v ?? "")} onChange={(nv) => set(sec.section, nv)} rows={4} />}

              {sec.fields?.map((f) => (
                <FieldInput
                  key={f.key}
                  idPrefix={sec.section}
                  field={f}
                  value={(v as Obj)?.[f.key]}
                  onChange={(nv) => set(sec.section, { ...(v as Obj), [f.key]: nv })}
                />
              ))}

              {sec.cards &&
                (() => {
                  const cards = sec.cards;
                  // A list can be the section's value itself, or a list inside it (listKey).
                  const list = ((cards.listKey ? (v as Obj)?.[cards.listKey] : v) ?? []) as Obj[];
                  const setList = (next: Obj[]) => set(sec.section, cards.listKey ? { ...(v as Obj), [cards.listKey]: next } : next);
                  return (
                    <ul className="cards-field">
                      {list.map((card, i) => {
                        const open = openCard === i;
                        return (
                          <li key={String(card.slug ?? i)} className={open ? "cardf open" : "cardf"}>
                            <button type="button" className="cardf-head" aria-expanded={open} onClick={() => setOpenCard(open ? null : i)}>
                              {cards.imageKey ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={String(card[cards.imageKey] ?? "")} alt="" />
                              ) : (
                                <span className="cardf-num">{i + 1}</span>
                              )}
                              <span>{String(card[cards.titleKey] ?? "")}</span>
                              <Icon name={open ? "arrowUp" : "arrowDown"} size={18} />
                            </button>
                            {open && (
                              <div className="cardf-body">
                                {cards.fields.map((f) => (
                                  <FieldInput
                                    key={f.key}
                                    idPrefix={`${sec.section}-${i}`}
                                    field={f}
                                    value={card[f.key]}
                                    onChange={(nv) => setList(list.map((c, j) => (j === i ? { ...c, [f.key]: nv } : c)))}
                                  />
                                ))}
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  );
                })()}
            </section>
          );
        })}
      </div>
      <Preview path={path} title={title} reloadKey={previewKey} />
      <SaveBar dirty={dirty.size > 0} state={state} onSave={save} onDiscard={() => { setValues(saved.current); setDirty(new Set()); }} viewHref={path} />
    </div>
  );
}
