// BFSNE27GS S06 Plate1_FramingField: Sessions animated backplate variation 1, light look (round 1 motion test). Owner: B.
// Real 3D (three.js). Dark look: S16. 24 s seamless loop (frame 720 = frame 0).
//
// Idea: the framing world of Logo bumper 1 at rest. Two layers of stud walls recede toward the centre on 1 + 5 and
// glide slowly inward along themselves like a production line (exactly 2 stud spacings per loop, so it wraps without a
// seam); their plates run on across 2 + 4 into the centre card. A soft Digital Blue pulse rides the framing outside-in
// twice a loop. Centre: the card with logo + BUILT FOR HOW YOU BUILD, moving gently and safe to freeze on any frame.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ShotCanvas, CameraRig, useT, useFrameLayout, DesignSpace } from "../lib/three.jsx";
import { FontProvider } from "../lib/bfs.jsx";
import { GS, LOOKS, per, useGsAssets, Backdrop, Seams, CentreCard } from "../lib/gs.jsx";
import { clamp, lerp } from "../lib/math.js";

export const meta = {
  job: "BFSNE27GS", shot: "S06", name: "Plate1_FramingField", owner: "B", look: "light",
  title: "Sessions backplate 1 (light): stud walls glide inward on the outer screens, plates lead to the centre card",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 24, seed: 2706,
  checkpoints: [0, 4, 8, 12, 16, 20, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const L = 24, SP = 380, STEPS = 2;              // the studs travel STEPS spacings per loop (even: blocking alternates)
const STUD = { len: 2100, th: 56, dp: 200 };
const wall = (P, Q) => { const dx = Q[0] - P[0], dz = Q[1] - P[1]; const len = Math.hypot(dx, dz); return { P, len, yaw: Math.atan2(-dz, dx), at: (s) => [P[0] + (dx * s) / len, P[1] + (dz * s) / len] }; };
const WALLS = [
  { w: wall([-10200, 3500], [-6400, -2200]), y: 0, fade: 1 },
  { w: wall([-11600, -1500], [-7600, -7800]), y: 160, fade: 0.55 },
];
const RUN = wall([-6400, -2200], [-1700, -6600]);

function shadedBox(shade) {
  const g = new THREE.BoxGeometry(1, 1, 1);
  const col = new Float32Array(72);
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) col.fill(shade[f], (f * 4 + v) * 3, (f * 4 + v) * 3 + 3);
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
}

// Moving members: studs + blocking per wall (positions along the wall wrap with period SP * n).
function useField(look) {
  return useMemo(() => {
    const items = [];
    for (const side of [-1, 1]) WALLS.forEach((W, wi) => {
      const n = 2 * Math.ceil((W.w.len / SP + 1) / 2);
      for (let i = 0; i < n; i++) {
        items.push({ side, W, wi, i, n, kind: "stud" });
        items.push({ side, W, wi, i, n, kind: "block" });
      }
      for (const y of [-STUD.len / 2 - 28, STUD.len / 2 + 28, STUD.len / 2 + 84]) items.push({ side, W, wi, kind: "plate", y });
    });
    for (const side of [-1, 1]) for (const y of [-STUD.len / 2 - 28, STUD.len / 2 + 28]) for (let k = 0; k < 14; k++) items.push({ side, kind: "run", y, k });
    const geo = shadedBox(look.key === "dark" ? [0.8, 0.8, 0.92, 0.7, 1, 1] : [1.7, 1.7, 2.3, 0.8, 1, 1]);
    const mat = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.62, metalness: 0, vertexColors: true });
    const mesh = new THREE.InstancedMesh(geo, mat, items.length);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(items.length * 3), 3);
    mesh.frustumCulled = false;
    return { items, mesh, base: new THREE.Color(look.solid), hi: new THREE.Color("#14C0FF"), bg: new THREE.Color(look.bg) };
  }, [look]);
}

