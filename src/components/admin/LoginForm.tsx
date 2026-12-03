"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LoginForm({ hint }: { hint?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  return (
    <form
      className="adm-login-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        const password = String(new FormData(e.currentTarget).get("password") ?? "");
        const res = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password }),
        });
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        if (res.ok) router.replace("/admin");
        else {
          setError(j.error ?? "Sign-in failed. Try again.");
          setBusy(false);
        }
      }}
    >
      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus />
      {error && <p className="adm-error" role="alert">{error}</p>}
      {hint && <p className="adm-muted">{hint}</p>}
      <button className="adm-btn adm-btn-primary" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
