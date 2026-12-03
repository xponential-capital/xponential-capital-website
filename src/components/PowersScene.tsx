"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

/**
 * The home page backdrop, in three acts driven by scroll:
 *  1. Powers of ten: one point of light, then 10, 100, 1,000 and 10,000 as the
 *     camera pulls back exponentially.
 *  2. The ten thousand points stream out of the cluster and settle along an
 *     exponential curve, base first, while the camera flies down to it.
 *  3. The finished curve glows over a dark mirror floor, and the camera travels
 *     along it for the rest of the page.
 *
 * `progress` is 0 to 1 for the whole page; the first half is acts 1 and 2.
 */

const GOLD = new THREE.Color("#f2c57c");
const BLACK = new THREE.Color("#050506");
const FLOOR_Y = -2;
const K = 3.2;
const ZOOM_END = 0.72; // share of the intro spent zooming out; the rest is the morph
const SCALE = 0.02; // cluster units to world units
const CENTRE = new THREE.Vector3(-2, 14, -78);

function curvePoint(t: number, v = new THREE.Vector3()) {
  const y = -1 + ((Math.exp(K * t) - 1) / (Math.exp(K) - 1)) * 52;
  return v.set(-34 + 64 * t, y, -60 - 40 * t + Math.sin(t * Math.PI) * 8);
}

const STOPS = [0.36, 0.52, 0.64, 0.75, 0.85, 0.94];

