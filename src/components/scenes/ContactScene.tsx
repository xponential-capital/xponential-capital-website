"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import land from "@/lib/land-points.json";
import { GOLD, createStage, glowTexture, smooth, easeInOut } from "./kit";

/**
 * Contact: a globe drawn in gold dots turns until Sydney faces the visitor.
 * A beacon lights up there, then arcs of light reach out across the world.
 */

const R = 14;
const SYDNEY: [number, number] = [-33.87, 151.21];
const CITIES: [number, number][] = [
  [51.5, -0.13], // London
  [40.7, -74.0], // New York
  [37.77, -122.42], // San Francisco
  [34.05, -118.24], // Los Angeles
  [49.28, -123.12], // Vancouver
  [43.65, -79.38], // Toronto
  [19.43, -99.13], // Mexico City
  [-23.55, -46.63], // São Paulo
  [6.52, 3.38], // Lagos
  [-1.29, 36.82], // Nairobi
  [-26.2, 28.05], // Johannesburg
  [30.04, 31.24], // Cairo
  [48.86, 2.35], // Paris
  [50.11, 8.68], // Frankfurt
  [47.37, 8.54], // Zurich
  [25.2, 55.27], // Dubai
  [24.71, 46.68], // Riyadh
  [19.08, 72.88], // Mumbai
  [1.35, 103.82], // Singapore
  [-6.2, 106.85], // Jakarta
  [22.32, 114.17], // Hong Kong
  [31.23, 121.47], // Shanghai
  [37.57, 126.98], // Seoul
  [35.68, 139.69], // Tokyo
  [-36.85, 174.76], // Auckland
  [-31.95, 115.86], // Perth
  [-37.81, 144.96], // Melbourne
  [-27.47, 153.03], // Brisbane
];
const rad = (d: number) => (d * Math.PI) / 180;
const onSphere = (lat: number, lon: number, r = R, v = new THREE.Vector3()) =>
  v.set(r * Math.cos(rad(lat)) * Math.sin(rad(lon)), r * Math.sin(rad(lat)), r * Math.cos(rad(lat)) * Math.cos(rad(lon)));

