// Builds src/lib/land-points.json: evenly spaced points on land, used for the
// dotted globe on the Contact page. Run with: node scripts/make-land-points.mjs
import fs from "node:fs";
import { createRequire } from "node:module";
import { geoContains } from "d3-geo";
import { feature } from "topojson-client";

const require = createRequire(import.meta.url);
const topo = require("world-atlas/land-110m.json");
const land = feature(topo, topo.objects.land);

const N = 16000; // points on the whole sphere; about 30% land on
const out = [];
const golden = Math.PI * (3 - Math.sqrt(5));
for (let i = 0; i < N; i++) {
  const y = 1 - (i / (N - 1)) * 2;
  const r = Math.sqrt(1 - y * y);
  const th = golden * i;
  const lat = (Math.asin(y) * 180) / Math.PI;
  const lon = ((((Math.atan2(Math.sin(th) * r, Math.cos(th) * r) * 180) / Math.PI) + 540) % 360) - 180;
  if (geoContains(land, [lon, lat])) out.push(Math.round(lat * 10) / 10, Math.round(lon * 10) / 10);
}
fs.writeFileSync("src/lib/land-points.json", JSON.stringify(out));
console.log(out.length / 2, "land points");
