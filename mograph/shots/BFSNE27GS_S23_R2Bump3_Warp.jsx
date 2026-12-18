// BFSNE27GS S23 R2Bump3_Warp: round 2, Logo bumper direction 3. Owner: B. Real 3D (three.js).
// Idea: a camera flight through a field of brand shapes (bars, squares, Digital Blue offset frames) that accelerates to
// warp speed, every shape streaking with its speed, the frames whooshing past across all five screens; then it brakes
// hard into the hold, the centre card opening on the logo and the name landing on 2 + 4 in a clear middle band.
// Hold (7-16 s, exact 9 s loop): the flight keeps cruising slowly (exactly one field period per loop), a frame passes
// every 4.5 s, the card's node, outline and sheen move.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ShotCanvas, useT, useFrameLayout, DesignSpace, useDesign } from "../lib/three.jsx";
import { FontProvider } from "../lib/bfs.jsx";
import { GS, LOOKS, env, useGsAssets, Seams, CentreCard, NameLockup, roundedFrameShape, rgba, C, abs } from "../lib/gs.jsx";
import { rng, clamp, lerp, segment, smoothstep } from "../lib/math.js";

export const meta = {
  job: "BFSNE27GS", shot: "S23", name: "R2Bump3_Warp", owner: "B",
  title: "Round 2 Logo bumper 3: warp-speed flight through brand shapes and frames, brakes into the logo hold",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 16, seed: 2723,
  checkpoints: [0.3, 1.0, 1.8, 2.6, 3.3, 3.9, 4.4, 5.2, 7, 11, 15.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const INTRO = 7, LOOP = 9, HALFP = 12000, PZ = HALFP * 2, CRUISE = HALFP / LOOP;
// Camera travel: cruise + a warp bump (0.25-1.6 s up, 3.2-4.3 s down), integrated once at a fixed step (frame-pure).
const speed = (t) => CRUISE + 21000 * smoothstep(0.25, 1.6, t) * (1 - smoothstep(3.2, 4.3, t)) + 2600 * (1 - smoothstep(0, 0.6, t));
const STEP = 1 / 600;
const TABLE = (() => { const n = Math.ceil(INTRO / STEP) + 2, a = new Float64Array(n); for (let i = 1; i < n; i++) a[i] = a[i - 1] + speed((i - 0.5) * STEP) * STEP; return a; })();
const travel = (t) => { if (t >= INTRO) return TABLE[Math.round(INTRO / STEP)] + CRUISE * (t - INTRO); const f = t / STEP, i = Math.floor(f); return lerp(TABLE[i], TABLE[i + 1], f - i); };

const PAL = [C.builder_blue, C.accent_blue, C.digital_blue, C.digital_blue, C.graphite, C.safety_green, C.limestone_white, C.builder_red];
const PW = [4, 4, 3, 2, 2, 2, 1.2, 0.4];
const pick = (h) => { const tot = PW.reduce((a, b) => a + b, 0); let x = h * tot; for (let i = 0; i < PAL.length; i++) { x -= PW[i]; if (x <= 0) return i; } return 0; };

function useField() {
  return useMemo(() => {
    const r = rng(meta.seed), out = [];
    for (let i = 0; i < 900; i++) {
      let x, y;
      do { x = (r() - 0.5) * 22000; y = (r() - 0.5) * 3400; } while (Math.abs(y) < 640 && Math.abs(x) < 6400);   // keep the middle band of 2-4 clear
      const kind = r();
      const z0 = r() * HALFP;
      const it = kind < 0.6 ? { w: 30 + r() * 60, h: 12 + r() * 30, len: 300 + r() * 900 } : kind < 0.9 ? { w: 60 + r() * 140, h: 60 + r() * 140, len: 14 } : { w: 400 + r() * 900, h: 18 + r() * 20, len: 18 };
      if (kind >= 0.6 && kind < 0.9) it.h = it.w;                                                  // squares
      const col = new THREE.Color(PAL[pick(r())]);
      out.push({ x, y, z0, ...it, col }, { x, y, z0: z0 + HALFP, ...it, col });                   // field repeats every HALFP
    }
    return out;
  }, []);
}

function Field({ t, D }) {
  const F = useField();
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: "#FFFFFF" }), F.length);
    F.forEach((f, i) => m.setColorAt(i, f.col));
    m.frustumCulled = false;
    return m;
  }, [F]);
  useFrameLayout(() => {
    const o = new THREE.Object3D();
    const cz = travel(t), v = speed(Math.min(t, INTRO - 0.001));
    const streak = (t < INTRO ? v : CRUISE) * 0.09;
    F.forEach((f, i) => {
      const z = D + 300 - (((f.z0 - cz) % PZ) + PZ) % PZ;      // from D + 300 - PZ (far) up to just behind the camera
      o.position.set(f.x, f.y, z);
      o.scale.set(f.w, f.h, f.len + streak);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [t, D]);
  return <primitive object={mesh} />;
}

// Digital Blue offset frames (two outlines each), every HALFP / 2 along the path, so one passes every 4.5 s in the hold.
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
    const cz = travel(t);
    frames.forEach((F) => {
      const z = D - 200 - (((F.z0 - cz) % PZ) + PZ) % (PZ / 2);
      F.g.position.set(0, -20, z);
      const far = clamp((z - (D - 200 - PZ / 2)) / 2500), near = clamp((D - 200 - z) / 700);
      F.mats.forEach((m, j) => { m.opacity = far * near * (j ? 0.6 : 1); });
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
  const design = { W: GS.W, H: GS.H };
  const th = t - INTRO, live = env(t, 5.2, INTRO);
  // a flash on the brake (Limestone, very short) and a darkening of the middle band as the hold arrives
  const flash = Math.exp(-Math.max(0, t - 3.55) * 14) * (t >= 3.55 ? 1 : 0) * 0.55;
  return (
    <AbsoluteFill style={{ background: C.dark_navy }}>
      <DesignSpace design={design}>
        <div style={abs({ left: 0, top: 0, width: GS.W, height: GS.H, background: C.dark_navy })} />
        <div style={abs({ left: GS.W / 2 - 9000, top: GS.H / 2 - 2600, width: 18000, height: 5200, opacity: 0.55, background: `radial-gradient(closest-side, ${rgba(C.builder_blue, 0.95)}, ${rgba(C.builder_blue, 0)})` })} />
      </DesignSpace>
      <AbsoluteFill>
        <ShotCanvas design={design} fov={10} near={20} far={60000}>
          <fog attach="fog" args={[C.dark_navy, 16000, 33000]} />
          <World t={t} />
        </ShotCanvas>
      </AbsoluteFill>
      <DesignSpace design={design}>
        <div style={abs({ left: 0, top: 0, width: GS.W, height: GS.H, opacity: 0.88 * env(t, 3.7, 5.2),
          background: `linear-gradient(180deg, ${rgba(C.dark_navy, 0)} 8%, ${rgba(C.dark_navy, 1)} 30%, ${rgba(C.dark_navy, 1)} 70%, ${rgba(C.dark_navy, 0)} 92%)`,
          WebkitMaskImage: "linear-gradient(90deg, transparent 12%, #000 22%, #000 78%, transparent 88%)", maskImage: "linear-gradient(90deg, transparent 12%, #000 22%, #000 78%, transparent 88%)" })} />
        <FontProvider font={a.font}>
          <NameLockup look={look} cx={GS.cx(1)} p={segment(t, 4.2, 6.0)} t={th} L={LOOP} live={live} />
          <NameLockup look={look} cx={GS.cx(3)} p={segment(t, 4.2, 6.0)} t={th} L={LOOP} live={live} />
          <CentreCard look={look} logo={a.logo.url} mode="logo" t={th} L={LOOP} reveal={segment(t, 3.7, 5.3)} live={live} />
        </FontProvider>
        <div style={abs({ left: 0, top: 0, width: GS.W, height: GS.H, background: C.limestone_white, opacity: flash })} />
        <Seams look={look} />
      </DesignSpace>
    </AbsoluteFill>
  );
}
