"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GOLD, createStage, easeInOut, floorGrid, glowTexture, smooth } from "./kit";

/**
 * Team: "Castles in the Air", after the founder's book. A castle draws itself
 * in fine gold lines, floating in the dark. When the passage about the will
 * and the way arrives, two foundation stones carrying those words rise up
 * beneath it, and the castle settles onto them.
 */

type Seg = { a: THREE.Vector3; b: THREE.Vector3 };

function edges(geo: THREE.BufferGeometry, m: THREE.Matrix4, out: Seg[], threshold = 25) {
  const e = new THREE.EdgesGeometry(geo, threshold);
  const p = e.attributes.position;
  for (let i = 0; i < p.count; i += 2) {
    out.push({
      a: new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(m),
      b: new THREE.Vector3().fromBufferAttribute(p, i + 1).applyMatrix4(m),
    });
  }
  e.dispose();
  geo.dispose();
}

const at = (x: number, y: number, z: number, ry = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1));

const line = (s: Seg[], ax: number, ay: number, az: number, bx: number, by: number, bz: number) =>
  s.push({ a: new THREE.Vector3(ax, ay, az), b: new THREE.Vector3(bx, by, bz) });

/** Outline of a rectangle in a wall face (x along the wall, y up), placed by a matrix. */
function rect(s: Seg[], m: THREE.Matrix4, x: number, y: number, w: number, h: number) {
  const p = [
    [x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h],
  ].map(([px, py]) => new THREE.Vector3(px, py, 0).applyMatrix4(m));
  for (let i = 0; i < 4; i++) s.push({ a: p[i], b: p[(i + 1) % 4] });
}

/** An arched window outline. */
function arch(s: Seg[], m: THREE.Matrix4, x: number, y: number, w: number, h: number) {
  const sh = new THREE.Shape();
  sh.moveTo(x - w / 2, y);
  sh.lineTo(x - w / 2, y + h - w / 2);
  sh.absarc(x, y + h - w / 2, w / 2, Math.PI, 0, true);
  sh.lineTo(x + w / 2, y);
  sh.lineTo(x - w / 2, y);
  const pts = sh.getPoints(10).map((v) => new THREE.Vector3(v.x, v.y, 0).applyMatrix4(m));
  for (let i = 0; i < pts.length - 1; i++) s.push({ a: pts[i], b: pts[i + 1] });
}

function tower(s: Seg[], x: number, z: number, r: number, h: number, flag: boolean) {
  edges(new THREE.CylinderGeometry(r, r * 1.07, h, 12), at(x, h / 2, z), s);
  // stone courses
  for (let y = 1.2; y < h - 0.6; y += 1.2) {
    const ring: THREE.Vector3[] = [];
    for (let k = 0; k <= 24; k++) ring.push(new THREE.Vector3(x + Math.cos((k / 24) * Math.PI * 2) * r * 1.005, y, z + Math.sin((k / 24) * Math.PI * 2) * r * 1.005));
    for (let k = 0; k < 24; k++) if (k % 2 === 0) s.push({ a: ring[k], b: ring[k + 1] });
  }
  // corbelled parapet with merlons
  edges(new THREE.CylinderGeometry(r * 1.22, r * 1.05, 0.6, 12), at(x, h + 0.3, z), s);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    edges(new THREE.BoxGeometry(0.45, 0.55, 0.35), at(x + Math.cos(a) * r * 1.15, h + 0.88, z + Math.sin(a) * r * 1.15, -a + Math.PI / 2), s);
  }
  // arrow slits facing out
  for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(x + Math.cos(a) * r * 1.01, 0, z + Math.sin(a) * r * 1.01),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -a + Math.PI / 2, 0)),
      new THREE.Vector3(1, 1, 1),
    );
    rect(s, m, 0, h * 0.45, 0.16, 0.9);
    arch(s, m, 0, h * 0.72, 0.4, 0.9);
  }
  // conical roof and pennant
  edges(new THREE.ConeGeometry(r * 1.25, r * 2.2, 12), at(x, h + 1.15 + r * 1.1, z), s);
  if (flag) {
    const top = h + 1.15 + r * 2.2;
    line(s, x, top, z, x, top + 1.8, z);
    line(s, x, top + 1.8, z, x + 1.2, top + 1.45, z);
    line(s, x + 1.2, top + 1.45, z, x, top + 1.1, z);
  }
}

