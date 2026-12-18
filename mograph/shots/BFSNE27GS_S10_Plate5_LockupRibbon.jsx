// BFSNE27GS S10 Plate5_LockupRibbon: Sessions animated backplate variation 5, light look (round 1 motion test; the one
// that pushes further). Owner: B. Real 3D (three.js). Dark look: S20. 24 s seamless loop.
//
// Idea: BUILT FOR HOW YOU BUILD in solid 3D Brother 1816 (Medium + Extra Bold), set along two walls that recede from
// the outer edges into the centre, gliding slowly inward like a ticker (exactly one phrase length per loop, so it wraps
// without a seam) and passing behind the centre card. A Digital Blue rail under each band carries square nodes at the
// same pace. Centre: the card with logo + lockup, moving gently and safe to freeze on any frame.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ShotCanvas, CameraRig, useT, useFrameLayout, DesignSpace } from "../lib/three.jsx";
import { FontProvider, C } from "../lib/bfs.jsx";
import { GS, LOOKS, per, useGsAssets, Backdrop, Seams, CentreCard, textGlyphs } from "../lib/gs.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S10", name: "Plate5_LockupRibbon", owner: "B", look: "light",
  title: "Sessions backplate 5 (light): 3D BUILT FOR HOW YOU BUILD glides inward along receding walls behind the card",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 24, seed: 2710,
  checkpoints: [0, 4, 8, 12, 16, 20, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const L = 24, SIZE = 720, GAP = 520;
const P0 = [-10600, 3000], P1 = [-1400, -5600];   // the left band's path; the right band is its mirror (side +1)
const PDX = P1[0] - P0[0], PDZ = P1[1] - P0[1], PLEN = Math.hypot(PDX, PDZ), YAW = Math.atan2(-PDZ, PDX) * 0.85;
const at = (s) => [P0[0] + (PDX * s) / PLEN, P0[1] + (PDZ * s) / PLEN];

function useBand(font, look) {
  return useMemo(() => {
    const dark = look.key === "dark";
    const face = new THREE.MeshStandardMaterial({ color: dark ? C.builder_blue : "#FFFFFF", roughness: 0.5 });
    const face2 = new THREE.MeshStandardMaterial({ color: dark ? "#1E3FB8" : "#FFFFFF", roughness: 0.45 });
    const side = new THREE.MeshStandardMaterial({ color: dark ? C.accent_blue : C.digital_blue, roughness: 0.4 });
    const a = textGlyphs(font, "BUILT FOR HOW", { weight: "medium", size: SIZE, tracking: -13, depth: 70, bevel: 6 });
    const b = textGlyphs(font, "YOU BUILD", { weight: "extrabold", size: SIZE * 1.12, tracking: -11, depth: 90, bevel: 7 });
    const glyphs = [...a.glyphs.map((g) => ({ ...g, mat: [face, side] })), ...b.glyphs.map((g) => ({ ...g, x: g.x + a.width + SIZE * 0.32, mat: [face2, side] }))];
    const period = a.width + SIZE * 0.32 + b.width + GAP;
    const copies = Math.ceil(PLEN / period) + 1;
    const nodeGeo = new THREE.BoxGeometry(70, 70, 70), nodeMat = new THREE.MeshStandardMaterial({ color: C.digital_blue, emissive: C.digital_blue, emissiveIntensity: 0.25 });
    const railGeo = new THREE.BoxGeometry(PLEN, 12, 12), railMat = new THREE.MeshStandardMaterial({ color: C.digital_blue, emissive: C.digital_blue, emissiveIntensity: 0.3 });
    const items = [];
    for (const side of [-1, 1]) {
      for (let c = 0; c < copies; c++) {
        for (const g of glyphs) items.push({ mesh: new THREE.Mesh(g.geo, g.mat), side, x: g.x + c * period, w: g.w });
        items.push({ mesh: new THREE.Mesh(nodeGeo, nodeMat), side, x: c * period - GAP / 2, node: true });
      }
      const rail = new THREE.Mesh(railGeo, railMat);
      const [mx, mz] = at(PLEN / 2);
      rail.position.set(mx * -side, -SIZE * 0.36 - 150, mz);
      rail.rotation.set(0, (YAW / 0.85) * -side, 0);
      items.push({ mesh: rail, rail: true });
    }
    return { items, period, copies };
  }, [font, look]);
}

function Band({ font, look, t }) {
  const B = useBand(font, look);
  useFrameLayout(() => {
    const shift = (t / L) * B.period, span = B.period * B.copies;
    for (const it of B.items) {
      if (it.rail) continue;
      // left band: phrase reads left to right and travels right; right band mirrors the path, not the letters
      const s0 = it.side < 0 ? it.x + shift : (B.period - it.x) + shift;
      const s = (((s0 % span) + span) % span) - B.period * 0.5;
      const vis = s > -400 && s < PLEN + 400;
      const [x, z] = at(Math.max(-400, Math.min(PLEN + 400, s)));
      it.mesh.visible = vis;
      it.mesh.position.set(x * -it.side, it.node ? -SIZE * 0.36 - 150 : -SIZE * 0.36, z);
      it.mesh.rotation.set(0, YAW * -it.side, 0);
    }
  }, [t]);
  return B.items.map((it, i) => <primitive key={i} object={it.mesh} />);
}

const rig = (t, d) => ({ position: [0, 20 * per(t, L, 1, 0.25), d.D + 200 * per(t, L, 1)], target: [0, 0, 0] });

export default function Shot({ meta: m, assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = LOOKS[m.look || "light"];
  if (!a) return null;
  const design = { W: GS.W, H: GS.H };
  return (
    <AbsoluteFill>
      <DesignSpace design={design}><Backdrop look={look} glow={0.55} grid /></DesignSpace>
      <AbsoluteFill>
        <ShotCanvas design={design} fov={10} far={60000}>
          <fog attach="fog" args={[look.bg, 12500, 22000]} />
          <ambientLight intensity={look.key === "dark" ? 1.0 : 1.15} />
          <hemisphereLight args={["#FFFFFF", look.key === "dark" ? "#1D3070" : "#AEB9D6", 0.6]} />
          <directionalLight position={[-7000 + 3000 * per(t, L, 1), 8000, 12000]} intensity={1.9} />
          <directionalLight position={[8000, -3000, 6000]} intensity={0.5} color={"#BFD6FF"} />
          <CameraRig rig={rig} />
          <Band font={a.font} look={look} t={t} />
        </ShotCanvas>
      </AbsoluteFill>
      <DesignSpace design={design}>
        <FontProvider font={a.font}><CentreCard look={look} logo={a.logo.url} mode="plate" t={t} L={L} /></FontProvider>
        <Seams look={look} />
      </DesignSpace>
    </AbsoluteFill>
  );
}
