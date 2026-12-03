"use client";

import { geoCentroid, geoNaturalEarth1, geoPath } from "d3-geo";
import { useMemo, useState } from "react";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import world from "world-atlas/countries-110m.json";

type Row = { code: string; views: number; name: string; numeric: string; flag: string };

const W = 960;
const H = 470;

/** Dot map of visitors by country: gold circles sized by visits, on a quiet world outline. */
export function WorldMap({ countries }: { countries: Row[] }) {
  const [hover, setHover] = useState<Row | null>(null);

  const { paths, centroids } = useMemo(() => {
    const topo = world as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
    const fc = feature(topo, topo.objects.countries);
    const projection = geoNaturalEarth1().fitExtent(
      [
        [4, 4],
        [W - 4, H - 4],
      ],
      fc,
    );
    const path = geoPath(projection);
    const cents = new Map<string, [number, number]>();
    const ps = fc.features
      .filter((f) => f.properties?.name !== "Antarctica")
      .map((f) => {
        const id = String(f.id ?? "");
        const c = projection(geoCentroid(f));
        if (c) cents.set(id, c as [number, number]);
        return { id, d: path(f) ?? "" };
      });
    return { paths: ps, centroids: cents };
  }, []);

  const visited = new Set(countries.map((c) => c.numeric));
  const max = Math.max(1, ...countries.map((c) => c.views));
  const dots = countries
    .map((c) => ({ c, at: centroids.get(c.numeric) }))
    .filter((x): x is { c: Row; at: [number, number] } => Boolean(x.at))
    .sort((a, b) => b.c.views - a.c.views);

  return (
    <div className="map">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`World map of visitors from ${countries.length} countries`}>
        <g>
          {paths.map((p) => (
            <path key={p.id || p.d.slice(0, 20)} d={p.d} className={visited.has(p.id) ? "land land-on" : "land"} />
          ))}
        </g>
        <g>
          {dots.map(({ c, at }) => {
            const r = 5 + Math.sqrt(c.views / max) * 26;
            return (
              <g key={c.code} onPointerEnter={() => setHover(c)} onPointerLeave={() => setHover(null)}>
                <circle cx={at[0]} cy={at[1]} r={r + 6} className="bubble-halo" />
                <circle cx={at[0]} cy={at[1]} r={r} className="bubble" />
                <circle cx={at[0]} cy={at[1]} r={Math.max(r, 14)} fill="transparent" />
              </g>
            );
          })}
        </g>
      </svg>
      {hover && (
        <div className="tip map-tip">
          <strong>
            {hover.flag} {hover.name}
          </strong>
          <span>{hover.views.toLocaleString("en-AU")} page views</span>
        </div>
      )}
    </div>
  );
}