function buildCastle(): Seg[] {
  const s: Seg[] = [];
  const S = 7;
  // Curtain walls: outline, stone courses, battlements, arrow slits
  for (const [x, z, ry] of [[0, S, 0], [0, -S, 0], [S, 0, Math.PI / 2], [-S, 0, Math.PI / 2]] as const) {
    edges(new THREE.BoxGeometry(2 * S - 3, 4, 0.8), at(x, 2, z, ry), s);
    const face = new THREE.Matrix4().compose(
      new THREE.Vector3(x + (ry ? Math.sign(x) * 0.41 : 0), 0, z + (ry ? 0 : Math.sign(z) * 0.41)),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)),
      new THREE.Vector3(1, 1, 1),
    );
    for (const y of [1, 2, 3]) {
      const a = new THREE.Vector3(-S + 1.5, y, 0).applyMatrix4(face);
      const b = new THREE.Vector3(S - 1.5, y, 0).applyMatrix4(face);
      s.push({ a, b });
    }
    for (let k = -S + 2.4; k <= S - 2.4; k += 1.5) {
      const lx = ry ? x : x + k;
      const lz = ry ? z + k : z;
      edges(new THREE.BoxGeometry(0.65, 0.7, 0.9), at(lx, 4.35, lz, ry), s);
    }
    if (!(z === S && !ry)) for (const k of [-3, 3]) rect(s, face, k, 1.4, 0.16, 1.1);
  }
  // Gatehouse: two small towers, an arch, a portcullis and a walkway above
  for (const gx of [-2.1, 2.1]) {
    edges(new THREE.BoxGeometry(1.6, 6, 1.6), at(gx, 3, S + 0.3), s);
    for (const k of [-0.5, 0.5]) edges(new THREE.BoxGeometry(0.45, 0.6, 0.45), at(gx + k, 6.3, S + 0.85), s);
  }
  edges(new THREE.BoxGeometry(2.6, 1.2, 1.2), at(0, 4.6, S + 0.3), s);
  const gateFace = at(0, 0, S + 0.42);
  arch(s, gateFace, 0, 0, 2.2, 3.4);
  for (let k = -0.8; k <= 0.81; k += 0.4) line(s, k, 0, S + 0.44, k, 2.9 - Math.abs(k) * 0.35, S + 0.44);
  for (let y = 0.6; y < 2.8; y += 0.6) line(s, -1.05, y, S + 0.44, 1.05, y, S + 0.44);
  // Corner towers
  ([[S, S], [S, -S], [-S, S], [-S, -S]] as const).forEach(([x, z], i) => tower(s, x, z, 1.55, 7.2, i % 2 === 0));
  // Keep: two tiers, arched windows, its own turrets
  edges(new THREE.BoxGeometry(6, 10, 6), at(0, 5, 0), s);
  for (let k = -2.4; k <= 2.41; k += 0.8) edges(new THREE.BoxGeometry(0.45, 0.6, 0.45), at(k, 10.3, 2.9), s);
  edges(new THREE.BoxGeometry(3.6, 3, 3.6), at(0, 11.5, 0), s);
  edges(new THREE.ConeGeometry(2.7, 2.6, 4), at(0, 14.3, 0, Math.PI / 4), s);
  const keepFront = at(0, 0, 3.01);
  for (const y of [2.2, 5, 7.6]) for (const x of [-1.6, 0, 1.6]) arch(s, keepFront, x, y, 0.7, 1.5);
  arch(s, at(0, 0, 1.81), 0, 10.6, 0.9, 1.6);
  const keepSide = at(3.01, 0, 0, Math.PI / 2);
  for (const y of [3.5, 6.5]) for (const x of [-1.2, 1.2]) arch(s, keepSide, x, y, 0.6, 1.3);
  for (const [x, z] of [[3, 3], [3, -3], [-3, 3], [-3, -3]]) {
    edges(new THREE.CylinderGeometry(0.75, 0.75, 3, 10), at(x, 11.5, z), s);
    edges(new THREE.ConeGeometry(0.95, 2.2, 10), at(x, 14.1, z), s);
  }
  // Spire and banner
  line(s, 0, 15.6, 0, 0, 19.5, 0);
  line(s, 0, 19.5, 0, 2.6, 19, 0);
  line(s, 2.6, 19, 0, 2.2, 18.5, 0);
  line(s, 2.2, 18.5, 0, 2.6, 18, 0);
  line(s, 2.6, 18, 0, 0, 17.6, 0);
  // Courtyard buildings with pitched roofs
  for (const [x, z, ry] of [[-4.4, -2.5, 0], [4.4, -2.5, 0], [-4.2, 3.4, Math.PI / 2]] as const) {
    edges(new THREE.BoxGeometry(2.2, 1.8, 1.6), at(x, 0.9, z, ry), s);
    const roof = new THREE.CylinderGeometry(0.01, 1.25, 2.4, 3, 1);
    roof.rotateZ(Math.PI / 2);
    edges(roof, at(x, 2.15, z, ry), s);
  }
  // Draw from the ground up
  s.sort((p, q) => Math.min(p.a.y, p.b.y) - Math.min(q.a.y, q.b.y));
  return s;
}