function Field({ look, t }) {
  const F = useField(look);
  useFrameLayout(() => {
    const o = new THREE.Object3D(), c = new THREE.Color();
    const shift = (t / L) * SP * STEPS;
    const total = WALLS[0].w.len + RUN.len;
    const pulseAt = (u) => { const ph = ((t / (L / 2)) % 1 + 1) % 1, d = (((ph - u) % 1) + 1) % 1; return d < 0.25 ? Math.sin((d / 0.25) * Math.PI) * 0.7 : 0; };
    F.items.forEach((it, idx) => {
      let pos, size, yaw, u, vis = 1, fade = 1;
      if (it.kind === "run") {
        const seg = RUN.len / 14, [x, z] = RUN.at(seg * (it.k + 0.5));
        pos = [x, it.y, z]; size = [seg - 10, 56, STUD.dp]; yaw = RUN.yaw; u = (WALLS[0].w.len + seg * (it.k + 0.5)) / total;
      } else if (it.kind === "plate") {
        const [x, z] = it.W.w.at(it.W.w.len / 2);
        pos = [x, it.y + it.W.y, z]; size = [it.W.w.len, 56, STUD.dp]; yaw = it.W.w.yaw; u = 0.3; fade = it.W.fade;
      } else {
        const period = it.n * SP;
        let s = (((it.i * SP + shift + (it.kind === "block" ? SP / 2 : 0)) % period) + period) % period;
        if (s > it.W.w.len) vis = 0;
        const [x, z] = it.W.w.at(Math.min(s, it.W.w.len));
        const end = clamp((it.W.w.len - s) / 500);              // thin out and fade at the inner end
        pos = [x, (it.kind === "block" ? (it.i % 2 ? 90 : -30) : 0) + it.W.y, z];
        size = it.kind === "stud" ? [STUD.th * end, STUD.len, STUD.dp * end] : [324, 56 * end, STUD.dp * end];
        yaw = it.W.w.yaw; u = s / total; fade = it.W.fade * end;
      }
      o.position.set(pos[0] * it.side, pos[1], pos[2]);
      o.rotation.set(0, yaw * it.side, 0);
      o.scale.set(size[0] * vis + 1e-4, size[1] * vis + 1e-4, size[2] * vis + 1e-4);
      o.updateMatrix();
      F.mesh.setMatrixAt(idx, o.matrix);
      c.copy(F.bg).lerp(F.base, fade).lerp(F.hi, pulseAt(u) * fade);
      F.mesh.setColorAt(idx, c);
    });
    F.mesh.instanceMatrix.needsUpdate = true;
    F.mesh.instanceColor.needsUpdate = true;
  }, [t]);
  return <primitive object={F.mesh} />;
}

const rig = (t, d) => ({ position: [0, 25 * per(t, L, 1, 0.25), d.D + 220 * per(t, L, 1)], target: [0, 0, 0] });

export default function Shot({ meta: m, assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = LOOKS[m.look || "light"];
  if (!a) return null;
  const design = { W: GS.W, H: GS.H };
  return (
    <AbsoluteFill>
      <DesignSpace design={design}><Backdrop look={look} glow={0.5} grid /></DesignSpace>
      <AbsoluteFill>
        <ShotCanvas design={design} fov={10} far={60000}>
          <fog attach="fog" args={[look.bg, 13000, 24000]} />
          <ambientLight intensity={look.key === "dark" ? 1.0 : 1.2} />
          <hemisphereLight args={["#FFFFFF", look.key === "dark" ? "#1D3070" : "#AEB9D6", 0.6]} />
          <directionalLight position={[-6000, 9000, 14000]} intensity={2.0} />
          <directionalLight position={[8000, -2000, 6000]} intensity={0.55} color={"#BFD6FF"} />
          <CameraRig rig={rig} />
          <Field look={look} t={t} />
        </ShotCanvas>
      </AbsoluteFill>
      <DesignSpace design={design}>
        <FontProvider font={a.font}><CentreCard look={look} logo={a.logo.url} mode="plate" t={t} L={L} /></FontProvider>
        <Seams look={look} />
      </DesignSpace>
    </AbsoluteFill>
  );
}
