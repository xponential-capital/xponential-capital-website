import fs from "node:fs";
import path from "node:path";

// Where admin edits are saved.
// Live site (Vercel): committed to the GitHub repo, which triggers a redeploy (about a minute).
// Local development: written straight to the project files.

const TOKEN = process.env.GITHUB_TOKEN;
const REPO = process.env.GITHUB_REPO; // "owner/name"
const BRANCH = process.env.GITHUB_BRANCH || "main";

export const storageMode: "github" | "local" | "readonly" =
  TOKEN && REPO ? "github" : process.env.VERCEL ? "readonly" : "local";

const fromRoot = (...parts: string[]) => path.join(/* turbopackIgnore: true */ process.cwd(), ...parts);

function safe(rel: string) {
  const clean = rel.replace(/^\/+/, "");
  const allowed = clean.startsWith("content/") || clean.startsWith("public/images/") || clean.startsWith("public/files/");
  if (!allowed || clean.includes("..")) throw new Error("That file can't be edited from the admin.");
  return clean;
}

async function gh(url: string, init?: RequestInit) {
  const res = await fetch(`https://api.github.com/repos/${REPO}/contents/${url}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  return res;
}

async function ghSha(rel: string): Promise<string | undefined> {
  const res = await gh(`${encodeURI(rel)}?ref=${BRANCH}`);
  if (res.status === 404) return undefined;
  if (!res.ok) throw new Error(`GitHub said ${res.status} when reading ${rel}.`);
  const j = (await res.json()) as { sha: string };
  return j.sha;
}

/** Read the latest saved version (from GitHub when connected, so edits show before the redeploy). */
export async function readText(relPath: string): Promise<string> {
  const rel = safe(relPath);
  if (storageMode === "github") {
    const res = await gh(`${encodeURI(rel)}?ref=${BRANCH}`, { headers: { Accept: "application/vnd.github.raw+json" } });
    if (res.ok) return res.text();
  }
  return fs.readFileSync(fromRoot(rel), "utf8");
}

export async function writeFile(relPath: string, data: string | Buffer, message: string) {
  const rel = safe(relPath);
  if (storageMode === "readonly") {
    throw new Error("Saving isn't set up yet. Add GITHUB_TOKEN and GITHUB_REPO in Vercel (see README).");
  }
  if (storageMode === "github") {
    const sha = await ghSha(rel);
    const res = await gh(encodeURI(rel), {
      method: "PUT",
      body: JSON.stringify({
        message: `${message} (via admin)`,
        content: Buffer.from(data).toString("base64"),
        branch: BRANCH,
        sha,
      }),
    });
    if (!res.ok) throw new Error(`GitHub said ${res.status} when saving. Check the token can write to ${REPO}.`);
    return;
  }
  const abs = fromRoot(rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, data);
}

export async function deleteFile(relPath: string, message: string) {
  const rel = safe(relPath);
  if (storageMode === "readonly") throw new Error("Saving isn't set up yet.");
  if (storageMode === "github") {
    const sha = await ghSha(rel);
    if (!sha) return;
    const res = await gh(encodeURI(rel), {
      method: "DELETE",
      body: JSON.stringify({ message: `${message} (via admin)`, sha, branch: BRANCH }),
    });
    if (!res.ok) throw new Error(`GitHub said ${res.status} when deleting.`);
    return;
  }
  fs.rmSync(fromRoot(rel), { force: true });
}

/** Image files under public/images, newest first (local listing; on Vercel this is the deployed set). */
export function listImages(): { url: string; size: number; mtime: number }[] {
  const base = fromRoot("public", "images");
  const out: { url: string; size: number; mtime: number }[] = [];
  const walk = (dir: string) => {
    if (!fs.existsSync(dir)) return;
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, f.name);
      if (f.isDirectory()) walk(abs);
      else if (/\.(jpe?g|png|webp|gif|svg)$/i.test(f.name)) {
        const st = fs.statSync(abs);
        out.push({ url: "/" + path.relative(fromRoot("public"), abs).split(path.sep).join("/"), size: st.size, mtime: st.mtimeMs });
      }
    }
  };
  walk(base);
  return out.sort((a, b) => b.mtime - a.mtime);
}
