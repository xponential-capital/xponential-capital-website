import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

// Shared set-up for the scroll scenes: renderer, bloom, resizing, an eased
// progress value and clean-up. Each scene supplies its objects and a draw step.

export const GOLD = new THREE.Color("#f2c57c");
export const BLACK = new THREE.Color("#050506");

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export type Frame = { p: number; time: number; dt: number; w: number; h: number; reduced: boolean; mouse: THREE.Vector2 };

export function createStage(
  el: HTMLElement,
  progress: { current: number },
  opts: { fov?: number; bloom?: number; fog?: [number, number] } = {},
) {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch {
    el.dataset.fallback = "true";
    return null;
  }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = window.innerWidth < 760;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  el.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = BLACK;
  if (opts.fog) scene.fog = new THREE.Fog(BLACK, opts.fog[0], opts.fog[1]);
  const camera = new THREE.PerspectiveCamera(small ? (opts.fov ?? 46) + 14 : opts.fov ?? 46, 1, 0.1, 1000);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), (opts.bloom ?? 0.95) * (small ? 0.85 : 1), 0.55, 0.3));
  composer.addPass(new OutputPass());

  const size = { w: 1, h: 1 };
  const resize = () => {
    size.w = el.clientWidth;
    size.h = el.clientHeight;
    renderer.setSize(size.w, size.h, false);
    composer.setSize(size.w, size.h);
    camera.aspect = size.w / size.h;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(el);

  const mouse = new THREE.Vector2();
  const target = new THREE.Vector2();
  const onMove = (e: PointerEvent) => target.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
  window.addEventListener("pointermove", onMove, { passive: true });

  let raf = 0;
  let running = true;
  const clock = new THREE.Clock();
  const onVis = () => {
    running = !document.hidden;
    clock.getDelta();
  };
  document.addEventListener("visibilitychange", onVis);

  const start = (draw: (f: Frame) => void) => {
    let p = progress.current;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!running) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      p += (progress.current - p) * (reduced ? 1 : 1 - Math.pow(0.02, dt));
      if (!reduced) mouse.lerp(target, 1 - Math.pow(0.05, dt));
      draw({ p: clamp01(p), time: clock.elapsedTime, dt, w: size.w, h: size.h, reduced, mouse });
      composer.render();
    };
    frame();
    el.dataset.ready = "true";
  };

  const dispose = () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    window.removeEventListener("pointermove", onMove);
    document.removeEventListener("visibilitychange", onVis);
    composer.dispose();
    renderer.dispose();
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose?.();
      const mat = m.material as (THREE.Material & { map?: THREE.Texture | null }) | undefined;
      mat?.map?.dispose?.();
      mat?.dispose?.();
    });
    renderer.domElement.remove();
  };

  return { renderer, scene, camera, small, reduced, start, dispose };
}

/** A faint floor grid, shared by the scenes that have a floor. */
export function floorGrid(y: number, extent = 200, step = 6, opacity = 0.05) {
  const g: number[] = [];
  for (let x = -extent; x <= extent; x += step) g.push(x, y, -extent * 1.4, x, y, extent * 0.6);
  for (let z = -extent * 1.4; z <= extent * 0.6; z += step) g.push(-extent, y, z, extent, y, z);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(g, 3));
  return new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity, depthWrite: false }));
}

/** Soft round glow texture for sprites. */
export function glowTexture(inner = "rgba(242,197,124,0.55)") {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, inner);
  gr.addColorStop(1, "rgba(242,197,124,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Load an image, trying the drawn fallback if the photo is missing. */
export function loadImage(src: string, fallback?: string): Promise<HTMLImageElement> {
  const one = (u: string) =>
    new Promise<HTMLImageElement>((res, rej) => {
      const img = new Image();
      img.decoding = "async";
      img.crossOrigin = "anonymous"; // photos linked from Unsplash allow this
      img.onload = () => res(img);
      img.onerror = rej;
      img.src = u;
    });
  return one(src).catch((e) => (fallback && fallback !== src ? one(fallback) : Promise.reject(e)));
}

/** Draw an image cover-cropped into a cols × rows grid and return its pixels. */
export function samplePixels(img: HTMLImageElement, cols: number, rows: number) {
  const c = document.createElement("canvas");
  c.width = cols;
  c.height = rows;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  const ia = img.width / img.height;
  const ga = cols / rows;
  let sw = img.width;
  let sh = img.height;
  if (ia > ga) sw = img.height * ga;
  else sh = img.width / ga;
  g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, cols, rows);
  return g.getImageData(0, 0, cols, rows).data;
}