function textTexture(text: string) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "rgba(0,0,0,0)";
  g.fillRect(0, 0, 1024, 256);
  g.fillStyle = "#f2c57c";
  g.font = `300 120px "Jost Variable", "Jost", system-ui, sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  const spaced = text.toUpperCase().split("").join(" ");
  g.fillText(spaced, 512, 132);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function TeamScene({ progress }: { progress: React.MutableRefObject<number> }) {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const stage = createStage(el, progress, { bloom: 0.5, fov: 40, fog: [60, 160] });
    if (!stage) return;
    const { scene, camera, small, reduced } = stage;

    const world = new THREE.Group();
    world.position.x = small ? 0 : 13;
    scene.add(world);

    // Castle lines
    const segs = buildCastle();
    const cp = new Float32Array(segs.length * 6);
    segs.forEach((g, i) => cp.set([g.a.x, g.a.y, g.a.z, g.b.x, g.b.y, g.b.z], i * 6));
    const castleGeo = new THREE.BufferGeometry();
    castleGeo.setAttribute("position", new THREE.BufferAttribute(cp, 3));
    const castleMat = new THREE.LineBasicMaterial({ color: GOLD.clone().multiplyScalar(1.0), transparent: true, opacity: 0.8 });
    const castle = new THREE.Group();
    castle.add(new THREE.LineSegments(castleGeo, castleMat));
    world.add(castle);

    // Bright pen tip that draws the lines
    const pen = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), new THREE.MeshBasicMaterial({ color: GOLD.clone().multiplyScalar(5) }));
    castle.add(pen);

    // Glow beneath the floating castle
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture("rgba(242,197,124,0.35)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.scale.set(24, 7, 1);
    glow.position.set(0, -1.5, 0);
    castle.add(glow);

    // Foundation stones: the will and the way
    const stones = new THREE.Group();
    const stoneMat = new THREE.MeshBasicMaterial({ color: "#17130d" });
    const stoneEdge = new THREE.LineBasicMaterial({ color: GOLD.clone().multiplyScalar(2), transparent: true, opacity: 0.9 });
    const labelMats: THREE.MeshBasicMaterial[] = [];
    (["The Will", "The Way"] as const).forEach((word, i) => {
      const g = new THREE.BoxGeometry(8.3, 2.4, 17);
      const m = new THREE.Mesh(g, stoneMat);
      const x = i === 0 ? -4.3 : 4.3;
      m.position.set(x, -1.25, 0);
      stones.add(m);
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(g), stoneEdge);
      e.position.copy(m.position);
      stones.add(e);
      const lm = new THREE.MeshBasicMaterial({ map: textTexture(word), transparent: true, depthWrite: false });
      labelMats.push(lm);
      const label = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 1.85), lm);
      label.position.set(x, -1.25, 8.52);
      stones.add(label);
    });
    world.add(stones);

    // Far floor and dust for depth
    const grid = floorGrid(-16, 160, 6, 0.045);
    world.add(grid);
    const D = 600;
    const dp = new Float32Array(D * 3);
    for (let i = 0; i < D; i++) dp.set([(Math.random() - 0.5) * 120, -16 + Math.random() * 60, (Math.random() - 0.5) * 120], i * 3);
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
    const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: GOLD.clone().multiplyScalar(1.4), size: 0.12, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
    world.add(dust);

    const centre = new THREE.Vector3(0, 6, 0);
    const total = segs.length;

    stage.start(({ p, time, mouse }) => {
      // 0.06 to 0.5: draw the castle; 0.68 to 0.84: the stones rise and it settles
      const draw = smooth(0.06, 0.5, p);
      const shown = Math.max(1, Math.floor(total * draw));
      castleGeo.setDrawRange(0, shown * 2);
      const tip = segs[Math.min(total - 1, shown - 1)];
      pen.position.copy(tip.b);
      pen.visible = draw > 0.001 && draw < 0.999;

      const rise = easeInOut(smooth(0.66, 0.84, p));
      const floatY = 5 * (1 - rise) + (reduced ? 0 : Math.sin(time * 0.8) * 0.35 * (1 - rise));
      castle.position.y = floatY;
      stones.position.y = -34 * (1 - rise);
      stones.visible = rise > 0.001;
      labelMats.forEach((m) => (m.opacity = smooth(0.6, 1, rise)));
      (glow.material as THREE.SpriteMaterial).opacity = 0.45 * (1 - rise * 0.7);
      castleMat.opacity = 0.7 + 0.15 * smooth(0.84, 0.95, p);
      if (!reduced) dust.rotation.y = time * 0.01;

      // Camera circles the castle slowly, lifting as it goes
      const ang = -0.75 + p * 1.25 + mouse.x * 0.05;
      const r = (small ? 68 : 58) - p * 10;
      const cx = world.position.x;
      camera.position.set(cx + Math.sin(ang) * r, 10 + p * 8 - mouse.y * 1.2, Math.cos(ang) * r);
      camera.lookAt(cx + centre.x - (small ? 0 : 6 + p * 3), centre.y + 1 - rise * 2, centre.z);
    });

    return stage.dispose;
  }, [progress]);

  return <div className="stage-scene" ref={mount} aria-hidden="true" />;
}
