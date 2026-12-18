// BFSNE27GS S24 R2Bump4_PanelFlip: round 2, Logo bumper direction 4. Owner: B. Real 3D (three.js, instanced).
// Idea: the stage is a wall of 90 rounded 3D panels. Wave after wave of flips rips across it from the outer edges
// inward, a beat apart, each wave turning the wall a new brand colour (Builder Blue, Accent, Graphite, Digital Blue,
// Safety Green, ...), panels popping toward the room as they turn, alternating vertical and horizontal flips. The last
// wave lands the hold pattern; the centre card opens on the logo and the name lands on 2 + 4.
// Hold (7-16 s, exact 9 s loop): a slow tilt wave keeps running outside-in through the panels, the card's node,
// outline and sheen move.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ShotCanvas, useT, useFrameLayout, DesignSpace } from "../lib/three.jsx";
import { FontProvider } from "../lib/bfs.jsx";
import { GS, LOOKS, per, env, useGsAssets, Seams, CentreCard, NameLockup, roundedRectShape, wx, wy, rgba, C, abs } from "../lib/gs.jsx";
import { clamp, segment, hash01, BFS_EASE } from "../lib/math.js";

export const meta = {
  job: "BFSNE27GS", shot: "S24", name: "R2Bump4_PanelFlip", owner: "B",
  title: "Round 2 Logo bumper 4: waves of 3D panel flips turn the wall through the brand colours, landing on the logo",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 16, seed: 2724,
  checkpoints: [0.4, 0.9, 1.5, 2.0, 2.6, 3.1, 3.7, 4.3, 5.2, 7, 11, 15.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const INTRO = 7, LOOP = 9;
const per9 = (t, k = 1, ph = 0) => per(t - INTRO, LOOP, k, ph);
const COLS = 6, ROWS = 3, GAP = 48;
const PW = (GS.SW - GAP * (COLS + 1)) / COLS, PH = (GS.H - GAP * (ROWS + 1)) / ROWS;
// Waves: start time, axis, main colour + accents. The last one is the hold pattern.
const WAVES = [
  { t: 0.15, ax: "y", main: C.builder_blue, acc: [C.digital_blue, C.accent_blue] },
  { t: 0.7, ax: "x", main: C.accent_blue, acc: [C.limestone_white, C.builder_blue] },
  { t: 1.25, ax: "y", main: C.graphite, acc: [C.safety_green, C.digital_blue] },
  { t: 1.8, ax: "x", main: C.digital_blue, acc: [C.builder_blue, C.limestone_white] },
  { t: 2.35, ax: "y", main: C.safety_green, acc: [C.graphite, C.limestone_white] },
  { t: 2.9, ax: "x", main: C.builder_red, acc: [C.builder_blue, C.graphite] },
  { t: 3.35, ax: "y", main: "HOLD" },
];
const DUR = 0.42;
const holdColour = (p) => {
  if (p.s === 0 || p.s === 4) { const h = p.j; return h < 0.36 ? C.graphite : h < 0.66 ? C.builder_blue : h < 0.9 ? C.accent_blue : C.safety_green; }
  return p.j < 0.62 ? C.dark_navy : C.builder_blue;                 // 2-4: deep panels behind the name and card
};

function usePanels() {
  return useMemo(() => {
    const out = [];
    for (let s = 0; s < 5; s++) for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
      const x = s * GS.SW + GAP + c * (PW + GAP) + PW / 2, y = GAP + r * (PH + GAP) + PH / 2;
      const u = Math.abs(x - GS.W / 2) / (GS.W / 2);
      out.push({ x, y, u, s, c, r, j: hash01(s, c, r, 9), k: hash01(s, c, r, 4) });
    }
    return out;
  }, []);
}
const colourAfter = (p, w) => {
  const W = WAVES[w];
  if (W.main === "HOLD") return holdColour(p);
  const h = hash01(p.s, p.c, p.r, w * 13);
  return h < 0.72 ? W.main : W.acc[h < 0.88 ? 0 : 1];
};

function Panels({ t, look }) {
  const P = usePanels();
  const { mesh } = useMemo(() => {
    const geo = new THREE.ExtrudeGeometry(roundedRectShape(PW, PH, 30), { depth: 34, bevelEnabled: true, bevelThickness: 6, bevelSize: 5, bevelSegments: 2, curveSegments: 6 });
    geo.translate(0, 0, -20);
    const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.45, metalness: 0 }), P.length);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(P.length * 3), 3);
    m.frustumCulled = false;
    return { mesh: m };
  }, [P.length]);
  useFrameLayout(() => {
    const o = new THREE.Object3D(), col = new THREE.Color();
    const w8 = env(t, 5.2, INTRO);
    P.forEach((p, i) => {
      let rx = 0, ry = 0, z = 0, colour = null, vis = 1;
      // which wave is this panel in?
      let done = -1, cur = -1, prog = 0;
      WAVES.forEach((W, wi) => {
        const st = W.t + (1 - p.u) * 0.5 + p.k * 0.06;
        if (t >= st + DUR) done = wi; else if (t >= st && cur < 0) { cur = wi; prog = (t - st) / DUR; }
      });
      if (done < 0 && cur < 0) vis = 0;                           // before the first wave reaches it: hidden
      if (cur === 0) { const e = BFS_EASE.drop(prog); ry = (1 - e) * Math.PI * 0.5 * Math.sign(p.x - GS.W / 2 || 1); colour = colourAfter(p, 0); z = 260 * Math.sin(Math.PI * e); }
      else if (cur > 0) {
        const e = BFS_EASE.reveal(prog), ang = e * Math.PI;
        if (WAVES[cur].ax === "y") ry = ang * Math.sign(GS.W / 2 - p.x || 1); else rx = ang;
        colour = colourAfter(p, e < 0.5 ? cur - 1 : cur);
        z = 300 * Math.sin(Math.PI * e);
      } else if (done >= 0) colour = colourAfter(p, done);
      // hold: a slow tilt wave outside-in
      const tilt = Math.pow(Math.max(0, per9(t, 2, p.u * 0.8)), 3);
      ry += w8 * 0.2 * tilt * Math.sign(GS.W / 2 - p.x || 1);
      z += w8 * 60 * tilt;
      o.position.set(wx(p.x), wy(p.y), z);
      o.rotation.set(rx, ry, 0);
      o.scale.setScalar(vis ? 1 : 1e-4);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      col.set(colour || C.dark_navy);
      mesh.setColorAt(i, col);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
  }, [t]);
  return <primitive object={mesh} />;
}

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = LOOKS.dark;
  if (!a) return null;
  const design = { W: GS.W, H: GS.H };
  const th = t - INTRO, live = env(t, 5.2, INTRO);
  return (
    <AbsoluteFill style={{ background: C.dark_navy }}>
      <DesignSpace design={design}>
        <div style={abs({ left: 0, top: 0, width: GS.W, height: GS.H, background: C.dark_navy })} />
      </DesignSpace>
      <AbsoluteFill>
        <ShotCanvas design={design} fov={10} far={60000}>
          <ambientLight intensity={1.35} />
          <hemisphereLight args={["#FFFFFF", "#22357A", 0.6]} />
          <directionalLight position={[-6000, 7000, 12000]} intensity={1.3} />
          <directionalLight position={[7000, -3000, 6000]} intensity={0.45} color={"#BFD6FF"} />
          <Panels t={t} look={look} />
        </ShotCanvas>
      </AbsoluteFill>
      <DesignSpace design={design}>
        <FontProvider font={a.font}>
          <NameLockup look={look} cx={GS.cx(1)} p={segment(t, 4.3, 6.1)} t={th} L={LOOP} live={live} />
          <NameLockup look={look} cx={GS.cx(3)} p={segment(t, 4.3, 6.1)} t={th} L={LOOP} live={live} />
          <CentreCard look={look} logo={a.logo.url} mode="logo" t={th} L={LOOP} reveal={segment(t, 4.0, 5.6)} live={live} />
        </FontProvider>
        <Seams look={look} />
      </DesignSpace>
    </AbsoluteFill>
  );
}
