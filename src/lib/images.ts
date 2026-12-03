import fs from "node:fs";
import path from "node:path";

/** True if a file exists in /public, so pages can fall back gracefully before photos are added. */
export function hasPublicFile(publicPath: string): boolean {
  return fs.existsSync(path.join(process.cwd(), "public", publicPath));
}
