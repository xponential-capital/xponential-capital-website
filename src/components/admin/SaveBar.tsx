"use client";

import { useEffect } from "react";
import { Icon } from "./Icon";

export type SaveState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved"; mode: string }
  | { kind: "error"; message: string };

export function SaveBar({
  dirty,
  state,
  onSave,
  onDiscard,
  viewHref,
  saveLabel = "Publish changes",
  extra,
}: {
  dirty: boolean;
  state: SaveState;
  onSave: () => void;
  onDiscard?: () => void;
  viewHref?: string;
  saveLabel?: string;
  extra?: React.ReactNode;
}) {
  // Warn before leaving with unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  return (
    <div className={`savebar ${dirty ? "is-dirty" : ""}`} role="region" aria-label="Save">
      <p className="savebar-status" role="status" aria-live="polite">
        {state.kind === "saving" && "Publishing…"}
        {state.kind === "error" && <span className="adm-error">{state.message}</span>}
        {state.kind === "saved" && (
          <span className="ok">
            <Icon name="check" size={16} />
            {state.mode === "github" ? "Published. Your site updates in about a minute." : "Published."}
          </span>
        )}
        {state.kind === "idle" && (dirty ? "You have unpublished changes." : "Everything is published.")}
      </p>
      <div className="savebar-actions">
        {extra}
        {viewHref && (
          <a href={viewHref} target="_blank" rel="noreferrer" className="adm-btn adm-btn-ghost">
            <Icon name="external" size={16} /> View page
          </a>
        )}
        {onDiscard && dirty && (
          <button type="button" className="adm-btn adm-btn-ghost" onClick={onDiscard}>
            Discard
          </button>
        )}
        <button type="button" className="adm-btn adm-btn-primary" onClick={onSave} disabled={!dirty || state.kind === "saving"}>
          {saveLabel}
        </button>
      </div>
    </div>
  );
}
