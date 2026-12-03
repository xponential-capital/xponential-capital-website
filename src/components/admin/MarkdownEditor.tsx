"use client";

import { marked } from "marked";
import { useMemo, useRef } from "react";
import { Icon, type IconName } from "./Icon";

const tools: { icon: IconName; label: string; wrap?: [string, string]; line?: string }[] = [
  { icon: "heading", label: "Heading", line: "## " },
  { icon: "bold", label: "Bold", wrap: ["**", "**"] },
  { icon: "italic", label: "Italic", wrap: ["*", "*"] },
  { icon: "link", label: "Link", wrap: ["[", "](https://)"] },
  { icon: "quote", label: "Quote", line: "> " },
  { icon: "list", label: "Bullet list", line: "- " },
];

/** Write on the left, see the formatted result on the right. */
export function MarkdownEditor({ value, onChange, label = "Text" }: { value: string; onChange: (v: string) => void; label?: string }) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const html = useMemo(() => marked.parse(value ?? "", { gfm: true }) as string, [value]);

  function apply(t: (typeof tools)[number]) {
    const el = ta.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b } = el;
    let next = value;
    if (t.wrap) {
      next = value.slice(0, a) + t.wrap[0] + value.slice(a, b) + t.wrap[1] + value.slice(b);
    } else if (t.line) {
      const start = value.lastIndexOf("\n", a - 1) + 1;
      next = value.slice(0, start) + t.line + value.slice(start);
    }
    onChange(next);
    requestAnimationFrame(() => el.focus());
  }

  return (
    <div className="md">
      <div className="md-toolbar" role="toolbar" aria-label="Formatting">
        {tools.map((t) => (
          <button key={t.label} type="button" onClick={() => apply(t)} aria-label={t.label} title={t.label}>
            <Icon name={t.icon} size={18} />
          </button>
        ))}
      </div>
      <div className="md-panes">
        <textarea ref={ta} aria-label={label} className="adm-input md-text" value={value} onChange={(e) => onChange(e.target.value)} spellCheck />
        <div className="md-preview article-body" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </div>
  );
}
