// BFSNE27GS S04 LogoBump4_TileWave: Logo bumper variation 4, light look (round 1 motion test). Owner: B.
// Real 3D (three.js, one instanced mesh of ~1700 bevelled rounded tiles). Dark look: S14.
//
// Idea: the whole stage is one wall of rounded tiles (the One Dot squircle as a module), gently curved so the outer
// screens lean toward the room. A flip wave opens the tiles from the outer edges of 1 + 5, sweeps across 2 + 4 and
// crashes into the centre; the tiles around the centre settle in a Builder Blue glow that the card opens out of.
// Hold (7-16 s, seamless 9 s loop): soft ripples keep running outside-in through the tiles, a few tiles catch
// Digital Blue, the card's node, outline and sheen drift.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ShotCanvas, CameraRig, useT, useFrameLayout, DesignSpace } from "../lib/three.jsx";
import { FontProvider, C } from "../lib/bfs.jsx";
import { GS, LOOKS, per, env, useGsAssets, Backdrop, Seams, CentreCard, NameLockup, roundedRectShape } from "../lib/gs.jsx";
import { clamp, lerp, segment, hash01, BFS_EASE } from "../lib/math.js";

export const meta = {
  job: "BFSNE27GS", shot: "S04", name: "LogoBump4_TileWave", owner: "B", look: "light",
  title: "Logo bumper 4 (light): a curved wall of 3D tiles flips open from the outer screens into the centre logo card",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 16, seed: 2704,
  checkpoints: [0.6, 1.4, 2.2, 3.0, 3.8, 5.0, 7, 9.5, 12, 15.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const INTRO = 7, LOOP = 9;
const per9 = (t, k = 1, ph = 0) => per(t - INTRO, LOOP, k, ph);
const PITCH = 144, TILE = 124;
const curveZ = (x) => 2600 * Math.pow(Math.abs(x) / 8640, 2);

function useTiles(look) {
  return useMemo(() => {
    const cols = Math.ceil(GS.W / PITCH) + 2, rows = Math.ceil(GS.H / PITCH) + 1;
    const tiles = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = (c - cols / 2 + 0.5) * PITCH, y = (r - rows / 2 + 0.5) * PITCH;
      const u = Math.abs(x) / 8640;                                    // 0 centre .. 1 outer edge
      const dx = Math.max(0, Math.abs(x) - 1300), dy = Math.max(0, Math.abs(y) - 560);
      const glow = Math.exp(-Math.pow(Math.hypot(dx * 1.6, dy * 1.4) / 1100, 2));
      tiles.push({ x, y, u, glow, j: hash01(r, c, 11), sp: hash01(r, c, 23), ts: 0.15 + (1 - u) * 3.4 + hash01(r, 7) * 0.22 + hash01(r, c, 5) * 0.08 });
    }
    const geo = new THREE.ExtrudeGeometry(roundedRectShape(TILE, TILE, 30), { depth: 26, bevelEnabled: true, bevelThickness: 8, bevelSize: 7, bevelSegments: 2, curveSegments: 4 });
    geo.translate(0, 0, -26);
    const mat = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.5, metalness: 0 });
    const mesh = new THREE.InstancedMesh(geo, mat, tiles.length);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(tiles.length * 3), 3);
    mesh.frustumCulled = false;
    const base = new THREE.Color(look.key === "dark" ? C.dark_navy : "#FFFFFF");
    return { tiles, mesh, base, blue: new THREE.Color(C.builder_blue), hi: new THREE.Color(C.digital_blue) };
  }, [look]);
}

function Tiles({ look, t }) {
  const T = useTiles(look);
  useFrameLayout(() => {
    const o = new THREE.Object3D(), c = new THREE.Color();
    const w = env(t, 5.4, INTRO);
    const ph = (((t - INTRO) / LOOP) % 1 + 1) % 1;
    T.tiles.forEach((p, i) => {
      const f = BFS_EASE.drop(segment(t, p.ts, p.ts + 0.75));
      const pop = Math.sin(Math.PI * clamp(f * 1.15)) * 420;
      // hold ripples: two per loop, outside-in
      const rip = Math.pow(Math.max(0, per9(t, 2, p.u * 0.85)), 4);
      const z = curveZ(p.x) + pop * (1 - w) + w * 60 * rip;
      o.position.set(p.x, p.y, z);
      o.rotation.set(0, (1 - f) * Math.PI * 0.5 * Math.sign(p.x || 1) + w * 0.12 * rip * Math.sign(p.x || 1), 0);
      const s = f > 0 ? 1 : 1e-4;
      o.scale.set(s, s, s);
      o.updateMatrix();
      T.mesh.setMatrixAt(i, o.matrix);
      // colour: base, Builder Blue glow round the centre, Digital Blue flash on the flip, sparkles in the hold
      const flash = f > 0 ? Math.exp(-Math.max(0, t - p.ts - 0.2) * 3.2) : 0;
      const dS = (((ph * 2 + p.sp) % 1) + 1) % 1;
      const spark = p.j < 0.035 ? (dS < 0.12 ? Math.sin((dS / 0.12) * Math.PI) : 0) : 0;
      c.copy(T.base).lerp(T.blue, clamp(p.glow * env(t, p.ts + 0.1, p.ts + 1.0)));
      c.lerp(T.hi, clamp(flash * (1 - w) * 0.9 + w * (spark * 0.85 + rip * 0.25 * (1 - p.glow))));
      T.mesh.setColorAt(i, c);
    });
    T.mesh.instanceMatrix.needsUpdate = true;
    T.mesh.instanceColor.needsUpdate = true;
  }, [t]);
  return <primitive object={T.mesh} />;
}

function rig(t, d) {
  const w = env(t, 5, INTRO);
  const push = lerp(1500, 0, BFS_EASE.glide(segment(t, 0, 5.4)));
  return { position: [w * 40 * per9(t, 1), w * 20 * per9(t, 1, 0.25), d.D + push * (1 - w) + w * 120 * per9(t, 1, 0.5)], target: [0, 0, 0] };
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
      <DesignSpace design={design}><Backdrop look={look} glow={0.4} /></DesignSpace>
      <AbsoluteFill>
        <ShotCanvas design={design} fov={10} far={60000}>
          <ambientLight intensity={look.key === "dark" ? 1.5 : 1.0} />
          <hemisphereLight args={["#FFFFFF", look.key === "dark" ? "#1D3070" : "#AEB9D6", 0.7]} />
          <directionalLight position={[-5000, 8000, 10000]} intensity={look.key === "dark" ? 1.6 : 1.5} />
          <directionalLight position={[6000, -4000, 7000]} intensity={0.45} color={"#BFD6FF"} />
          <CameraRig rig={rig} />
          <Tiles look={look} t={t} />
        </ShotCanvas>
      </AbsoluteFill>
      <DesignSpace design={design}>
        <FontProvider font={a.font}>
          <NameLockup look={look} cx={GS.cx(1)} p={segment(t, 4.2, 6.2)} t={th} L={LOOP} live={live} />
          <NameLockup look={look} cx={GS.cx(3)} p={segment(t, 4.2, 6.2)} t={th} L={LOOP} live={live} />
          <CentreCard look={look} logo={a.logo.url} mode="logo" t={th} L={LOOP} reveal={segment(t, 3.6, 5.6)} live={live} />
        </FontProvider>
        <Seams look={look} />
      </DesignSpace>
    </AbsoluteFill>
  );
}
