import { Fragment } from "react";

/** Renders text where **phrases** are picked out in gold. */
export function GoldText({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return (
    <>
      {parts.map((p, i) => (i % 2 ? <strong key={i} className="gold-text">{p}</strong> : <Fragment key={i}>{p}</Fragment>))}
    </>
  );
}
