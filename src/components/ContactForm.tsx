"use client";

import { useState, type FormEvent } from "react";

type Status = { kind: "idle" | "sending" | "ok" | "error"; message?: string };

export function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Your message could not be sent.");
      form.reset();
      setStatus({ kind: "ok", message: "Message sent. We will reply by email." });
    } catch (err) {
      setStatus({
        kind: "error",
        message:
          err instanceof Error
            ? `${err.message} Check your connection and try again.`
            : "Your message could not be sent. Try again.",
      });
    }
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate={false}>
      <div className="field">
        <label htmlFor="firstName">First name</label>
        <input id="firstName" name="firstName" autoComplete="given-name" required maxLength={80} />
      </div>
      <div className="field">
        <label htmlFor="lastName">Last name</label>
        <input id="lastName" name="lastName" autoComplete="family-name" maxLength={80} />
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required maxLength={160} />
      </div>
      <div className="field">
        <label htmlFor="phone">Phone (optional)</label>
        <input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={40} />
      </div>
      <div className="field field-full">
        <label htmlFor="message">Message</label>
        <textarea id="message" name="message" required maxLength={5000} />
      </div>
      <div className="hp" aria-hidden="true">
        <label htmlFor="company">Leave this field empty</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="field-full">
        <button type="submit" className="button button-solid" disabled={status.kind === "sending"}>
          {status.kind === "sending" ? "Sending…" : "Send Message"}
        </button>
      </div>
      <p className="form-status" role="status" aria-live="polite" data-kind={status.kind}>
        {status.message}
      </p>
    </form>
  );
}
