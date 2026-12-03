"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

/**
 * The Mission page's story chart: a gold exponential line and a grey straight line
 * drawn side by side as the visitor scrolls. They look alike at first; then the
 * gold one bends upward. Each milestone in the company's story lights up on the
 * gold line as the line reaches it.
 *
 * `progress` is the drawn share of the line (0 to 1). The shape is illustrative.
 */

const GOLD = new THREE.Color("#f2c57c");
const GREY = new THREE.Color("#9aa0aa");
const BLACK = new THREE.Color("#050506");
const FLOOR_Y = -2;
const XW = 60;
const YH = 40;
const X0 = -30;
const Z0 = -70;
const SPAN = 40;
const expF = (t: number) => Math.pow(1.1, t * SPAN);
const linF = (t: number) => 1 + 0.1 * t * SPAN;
const MAX = expF(1);

export function chartPoint(t: number, f: (t: number) => number, v = new THREE.Vector3()) {
  return v.set(X0 + XW * t, FLOOR_Y + (YH * f(t)) / MAX, Z0);
}

/** Where each milestone sits along the line: evenly spaced in time, so later ones sit higher. */
export function milestoneAt(i: number, n: number) {
  return n <= 1 ? 0.5 : 0.04 + (i / (n - 1)) * 0.92;
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export function StoryScene({ progress, labels, stops: stopsIn }: { progress: React.MutableRefObject<number>; labels: string[]; stops?: number[] }) {
  const mount = useRef<HTMLDivElement>(null);
  const labelEls = useRef<(HTMLSpanElement | null)[]>([]);
  const endEls = useRef<(HTMLSpanElement | null)[]>([]);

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
    el.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = BLACK;
    scene.fog = new THREE.Fog(BLACK, 70, 260);
    const camera = new THREE.PerspectiveCamera(small ? 60 : 46, 1, 0.1, 800);

    // Floor grid and chart axes
    const g: number[] = [];
    for (let x = -200; x <= 200; x += 6) g.push(x, FLOOR_Y, -260, x, FLOOR_Y, 120);
    for (let z = -260; z <= 120; z += 6) g.push(-200, FLOOR_Y, z, 200, FLOOR_Y, z);
    const gg = new THREE.BufferGeometry();
    gg.setAttribute("position", new THREE.Float32BufferAttribute(g, 3));
    const gridLines = new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.05 }));
    gridLines.renderOrder = 2;
    scene.add(gridLines);

    const ax = [X0, FLOOR_Y, Z0, X0 + XW, FLOOR_Y, Z0, X0, FLOOR_Y, Z0, X0, FLOOR_Y + YH, Z0];
    for (let i = 1; i <= 10; i++) {
      const x = X0 + (i * XW) / 10;
      ax.push(x, FLOOR_Y, Z0, x, FLOOR_Y + 0.8, Z0);
    }
    for (let j = 1; j <= 8; j++) {
      const y = FLOOR_Y + (j * YH) / 8;
      ax.push(X0, y, Z0, X0 + XW, y, Z0);
    }
    const ag = new THREE.BufferGeometry();
    ag.setAttribute("position", new THREE.Float32BufferAttribute(ax, 3));
    scene.add(new THREE.LineSegments(ag, new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.12 })));

    const tube = (f: (t: number) => number, color: THREE.Color, rad: number, mult: number) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 200; i++) pts.push(chartPoint(i / 200, f));
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, rad, 8), new THREE.MeshBasicMaterial({ color: color.clone().multiplyScalar(mult) }));
      scene.add(m);
      return m;
    };
    const expLine = tube(expF, GOLD, 0.22, 2.6);
    const linLine = tube(linF, GREY, 0.12, 1.2);
    const glow = new THREE.Mesh(
      (expLine.geometry as THREE.TubeGeometry).clone(),
      new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    glow.scale.set(1, 1, 1);
    scene.add(glow);
    const ei = expLine.geometry.index!.count;
    const li = linLine.geometry.index!.count;

    // A dark glassy floor, with the gold line faintly reflected beneath it
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshBasicMaterial({ color: "#060607", transparent: true, opacity: 0.9, depthWrite: false }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = FLOOR_Y - 0.01;
    floor.renderOrder = 1;
    scene.add(floor);
    const refl = new THREE.Mesh(expLine.geometry, new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.22, depthWrite: false }));
    refl.renderOrder = 0;
    refl.scale.y = -1;
    refl.position.y = FLOOR_Y * 2;
    scene.add(refl);

    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 16), new THREE.MeshBasicMaterial({ color: GOLD.clone().multiplyScalar(5) }));
    scene.add(tip);

    const n = labels.length;
    const stops = stopsIn ?? labels.map((_, i) => milestoneAt(i, n));
    const nodeMat = new THREE.MeshBasicMaterial({ color: GOLD.clone().multiplyScalar(3.4) });
    const ringMat = new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
    const nodes = stops.map((t) => {
      const grp = new THREE.Group();
      grp.add(new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 20), nodeMat));
      grp.add(new THREE.Mesh(new THREE.RingGeometry(1.1, 1.25, 48), ringMat));
      chartPoint(t, expF, grp.position);
      scene.add(grp);
      return grp;
    });

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), small ? 0.8 : 0.95, 0.55, 0.3));
    composer.addPass(new OutputPass());

    let w = 1;
    let h = 1;
    const resize = () => {
      w = el.clientWidth;
      h = el.clientHeight;
      renderer.setSize(w, h, false);
      composer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const tmp = new THREE.Vector3();
    const place = (node: HTMLSpanElement | null | undefined, v: THREE.Vector3, op: number) => {
      if (!node) return;
      const q = v.clone().project(camera);
      const visible = q.z < 1 && op > 0.01;
      node.style.visibility = visible ? "visible" : "hidden";
      node.style.opacity = String(op);
      node.style.transform = `translate(${((q.x * 0.5 + 0.5) * w).toFixed(1)}px, ${((-q.y * 0.5 + 0.5) * h).toFixed(1)}px)`;
    };

    const clock = new THREE.Clock();
    let p = progress.current;
    let raf = 0;
    let running = true;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!running) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const time = clock.elapsedTime;
      p += (progress.current - p) * (reduced ? 1 : 1 - Math.pow(0.02, dt));
      const t = clamp01(p);

      const dr = Math.max(0.002, t);
      expLine.geometry.setDrawRange(0, Math.floor((ei * dr) / 3) * 3);
      glow.geometry.setDrawRange(0, Math.floor((ei * dr) / 3) * 3);
      linLine.geometry.setDrawRange(0, Math.floor((li * dr) / 3) * 3);
      chartPoint(t, expF, tip.position);
      tip.visible = t < 0.995;

      // Start close to the base of the lines, pull back and rise as the line steepens
      const zoom = smooth(0, 1, t);
      const tipY = tip.position.y;
      camera.position.set(-34 + 24 * zoom, 6 + 22 * zoom + tipY * 0.08, -38 + 80 * zoom);
      camera.lookAt(-24 + 24 * zoom, 2 + 13 * zoom + tipY * 0.1, Z0);

      nodes.forEach((nd, i) => {
        const on = smooth(stops[i] - 0.005, stops[i] + 0.02, t);
        nd.visible = on > 0.01;
        const pulse = reduced ? 1 : 1 + Math.sin(time * 2 + i) * 0.12;
        nd.scale.setScalar(on * pulse);
        nd.children[1].lookAt(camera.position);
        place(labelEls.current[i], nd.position, on);
      });
      place(endEls.current[0], chartPoint(Math.max(t, 0.02), expF, tmp), smooth(0.5, 0.6, t) * (1 - smooth(0.86, 0.92, t)));
      place(endEls.current[1], chartPoint(Math.max(t, 0.02), linF, tmp), smooth(0.5, 0.6, t));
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
      document.removeEventListener("visibilitychange", onVis);
      composer.dispose();
      renderer.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | undefined;
        mat?.dispose?.();
      });
      renderer.domElement.remove();
    };
  }, [progress, labels, stopsIn]);

  return (
    <div className="story-scene" ref={mount} aria-hidden="true">
      <div className="story-labels">
        {labels.map((l, i) => (
          <span
            key={l + i}
            className="story-pill"
            ref={(n) => {
              labelEls.current[i] = n;
            }}
          >
            <span>{l}</span>
          </span>
        ))}
        <span
          className="story-end is-exp"
          ref={(n) => {
            endEls.current[0] = n;
          }}
        >
          <span>Exponential</span>
        </span>
        <span
          className="story-end is-lin"
          ref={(n) => {
            endEls.current[1] = n;
          }}
        >
          <span>Linear</span>
        </span>
      </div>
    </div>
  );
}
