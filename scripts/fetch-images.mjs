// Optional. The area photos are linked straight from Unsplash, so the site works
// without this. Run it to keep your own copies instead (faster, and independent of
// Unsplash):  npm run fetch-images
// It saves the six area photos to public/images/areas/photos/ and points
// content/site.json at them. Then commit the new files.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const out = (p) => path.join(root, "public", "images", p);

// slug -> Unsplash photo id (unsplash.com/photos/<id>)
const areaPhotos = {
  energy: "riFb-zdJ5QA", // Solar panels on green grass under blue sky, by Gabriel (@spenas88)
  semiconductors: "lD1nt9ePX0s", // Close-up of a processor chip, by Thorium (@232_038t)
  fintech: "AWI17F-ocGM", // Market numbers board, by Tyler Prahm (@tprahm)
  "electric-vehicles": "qdNvo1Uk9lk", // Electric car at a charging station, by Michael Förtsch (@michael_f)
  robotics: "NnYbRvZUi9A", // Boston Dynamics Spot, front close-up, by Mika Baumeister (@kommumikation)
  "space-exploration": "lH1VONHniMo", // Red planet with a star, Unsplash
};

async function save(url, dest) {
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (fetch-images script)" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, Buffer.from(await res.arrayBuffer()));
}

async function unsplashUrl(id) {
  // The public download link redirects to the image file; ask for a web-sized JPG.
  const res = await fetch(`https://unsplash.com/photos/${id}/download?force=true`, { redirect: "manual" });
  const loc = res.headers.get("location");
  if (!loc) throw new Error(`no redirect (HTTP ${res.status})`);
  const u = new URL(loc);
  u.searchParams.set("w", "2000");
  u.searchParams.set("q", "80");
  u.searchParams.set("fm", "jpg");
  u.searchParams.set("fit", "max");
  return u.toString();
}

const done = {};
for (const [slug, id] of Object.entries(areaPhotos)) {
  try {
    await save(await unsplashUrl(id), out(`areas/photos/${slug}.jpg`));
    done[slug] = `/images/areas/photos/${slug}.jpg`;
    console.log(`saved  public/images/areas/photos/${slug}.jpg`);
  } catch (e) {
    console.log(`failed ${slug}: ${e.message} (keeping the current image)`);
  }
}

if (Object.keys(done).length) {
  const file = path.join(root, "content", "site.json");
  const site = JSON.parse(await readFile(file, "utf8"));
  for (const a of site.areas) if (done[a.slug]) a.image = done[a.slug];
  await writeFile(file, JSON.stringify(site, null, 2) + "\n");
  console.log("updated content/site.json to use the new photos");
}


console.log("\nDone. Check the images, then commit them: git add -A && git commit -m \"Add photos\"");