const KEYS: [number, number, number, number, number, number][] = [
  [-6, 12, 40, -16, 16, -82],
  [-26, 4, 2, -14, 6, -70],
  [-22, 9, -18, -2, 10, -80],
  [-10, 18, -22, 10, 22, -92],
  [4, 30, -28, 20, 34, -98],
  [-14, 28, 30, 6, 22, -90],
  [-24, 44, 58, 4, 20, -90],
];

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function radialTexture(stops: [number, string][]) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [o, col] of stops) gr.addColorStop(o, col);
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Seeded random, so the cluster is the same on every visit. */
function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function PowersScene({ progress }: { progress: React.MutableRefObject<number> }) {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      el.dataset.fallback = "true";
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 760;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    el.appendChild(renderer.domElement);
    const dpr = renderer.getPixelRatio();

    const scene = new THREE.Scene();
    scene.background = BLACK;
    const fog = new THREE.Fog(BLACK, 4000, 8000);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(small ? 62 : 46, 1, 0.01, 600);
    const posCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(k[0], k[1], k[2])), false, "centripetal");
    const lookCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(k[3], k[4], k[5])), false, "centripetal");

    // ---------- Act 1: the powers-of-ten cluster ----------
    const R = rng(11);
    const levels: THREE.Vector3[][] = [[new THREE.Vector3()]];
    const links: number[] = [];
    for (let L = 1; L <= 4; L++) {
      const rad = Math.pow(10, L) * 0.9;
      const cur: THREE.Vector3[] = [];
      for (const p of levels[L - 1]) {
        for (let k = 0; k < 10; k++) {
          const a = R() * Math.PI * 2;
          const b = (R() - 0.5) * Math.PI * 0.9;
          const d = (rad * (0.25 + R() * 0.75)) / (L > 1 ? 3.2 : 1);
          const q = new THREE.Vector3(p.x + Math.cos(a) * Math.cos(b) * d, p.y + Math.sin(b) * d * 0.6, p.z + Math.sin(a) * Math.cos(b) * d);
          cur.push(q);
          if (L <= 3) links.push(p.x, p.y, p.z, q.x, q.y, q.z);
        }
      }
      levels.push(cur);
    }
    const all = levels.flat();
    const N = all.length; // 11,111
    const start = new Float32Array(N * 3); // cluster position, world units
    const target = new Float32Array(N * 3); // resting place on the curve
    const delay = new Float32Array(N);
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const tmp = new THREE.Vector3();
    all.forEach((v, i) => {
      start.set([CENTRE.x + v.x * SCALE, CENTRE.y + v.y * SCALE, CENTRE.z + v.z * SCALE], i * 3);
      const lvl = i === 0 ? 0 : i < 11 ? 1 : i < 111 ? 2 : i < 1111 ? 3 : 4;
      const b = [5, 3, 2, 1.4, 1][lvl];
      col.set([GOLD.r * b, GOLD.g * b, GOLD.b * b], i * 3);
      // Spread along the curve; points sit close to it, a few drift wider.
      const t = i === 0 ? 1 : R();
      curvePoint(t, tmp);
      const spread = 0.25 + Math.pow(R(), 3) * 2.6;
      const a = R() * Math.PI * 2;
      const c = R() * 2 - 1;
      const s = Math.sqrt(1 - c * c);
      target.set([tmp.x + Math.cos(a) * s * spread, tmp.y + c * spread, tmp.z + Math.sin(a) * s * spread], i * 3);
      delay[i] = t * 0.45; // the base of the curve fills first
    });
    pos.set(start);

    const clusterGeo = new THREE.BufferGeometry();
    clusterGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    clusterGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const pointMat = new THREE.PointsMaterial({
      vertexColors: true,
      size: 2 * dpr,
      sizeAttenuation: false,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const cluster = new THREE.Points(clusterGeo, pointMat);
    cluster.frustumCulled = false;
    scene.add(cluster);

    const linkPos = new Float32Array(links.length);
    for (let i = 0; i < links.length; i += 3) {
      linkPos[i] = CENTRE.x + links[i] * SCALE;
      linkPos[i + 1] = CENTRE.y + links[i + 1] * SCALE;
      linkPos[i + 2] = CENTRE.z + links[i + 2] * SCALE;
    }
    const linkGeo = new THREE.BufferGeometry();
    linkGeo.setAttribute("position", new THREE.BufferAttribute(linkPos, 3));
    const linkMat = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false });
    scene.add(new THREE.LineSegments(linkGeo, linkMat));

    const seed = new THREE.Mesh(new THREE.SphereGeometry(0.0009, 16, 16), new THREE.MeshBasicMaterial({ color: GOLD.clone().multiplyScalar(5), transparent: true }));
    seed.position.copy(CENTRE);
    scene.add(seed);

    // ---------- Acts 2 and 3: the curve and its floor ----------
    const world = new THREE.Group();
    scene.add(world);
    const fading: { mat: THREE.Material & { opacity: number }; base: number }[] = [];
    const fade = <M extends THREE.Material & { opacity: number }>(mat: M, base = mat.opacity): M => {
      mat.transparent = true;
      fading.push({ mat, base });
      return mat;
    };

    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 320; i++) pts.push(curvePoint(i / 320));
    const path = new THREE.CatmullRomCurve3(pts);
    const core = new THREE.Mesh(new THREE.TubeGeometry(path, 600, 0.16, 10), fade(new THREE.MeshBasicMaterial({ color: GOLD.clone().multiplyScalar(2.6) }), 1));
    const halo = new THREE.Mesh(
      new THREE.TubeGeometry(path, 300, 0.75, 10),
      fade(new THREE.MeshBasicMaterial({ color: GOLD, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false })),
    );
    world.add(core, halo);
    const coreCount = core.geometry.index!.count;
    const haloCount = halo.geometry.index!.count;

    const CURT = 90;
    const cPos = new Float32Array(CURT * 6);
    const cCol = new Float32Array(CURT * 6);
    for (let i = 0; i < CURT; i++) {
      const t = i / (CURT - 1);
      curvePoint(t, tmp);
      cPos.set([tmp.x, tmp.y, tmp.z, tmp.x, FLOOR_Y, tmp.z], i * 6);
      const a = 0.32 * (0.35 + 0.65 * t);
      cCol.set([GOLD.r * a, GOLD.g * a, GOLD.b * a, GOLD.r * 0.02, GOLD.g * 0.02, GOLD.b * 0.02], i * 6);
    }
    const curtGeo = new THREE.BufferGeometry();
    curtGeo.setAttribute("position", new THREE.BufferAttribute(cPos, 3));
    curtGeo.setAttribute("color", new THREE.BufferAttribute(cCol, 3));
    const curtain = new THREE.LineSegments(curtGeo, fade(new THREE.LineBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false }), 1));
    world.add(curtain);

    const nodeMat = fade(new THREE.MeshBasicMaterial({ color: GOLD.clone().multiplyScalar(3.4) }), 1);
    const nodes = STOPS.map((t) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 20), nodeMat);
      curvePoint(t, m.position);
      world.add(m);
      return m;
    });

    const reflection = new THREE.Group();
    reflection.add(new THREE.Mesh(new THREE.TubeGeometry(path, 400, 0.16, 8), fade(new THREE.MeshBasicMaterial({ color: GOLD, opacity: 0.22, depthWrite: false }))));
    reflection.add(new THREE.LineSegments(curtGeo, fade(new THREE.LineBasicMaterial({ vertexColors: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }))));
    reflection.scale.y = -1;
    reflection.position.y = FLOOR_Y * 2;
    world.add(reflection);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), fade(new THREE.MeshBasicMaterial({ color: "#060607", opacity: 0.86, depthWrite: false })));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = FLOOR_Y;
    world.add(floor);

    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 90),
      fade(
        new THREE.MeshBasicMaterial({
          map: radialTexture([
            [0, "rgba(242,197,124,0.45)"],
            [0.35, "rgba(242,197,124,0.12)"],
            [1, "rgba(242,197,124,0)"],
          ]),
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
        1,
      ),
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, FLOOR_Y + 0.02, -82);
    world.add(pool);

    const grid: number[] = [];
    for (let x = -140; x <= 140; x += 6) grid.push(x, FLOOR_Y + 0.01, -220, x, FLOOR_Y + 0.01, 80);
    for (let z = -220; z <= 80; z += 6) grid.push(-140, FLOOR_Y + 0.01, z, 140, FLOOR_Y + 0.01, z);
    const gridGeo = new THREE.BufferGeometry();
    gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(grid, 3));
    world.add(new THREE.LineSegments(gridGeo, fade(new THREE.LineBasicMaterial({ color: "#ffffff", opacity: 0.06, depthWrite: false }))));

    // Sparks rising along the finished curve
    const SPARKS = small ? 90 : 180;
    const sparkT = Float32Array.from({ length: SPARKS }, () => Math.random());
    const sparkV = Float32Array.from({ length: SPARKS }, () => 0.012 + Math.random() * 0.035);
    const sparkO = Float32Array.from({ length: SPARKS * 3 }, () => (Math.random() - 0.5) * 1.4);
    const sparkPos = new Float32Array(SPARKS * 3);
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
    const sparks = new THREE.Points(sparkGeo, fade(new THREE.PointsMaterial({ color: GOLD.clone().multiplyScalar(2.2), size: 0.28, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })));
    sparks.frustumCulled = false;
    world.add(sparks);

    // ---------- Bloom ----------
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), small ? 0.85 : 1.0, 0.55, 0.3));
    composer.addPass(new OutputPass());

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h, false);
      composer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const mouse = new THREE.Vector2();
    const onMove = (e: PointerEvent) => mouse.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    window.addEventListener("pointermove", onMove, { passive: true });

    const clock = new THREE.Clock();
    let p = progress.current;
    let lastMorph = -1;
    const camPos = new THREE.Vector3();
    const look = new THREE.Vector3();
    const orbitEnd = new THREE.Vector3();
    const keyPos = new THREE.Vector3();
    const keyLook = new THREE.Vector3();
    const par = new THREE.Vector2();
    let raf = 0;
    let running = true;

    const orbit = (z: number, out: THREE.Vector3) => {
      const dist = 0.8 * Math.pow(10, z * 4.2) * SCALE;
      const ang = z * 1.6;
      return out.set(CENTRE.x + Math.sin(ang) * dist, CENTRE.y + dist * 0.35, CENTRE.z + Math.cos(ang) * dist);
    };
    orbit(1, orbitEnd);

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!running) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const time = clock.elapsedTime;
      p += (progress.current - p) * (reduced ? 1 : 1 - Math.pow(0.02, dt));

      const intro = clamp01(p / 0.5);
      const rest = clamp01((p - 0.5) / 0.5);
      const zoom = clamp01(intro / ZOOM_END);
      const morph = clamp01((intro - ZOOM_END) / (1 - ZOOM_END));
      const reveal = smooth(0.45, 1, morph); // the solid curve and floor

      if (!reduced) par.lerp(mouse, 1 - Math.pow(0.05, dt));

      // Camera
      if (morph <= 0) {
        orbit(zoom, camPos);
        look.copy(CENTRE);
        const dist = camPos.distanceTo(CENTRE);
        camera.near = Math.max(dist * 0.01, 0.0001);
        camera.far = Math.max(dist * 60, 600);
      } else {
        posCurve.getPoint(rest, keyPos);
        lookCurve.getPoint(rest, keyLook);
        const e = easeInOut(morph);
        camPos.lerpVectors(orbitEnd, keyPos, e);
        look.lerpVectors(CENTRE, keyLook, e);
        camera.near = 0.5;
        camera.far = 900;
      }
      camera.updateProjectionMatrix();
      const parAmt = morph; // parallax only once we are near the curve
      camera.position.set(camPos.x + par.x * 1.4 * parAmt, camPos.y - par.y * 0.7 * parAmt, camPos.z);
      camera.lookAt(look);

      fog.near = 4000 + (60 - 4000) * reveal;
      fog.far = 8000 + (230 - 8000) * reveal;

      // Points stream from the cluster onto the curve
      if (Math.abs(morph - lastMorph) > 1e-4) {
        lastMorph = morph;
        for (let i = 0; i < N; i++) {
          const m = easeInOut(clamp01((morph - delay[i]) / 0.55));
          const j = i * 3;
          const lift = Math.sin(m * Math.PI) * 6;
          pos[j] = start[j] + (target[j] - start[j]) * m;
          pos[j + 1] = start[j + 1] + (target[j + 1] - start[j + 1]) * m + lift;
          pos[j + 2] = start[j + 2] + (target[j + 2] - start[j + 2]) * m;
        }
        clusterGeo.attributes.position.needsUpdate = true;
      }
      pointMat.size = (1.6 + (1 - zoom) * 2) * dpr;
      pointMat.opacity = 1 - 0.55 * reveal;
      linkMat.opacity = (0.06 + 0.1 * smooth(0.15, 0.5, zoom)) * (1 - smooth(0, 0.35, morph));
      seed.scale.setScalar(Math.max(1, camPos.distanceTo(CENTRE)));
      seed.visible = morph < 0.3;

      // Curve, floor and sparks fade in as the points arrive
      world.visible = reveal > 0.001;
      for (const f of fading) f.mat.opacity = f.base * reveal;
      const drawn = smooth(0.1, 0.95, morph);
      core.geometry.setDrawRange(0, Math.floor((coreCount * drawn) / 3) * 3);
      halo.geometry.setDrawRange(0, Math.floor((haloCount * drawn) / 3) * 3);

      if (world.visible) {
        if (!reduced) {
          for (let i = 0; i < SPARKS; i++) sparkT[i] = (sparkT[i] + sparkV[i] * dt) % 1;
          nodes.forEach((n, i) => n.scale.setScalar(1 + Math.sin(time * 2 + i) * 0.15));
        }
        for (let i = 0; i < SPARKS; i++) {
          curvePoint(sparkT[i] * drawn, tmp);
          sparkPos[i * 3] = tmp.x + sparkO[i * 3];
          sparkPos[i * 3 + 1] = tmp.y + sparkO[i * 3 + 1];
          sparkPos[i * 3 + 2] = tmp.z + sparkO[i * 3 + 2];
        }
        sparkGeo.attributes.position.needsUpdate = true;
      }
      composer.render();
    };
    frame();
    el.dataset.ready = "true";

    const onVis = () => {
      running = !document.hidden;
      clock.getDelta();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      composer.dispose();
      renderer.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose?.();
      });
      renderer.domElement.remove();
    };
  }, [progress]);

  return <div className="journey-scene" ref={mount} aria-hidden="true" />;
}
