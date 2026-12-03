"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { areaStops } from "@/lib/stage";
import { fallbackImage } from "@/lib/site";
import { GOLD, clamp01, createStage, easeInOut, loadImage, samplePixels, smooth } from "./kit";

/**
 * Areas & Insights: each area's photograph is drawn in tens of thousands of
 * points of light, with brighter parts standing forward. Between areas the
 * picture dissolves into drifting gold dust and re-forms as the next one.
 * Moving the cursor over the picture pushes the points aside, like a ripple.
 */

const COLS = 264;
const ROWS = 165;
const W = 22;
const H = (W * ROWS) / COLS;

export function AreasScene({ progress, images }: { progress: React.MutableRefObject<number>; images: string[] }) {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const stage = createStage(el, progress, { bloom: 0.45, fov: 40 });
    if (!stage) return;
    const { scene, camera, small } = stage;
    const n = images.length;
    const { segs } = areaStops(n);
    const N = COLS * ROWS;

    const holder = new THREE.Group();
    holder.position.set(small ? 0 : 11.5, small ? 3.2 : 0.4, 0);
    scene.add(holder);

    // Grid home of every point, and a random drift direction for the dust phase
    const home = new Float32Array(N * 3);
    const drift = new Float32Array(N * 3);
    const phase = new Float32Array(N);
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) {
        const i = y * COLS + x;
        home.set([(x / (COLS - 1) - 0.5) * W, (0.5 - y / (ROWS - 1)) * H, 0], i * 3);
        // Dust drifts back and to the right, away from the text column
        drift.set([-3 + Math.random() * 12, (Math.random() - 0.5) * 9, -4 - Math.random() * 22], i * 3);
        phase[i] = Math.random();
      }

    // Colour and depth of each picture, filled in as the photos load
    const cols: Float32Array[] = images.map(() => new Float32Array(N * 3).fill(0.12));
    const depth: Float32Array[] = images.map(() => new Float32Array(N));
    let dirty = true;
    images.forEach((src, k) => {
      loadImage(src, fallbackImage(src))
        .then((img) => {
          const d = samplePixels(img, COLS, ROWS);
          const c = cols[k];
          const z = depth[k];
          for (let i = 0; i < N; i++) {
            const r = d[i * 4] / 255;
            const g = d[i * 4 + 1] / 255;
            const b = d[i * 4 + 2] / 255;
            c[i * 3] = r;
            c[i * 3 + 1] = g;
            c[i * 3 + 2] = b;
            z[i] = (0.2126 * r + 0.7152 * g + 0.0722 * b - 0.45) * 2.2;
          }
          dirty = true;
        })
        .catch(() => {});
    });

    const pos = new Float32Array(N * 3);
    const hov = new Float32Array(N * 3); // cursor displacement, eased
    // Cursor position on the picture, in the picture's own units
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2(9, 9);
    const plane = new THREE.Plane();
    const hit = new THREE.Vector3();
    const local = new THREE.Vector3();
    let hx = 1e6;
    let hy = 1e6;
    let moved = 0;
    const onPointer = (e: PointerEvent) => {
      ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      moved = 1;
    };
    const onLeave = () => ndc.set(9, 9);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    const col = new Float32Array(N * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({ vertexColors: true, size: (W / COLS) * 1.35, transparent: true, depthWrite: false });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    holder.add(points);

    // A fine gold frame that holds steady while the pictures change
    const fw = W / 2 + 0.6;
    const fh = H / 2 + 0.6;
    const frameMat = new THREE.LineBasicMaterial({ color: GOLD.clone().multiplyScalar(1.6), transparent: true, opacity: 0.55 });
    const corner = (sx: number, sy: number) => {
      const L = 1.6;
      return [
        new THREE.Vector3(sx * fw, sy * fh, 0), new THREE.Vector3(sx * fw - sx * L, sy * fh, 0),
        new THREE.Vector3(sx * fw, sy * fh, 0), new THREE.Vector3(sx * fw, sy * fh - sy * L, 0),
      ];
    };
    const frame = new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints([...corner(1, 1), ...corner(-1, 1), ...corner(1, -1), ...corner(-1, -1)]),
      frameMat,
    );
    holder.add(frame);

    const goldR = GOLD.r * 1.2;
    const goldG = GOLD.g * 1.2;
    const goldB = GOLD.b * 1.2;
    let lastP = -1;

    const R = 2.6; // ripple radius, in picture units
    stage.start(({ p, time, dt, mouse, reduced }) => {
      // Where the cursor meets the picture
      if (ndc.x < 2) {
        holder.updateMatrixWorld();
        plane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 0, 1).transformDirection(holder.matrixWorld), holder.getWorldPosition(new THREE.Vector3()));
        ray.setFromCamera(ndc, camera);
        if (ray.ray.intersectPlane(plane, hit)) {
          local.copy(hit);
          holder.worldToLocal(local);
          hx = local.x;
          hy = local.y;
        }
      } else {
        hx = hy = 1e6;
      }
      const ease = 1 - Math.pow(0.004, dt);
      moved *= Math.pow(0.2, dt);

      // Resting point k = 0 is the gold cloud, 1..n are the pictures, n + 1 is the cloud again.
      const x = Math.min(p * segs, segs - 1e-6);
      const k = Math.floor(x);
      const f = easeInOut(smooth(0.22, 0.78, x - k)); // 0 = at k, 1 = at k + 1
      const from = k - 1; // picture index at k (or -1 / n for the cloud)
      const to = k;
      const breathe = reduced ? 0 : Math.sin(time * 0.6) * 0.04;

      if (Math.abs(p - lastP) > 1e-5 || dirty || !reduced || moved > 0.01) {
        lastP = p;
        dirty = false;
        for (let i = 0; i < N; i++) {
          // How "dust-like" this point is: 1 in the cloud, 0 when a picture is formed.
          // Points leave and arrive at slightly different times so the change ripples.
          const lag = (phase[i] - 0.5) * 0.35;
          const t = clamp01(f + lag * Math.sin(f * Math.PI));
          const aCloud = from < 0 || from >= n;
          const bCloud = to < 0 || to >= n;
          const scatter = aCloud && bCloud ? 1 : aCloud ? 1 - t : bCloud ? t : Math.sin(t * Math.PI) * 0.9;
          const j = i * 3;
          const za = aCloud ? 0 : depth[from][i];
          const zb = bCloud ? 0 : depth[to][i];
          const z = za + (zb - za) * t;
          const s = scatter * scatter * (3 - 2 * scatter);
          const wob = reduced ? 0 : Math.sin(time * 0.5 + phase[i] * 6.28) * 0.6 * s;
          // Ripple: points near the cursor are pushed outward and forward
          let tx = 0;
          let ty = 0;
          let tz = 0;
          const dx = home[j] - hx;
          const dy = home[j + 1] - hy;
          if (!reduced && dx < R && dx > -R && dy < R && dy > -R) {
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d < R) {
              const f = (1 - d / R) * (1 - d / R) * (1 - s);
              const inv = d > 1e-4 ? 1 / d : 0;
              tx = dx * inv * f * 0.9;
              ty = dy * inv * f * 0.9;
              tz = f * 2.2 + Math.sin(d * 3 - time * 6) * f * 0.35;
            }
          }
          hov[j] += (tx - hov[j]) * ease;
          hov[j + 1] += (ty - hov[j + 1]) * ease;
          hov[j + 2] += (tz - hov[j + 2]) * ease;
          pos[j] = home[j] + drift[j] * s + wob + hov[j];
          pos[j + 1] = home[j + 1] + drift[j + 1] * s + wob * 0.6 + hov[j + 1];
          pos[j + 2] = z * (1 - s) + drift[j + 2] * s + breathe * z + hov[j + 2];

          const ca = aCloud ? null : cols[from];
          const cb = bCloud ? null : cols[to];
          const r0 = ca ? ca[j] : goldR, g0 = ca ? ca[j + 1] : goldG, b0 = ca ? ca[j + 2] : goldB;
          const r1 = cb ? cb[j] : goldR, g1 = cb ? cb[j + 1] : goldG, b1 = cb ? cb[j + 2] : goldB;
          const gold = s * 0.9; // dust glows gold
          const dim = 1 - s * 0.72;
          col[j] = ((r0 + (r1 - r0) * t) * (1 - gold) + goldR * gold) * dim;
          col[j + 1] = ((g0 + (g1 - g0) * t) * (1 - gold) + goldG * gold) * dim;
          col[j + 2] = ((b0 + (b1 - b0) * t) * (1 - gold) + goldB * gold) * dim;
        }
        geo.attributes.position.needsUpdate = true;
        geo.attributes.color.needsUpdate = true;
      }

      const atCloud = (from < 0 || from >= n) && (to < 0 || to >= n);
      frameMat.opacity = atCloud ? 0.15 : 0.55;
      const swing = Math.sin(f * Math.PI) * 0.22;
      holder.rotation.y = -0.16 - swing + mouse.x * 0.08;
      holder.rotation.x = mouse.y * 0.05;
      camera.position.set(small ? 0 : 1.5, small ? -2 : 0, small ? 44 : 32);
      camera.lookAt(small ? 0 : 3.5, small ? 0.5 : 0, 0);
    });

    return () => {
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
      stage.dispose();
    };
  }, [progress, images]);

  return <div className="stage-scene" ref={mount} aria-hidden="true" />;
}