export function ContactScene({ progress }: { progress: React.MutableRefObject<number> }) {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const stage = createStage(el, progress, { bloom: 0.85, fov: 40 });
    if (!stage) return;
    const { scene, camera, small } = stage;

    const globe = new THREE.Group();
    const holder = new THREE.Group();
    holder.add(globe);
    scene.add(holder);

    // Halo behind the globe
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture("rgba(242,197,124,0.28)"), depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.setScalar(R * 3.2);
    halo.position.z = -R * 0.5;
    holder.add(halo);

    // A black core hides the dots on the far side
    globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, 64, 64), new THREE.MeshBasicMaterial({ color: "#060607" })));

    // Land as dots
    const pts = land as number[];
    const lp = new Float32Array((pts.length / 2) * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < pts.length; i += 2) {
      onSphere(pts[i], pts[i + 1], R, v);
      lp.set([v.x, v.y, v.z], (i / 2) * 3);
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute("position", new THREE.BufferAttribute(lp, 3));
    globe.add(new THREE.Points(lg, new THREE.PointsMaterial({ color: GOLD.clone().multiplyScalar(0.95), size: 0.16, transparent: true, opacity: 0.9, depthWrite: false })));

    // Faint lines of latitude and longitude
    const grat: number[] = [];
    for (let lat = -60; lat <= 60; lat += 30)
      for (let lon = 0; lon < 360; lon += 4) {
        onSphere(lat, lon, R * 1.002, v);
        grat.push(v.x, v.y, v.z);
        onSphere(lat, lon + 4, R * 1.002, v);
        grat.push(v.x, v.y, v.z);
      }
    for (let lon = 0; lon < 360; lon += 30)
      for (let lat = -88; lat < 88; lat += 4) {
        onSphere(lat, lon, R * 1.002, v);
        grat.push(v.x, v.y, v.z);
        onSphere(lat + 4, lon, R * 1.002, v);
        grat.push(v.x, v.y, v.z);
      }
    const gg = new THREE.BufferGeometry();
    gg.setAttribute("position", new THREE.Float32BufferAttribute(grat, 3));
    globe.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.07, depthWrite: false })));

    // Sydney beacon
    const syd = onSphere(SYDNEY[0], SYDNEY[1]);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 16), new THREE.MeshBasicMaterial({ color: GOLD.clone().multiplyScalar(3) }));
    beacon.position.copy(syd);
    globe.add(beacon);
    const ringMat = new THREE.MeshBasicMaterial({ color: GOLD.clone().multiplyScalar(2), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.75, 48), ringMat);
    ring.position.copy(syd).multiplyScalar(1.004);
    ring.lookAt(syd.clone().multiplyScalar(2));
    globe.add(ring);
    const beam = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([syd, syd.clone().multiplyScalar(1.35)]),
      new THREE.LineBasicMaterial({ color: GOLD.clone().multiplyScalar(2.4), transparent: true, opacity: 0 }),
    );
    globe.add(beam);

    // Arcs out to the world
    const arcs = CITIES.map(([lat, lon], i) => {
      const end = onSphere(lat, lon);
      const mid = syd.clone().add(end).multiplyScalar(0.5);
      const lift = 1 + 0.08 + (syd.distanceTo(end) / (R * 2)) * 0.28;
      mid.setLength(R * lift);
      const curve = new THREE.QuadraticBezierCurve3(syd, mid, end);
      const geo = new THREE.TubeGeometry(curve, 80, 0.035, 6);
      const mat = new THREE.MeshBasicMaterial({ color: GOLD.clone().multiplyScalar(1.5), transparent: true, opacity: 0.8, depthWrite: false });
      const mesh = new THREE.Mesh(geo, mat);
      globe.add(mesh);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), new THREE.MeshBasicMaterial({ color: GOLD.clone().multiplyScalar(2.2) }));
      dot.position.copy(end);
      globe.add(dot);
      return { mesh, count: geo.index!.count, dot, delay: (i / CITIES.length) * 0.24 };
    });

    // Dust around it all
    const D = 500;
    const dp = new Float32Array(D * 3);
    for (let i = 0; i < D; i++) {
      onSphere(Math.random() * 180 - 90, Math.random() * 360, R * (1.6 + Math.random() * 3), v);
      dp.set([v.x, v.y, v.z], i * 3);
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
    const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: "#d9d2c5", size: 0.08, transparent: true, opacity: 0.4, depthWrite: false }));
    scene.add(dust);

    const startLon = -20;
    stage.start(({ p, time, reduced, mouse }) => {
      // 0 to 0.3: turn to Sydney and move in; 0.3 to 0.45: beacon; 0.45 to 0.8: arcs; then pull back
      const turn = easeInOut(smooth(0.03, 0.3, p));
      const spin = reduced ? 0 : time * 0.01;
      const lon = startLon + (SYDNEY[1] - startLon) * turn;
      const lat = 15 + (SYDNEY[0] * 0.7 - 15) * turn;
      globe.rotation.set(rad(lat), -rad(lon) + spin * (1 - turn), 0);

      const beaconOn = smooth(0.28, 0.4, p);
      const pulse = reduced ? 0.5 : (time * 0.6) % 1;
      ring.scale.setScalar(1 + pulse * 2.4 * beaconOn);
      ringMat.opacity = beaconOn * (1 - pulse) * 0.9;
      (beam.material as THREE.LineBasicMaterial).opacity = beaconOn;
      beacon.scale.setScalar(0.6 + beaconOn * 0.8);

      arcs.forEach((a) => {
        const t = smooth(0.45 + a.delay, 0.62 + a.delay, p);
        a.mesh.geometry.setDrawRange(0, Math.floor((a.count * t) / 3) * 3);
        a.mesh.visible = t > 0.001;
        a.dot.visible = t > 0.98;
      });

      const near = smooth(0.03, 0.3, p);
      const back = smooth(0.42, 0.8, p);
      const dist = 66 - near * 18 + back * 8;
      holder.position.x = small ? 0 : 4 + near * 6 - back * 0;
      holder.position.y = small ? 4 : 0;
      dust.rotation.y = reduced ? 0 : time * 0.01;
      camera.position.set(mouse.x * 1.5, -mouse.y * 1, dist);
      camera.lookAt(small ? 0 : 3, small ? 1 : 0, 0);
    });

    return stage.dispose;
  }, [progress]);

  return <div className="stage-scene" ref={mount} aria-hidden="true" />;
}
