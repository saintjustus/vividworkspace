// BFSNE27GS S05 LogoBump5_FramePortal: Logo bumper variation 5, light look (round 1 motion test; the one that pushes
// further). Owner: B. Real 3D (three.js). Dark look: S15.
//
// Idea: the brand's offset rounded frame becomes architecture. Huge frames launch from right in front of the room and
// recede into depth one after another, so their sides sweep in across 1 + 5, through 2 + 4 and close on the centre,
// where the last one lands round the card and the logo opens. The parked frames stay as nested pillars of depth on
// 1 + 5 and beside the card, like a stage inside the stage.
// Hold (7-16 s, seamless 9 s loop): the nested frames breathe in depth, a Digital Blue pulse steps through them from
// the outside in, the card's node, outline and sheen drift.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ShotCanvas, CameraRig, useT, useFrameLayout, DesignSpace, useDesign } from "../lib/three.jsx";
import { FontProvider, C } from "../lib/bfs.jsx";
import { GS, LOOKS, per, env, useGsAssets, Backdrop, Seams, CentreCard, NameLockup, roundedFrameShape } from "../lib/gs.jsx";
import { clamp, lerp, segment, BFS_EASE } from "../lib/math.js";

export const meta = {
  job: "BFSNE27GS", shot: "S05", name: "LogoBump5_FramePortal", owner: "B", look: "light",
  title: "Logo bumper 5 (light): giant offset frames recede into depth, sweeping in from the outer screens to the logo card",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 16, seed: 2705,
  checkpoints: [0.5, 1.2, 2.0, 2.8, 3.6, 4.6, 7, 9.5, 12, 15.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const INTRO = 7, LOOP = 9;
const per9 = (t, k = 1, ph = 0) => per(t - INTRO, LOOP, k, ph);
const HW = 1400, HH = 640;
// Parked frames: where their sides land on screen (half-width, design px), thickness, colour role. Outer first.
const PARK = [
  { X: 8300, th: 46, role: "panel" },
  { X: 7300, th: 22, role: "line" },
  { X: 6300, th: 56, role: "panel2" },
  { X: 5500, th: 18, role: "line" },
  { X: 1720, th: 26, role: "panel2" },
  { X: 1560, th: 14, role: "line" },
];

function useFrames(look) {
  return useMemo(() => PARK.map((P, k) => {
    const geo = new THREE.ExtrudeGeometry(roundedFrameShape(HW * 2, HH * 2, 46, P.th), { depth: P.role === "line" ? 14 : 40, bevelEnabled: false, curveSegments: 8 });
    const color = look[P.role];
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0, emissive: new THREE.Color(C.digital_blue), emissiveIntensity: 0 });
    return { ...P, k, mesh: new THREE.Mesh(geo, mat), mat };
  }), [look]);
}

function Frames({ look, t }) {
  const frames = useFrames(look);
  const { D } = useDesign();
  useFrameLayout(() => {
    const w = env(t, 5.5, INTRO);
    frames.forEach((F) => {
      const zPark = D * (1 - HW / F.X);
      const ta = 0.1 + F.k * 0.42, e = BFS_EASE.drop(segment(t, ta, ta + 1.9));
      const zStart = D - 120;
      const z0 = lerp(zStart, zPark, e), z = z0 - w * (D - zPark) * 0.012 * per9(t, 1, F.k * 0.11);
      F.mesh.position.set(0, -20, z - (F.role === "line" ? 30 : 0));
      F.mesh.visible = t >= ta;
      // pulse: once on landing, then steps through the frames outside-in in the hold
      const land = Math.exp(-Math.max(0, t - ta - 1.9) * 2.5) * (e >= 1 ? 1 : 0);
      const ph = (((t - INTRO) / (LOOP / 2)) % 1 + 1) % 1, d = (((ph - F.k / PARK.length) % 1) + 1) % 1;
      const hold = d < 0.2 ? Math.sin((d / 0.2) * Math.PI) : 0;
      F.mat.emissiveIntensity = clamp(land * 0.7 * (1 - w) + hold * 0.55 * w);
    });
  }, [t, D]);
  return frames.map((F, i) => <primitive key={i} object={F.mesh} />);
}

function rig(t, d) {
  const w = env(t, 5, INTRO);
  return { position: [0, w * 10 * per9(t, 1, 0.25), d.D + w * 20 * per9(t, 1, 0.5)], target: [0, 0, -2000] };
}

export default function Shot({ meta: m, assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = LOOKS[m.look || "light"];
  if (!a) return null;
  const design = { W: GS.W, H: GS.H };
  const th = t - INTRO, live = env(t, 5.2, INTRO);
  return (
    <AbsoluteFill>
      <DesignSpace design={design}><Backdrop look={look} glow={0.6} grid /></DesignSpace>
      <AbsoluteFill>
        <ShotCanvas design={design} fov={10} near={20} far={60000}>
          <ambientLight intensity={1.2} />
          <hemisphereLight args={["#FFFFFF", look.key === "dark" ? "#1D3070" : "#AEB9D6", 0.6]} />
          <directionalLight position={[-6000, 8000, 12000]} intensity={1.6} />
          <directionalLight position={[7000, -3000, 6000]} intensity={0.5} color={"#BFD6FF"} />
          <CameraRig rig={rig} />
          <Frames look={look} t={t} />
        </ShotCanvas>
      </AbsoluteFill>
      <DesignSpace design={design}>
        <FontProvider font={a.font}>
          <NameLockup look={look} cx={GS.cx(1)} p={segment(t, 4.0, 6.0)} t={th} L={LOOP} live={live} />
          <NameLockup look={look} cx={GS.cx(3)} p={segment(t, 4.0, 6.0)} t={th} L={LOOP} live={live} />
          <CentreCard look={look} logo={a.logo.url} mode="logo" t={th} L={LOOP} reveal={segment(t, 3.6, 5.6)} live={live} />
        </FontProvider>
        <Seams look={look} />
      </DesignSpace>
    </AbsoluteFill>
  );
}
