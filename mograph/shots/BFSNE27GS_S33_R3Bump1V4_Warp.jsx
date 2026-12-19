// BFSNE27GS S33 R3Bump1V4_Warp: round 3, Logo bumper 1 V4 = Bumper 1 V2 + elements of Bumper 3 (S23 Warp). Owner: B.
// DOM (kit mograph/lib/gs_takeover.jsx) over and under a real 3D layer (three.js).
// The crossing streaks and lanes open as in V2, then the lanes carry on off the far side and reveal Bumper 3's flight:
// brand bars, squares and Digital Blue offset frames accelerating to warp, every shape streaking (this replaces the 2D
// zoom-through). The crossing Graphite swipe and the multi-colour squares cover the brake; the hold opens with the
// flight still cruising slowly behind the panels (exactly one field period per 9 s loop, a frame passing every 4.5 s).
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ShotCanvas, useT, useFrameLayout, useDesign } from "../lib/three.jsx";
import { FontProvider } from "../lib/bfs.jsx";
import { GS, LOOKS, env, useGsAssets, Seams, PunchStage, roundedFrameShape, C } from "../lib/gs.jsx";
import { rng, clamp, lerp, smoothstep } from "../lib/math.js";
import { INTRO, LOOP, punchAt, CrossStreaks, CrossBands, CrossSwipe, MosaicSquares, HoldBack, HoldFront } from "../lib/gs_takeover.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S33", name: "R3Bump1V4_Warp", owner: "B",
  title: "Round 3 Logo bumper 1 V4: Bumper 1 with Bumper 3's 3D warp flight in place of the zoom, swipe, squares, logo",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 16, seed: 2733,
  checkpoints: [0.4, 0.9, 1.4, 1.7, 2.0, 2.4, 2.8, 3.3, 3.6, 3.9, 4.4, 5.2, 7, 11, 15.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const HALFP = 12000, PZ = HALFP * 2, CRUISE = HALFP / LOOP;
// Travel: cruise + warp (1.35-2.2 s up, 2.9-3.8 s down), integrated once at a fixed step (frame-pure).
const speed = (t) => CRUISE + 24000 * smoothstep(1.35, 2.2, t) * (1 - smoothstep(2.9, 3.8, t));
const STEP = 1 / 600;
const TABLE = (() => { const n = Math.ceil(INTRO / STEP) + 2, a = new Float64Array(n); for (let i = 1; i < n; i++) a[i] = a[i - 1] + speed((i - 0.5) * STEP) * STEP; return a; })();
const travel = (t) => { if (t >= INTRO) return TABLE[Math.round(INTRO / STEP)] + CRUISE * (t - INTRO); const f = t / STEP, i = Math.floor(f); return lerp(TABLE[i], TABLE[i + 1], f - i); };
// visibility of the 3D layer: in for the warp, softer in the hold
const vis = (t) => env(t, 1.3, 1.65) * (1 - 0.4 * env(t, 4.15, 5.2));

const PAL = [C.builder_blue, C.accent_blue, C.digital_blue, C.digital_blue, C.safety_green, C.limestone_white, C.builder_red];
const PW = [4, 4, 3, 2, 2, 1.2, 0.4];
const pick = (h) => { const tot = PW.reduce((a, b) => a + b, 0); let x = h * tot; for (let i = 0; i < PAL.length; i++) { x -= PW[i]; if (x <= 0) return i; } return 0; };

function useField() {
  return useMemo(() => {
    const r = rng(meta.seed), out = [];
    for (let i = 0; i < 900; i++) {
      let x, y;
      do { x = (r() - 0.5) * 22000; y = (r() - 0.5) * 3400; } while (Math.abs(y) < 640 && Math.abs(x) < 6400);   // middle band of 2-4 clear
      const kind = r(), z0 = r() * HALFP;
      const it = kind < 0.6 ? { w: 30 + r() * 60, h: 12 + r() * 30, len: 300 + r() * 900 } : kind < 0.9 ? { w: 60 + r() * 140, h: 0, len: 14 } : { w: 400 + r() * 900, h: 18 + r() * 20, len: 18 };
      if (kind >= 0.6 && kind < 0.9) it.h = it.w;
      const col = new THREE.Color(PAL[pick(r())]);
      out.push({ x, y, z0, ...it, col }, { x, y, z0: z0 + HALFP, ...it, col });
    }
    return out;
  }, []);
}
function Field({ t, D }) {
  const F = useField();
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true }), F.length);
    F.forEach((f, i) => m.setColorAt(i, f.col));
    m.frustumCulled = false;
    return m;
  }, [F]);
  useFrameLayout(() => {
    const o = new THREE.Object3D(), cz = travel(t);
    const streak = (t < INTRO ? speed(t) : CRUISE) * 0.09;
    F.forEach((f, i) => {
      const z = D + 300 - (((f.z0 - cz) % PZ) + PZ) % PZ;
      o.position.set(f.x, f.y, z); o.scale.set(f.w, f.h, f.len + streak); o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.material.opacity = vis(t);
    mesh.visible = vis(t) > 0.001;
  }, [t, D]);
  return <primitive object={mesh} />;
}
function Frames({ t, D }) {
  const frames = useMemo(() => [0, 1].map((k) => {
    const g = new THREE.Group();
    const a = new THREE.Mesh(new THREE.ShapeGeometry(roundedFrameShape(17600, 2240, 90, 26), 8), new THREE.MeshBasicMaterial({ color: C.digital_blue, transparent: true }));
    const b = new THREE.Mesh(new THREE.ShapeGeometry(roundedFrameShape(17600, 2240, 90, 12), 8), new THREE.MeshBasicMaterial({ color: C.limestone_white, transparent: true }));
    b.position.set(160, -110, -60);
    g.add(a); g.add(b);
    return { g, mats: [a.material, b.material], z0: k * (HALFP / 2) };
  }), []);
  useFrameLayout(() => {
    const cz = travel(t), v = vis(t);
    frames.forEach((F) => {
      const z = D - 200 - (((F.z0 - cz) % PZ) + PZ) % (PZ / 2);
      F.g.position.set(0, -20, z);
      const far = clamp((z - (D - 200 - PZ / 2)) / 2500), near = clamp((D - 200 - z) / 700);
      F.mats.forEach((m, j) => { m.opacity = v * far * near * (j ? 0.6 : 1); });
    });
  }, [t, D]);
  return frames.map((F, i) => <primitive key={i} object={F.g} />);
}
function World({ t }) {
  const { D } = useDesign();
  return (<><Frames t={t} D={D} /><Field t={t} D={D} /></>);
}

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = LOOKS.dark;
  if (!a) return null;
  const punch = punchAt(t, [0.92, 1.45, 3.45, 4.02, 4.2]);
  return (
    <AbsoluteFill style={{ background: C.dark_navy }}>
      <PunchStage background={C.dark_navy}><HoldBack /></PunchStage>
      <AbsoluteFill>
        <ShotCanvas design={{ W: GS.W, H: GS.H }} fov={10} near={20} far={60000}>
          <fog attach="fog" args={[C.dark_navy, 16000, 33000]} />
          <World t={t} />
        </ShotCanvas>
      </AbsoluteFill>
      <PunchStage punch={punch}>
        <FontProvider font={a.font}>
          {t >= 3.9 && <HoldFront t={t} look={look} logo={a.logo.url} />}
          {t < 2.3 && <CrossBands t={t} exit={1.4} />}
          {t < 3.0 && <CrossStreaks t={t} seed={meta.seed} />}
          <CrossSwipe t={t} seed={meta.seed + 5} />
          <MosaicSquares t={t} />
        </FontProvider>
      </PunchStage>
      <PunchStage><Seams look={look} /></PunchStage>
    </AbsoluteFill>
  );
}
