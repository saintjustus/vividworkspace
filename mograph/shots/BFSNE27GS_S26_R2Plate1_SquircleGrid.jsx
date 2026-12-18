// BFSNE27GS S26 R2Plate1_SquircleGrid: round 2, Sessions backplate direction 1 (evolves round 1's squircle grid, the
// one Ian called okay). Owner: B. Real 3D (three.js, one instanced mesh). 24 s exact loop. Calm, on colour.
// Idea: the curved wall of bevelled squircle tiles in Dark Navy and Builder Blue. Broad, slow colour tides drift
// through it toward the centre (navy -> Builder Blue -> a touch of Accent), the tiles lean a few degrees as a tide passes
// so the light rolls over the bevels, and a handful of Safety Green and Digital Blue tiles glow softly and fade.
// The tiles round the centre settle to deep navy behind the card (logo + BUILT FOR HOW YOU BUILD), which can be frozen.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ShotCanvas, CameraRig, useT, useFrameLayout, DesignSpace } from "../lib/three.jsx";
import { FontProvider } from "../lib/bfs.jsx";
import { GS, LOOKS, per, TAU, useGsAssets, Seams, CentreCard, roundedRectShape, C, abs } from "../lib/gs.jsx";
import { clamp, hash01 } from "../lib/math.js";

export const meta = {
  job: "BFSNE27GS", shot: "S26", name: "R2Plate1_SquircleGrid", owner: "B",
  title: "Round 2 Sessions backplate 1: squircle tile wall in navy and Builder Blue with slow colour tides rolling inward",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 24, seed: 2726,
  checkpoints: [0, 4, 8, 12, 16, 20, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const L = 24, PITCH = 160, TILE = 138;
const curveZ = (x) => 2400 * Math.pow(Math.abs(x) / 8640, 2);

function useTiles() {
  return useMemo(() => {
    const cols = Math.ceil(GS.W / PITCH) + 2, rows = Math.ceil(GS.H / PITCH) + 1, tiles = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = (c - cols / 2 + 0.5) * PITCH, y = (r - rows / 2 + 0.5) * PITCH;
      const dx = Math.max(0, Math.abs(x) - 1350), dy = Math.max(0, Math.abs(y) - 600);
      tiles.push({ x, y, u: Math.abs(x) / 8640, v: y / 960, core: Math.exp(-Math.pow(Math.hypot(dx * 1.5, dy * 1.4) / 1300, 2)),
        g: hash01(r, c, 61), gp: hash01(r, c, 67), gc: hash01(r, c, 71) < 0.5 });
    }
    const geo = new THREE.ExtrudeGeometry(roundedRectShape(TILE, TILE, 36), { depth: 30, bevelEnabled: true, bevelThickness: 10, bevelSize: 8, bevelSegments: 3, curveSegments: 5 });
    geo.translate(0, 0, -30);
    const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.42, metalness: 0.05 }), tiles.length);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(tiles.length * 3), 3);
    mesh.frustumCulled = false;
    return { tiles, mesh };
  }, []);
}
const NAVY = new THREE.Color(C.dark_navy), BLUE = new THREE.Color(C.builder_blue), ACC = new THREE.Color(C.accent_blue), GRN = new THREE.Color(C.safety_green), DIG = new THREE.Color(C.digital_blue);

function Tiles({ t }) {
  const T = useTiles();
  useFrameLayout(() => {
    const o = new THREE.Object3D(), c = new THREE.Color();
    T.tiles.forEach((p, i) => {
      // two broad tides per loop travelling inward, with a slow vertical sway so the front isn't straight
      const ph = TAU * (2 * t / L + p.u * 1.3 + 0.08 * Math.sin(TAU * (t / L + p.v * 0.4)));
      const tide = 0.5 + 0.5 * Math.cos(ph);
      const crest = Math.pow(tide, 8);
      const s = Math.sign(p.x || 1);
      o.position.set(p.x, p.y, curveZ(p.x) + 46 * crest);
      o.rotation.set(-0.05 * crest * p.v, 0.14 * crest * s, 0);
      o.updateMatrix();
      T.mesh.setMatrixAt(i, o.matrix);
      // colour: navy -> Builder Blue with the tide, Accent on the crest, a deep navy core behind the card so it stands out
      c.copy(NAVY).lerp(BLUE, clamp(0.25 + 0.55 * tide)).lerp(ACC, 0.35 * crest).lerp(NAVY, p.core * 0.85);
      // sparse glows (Safety Green or Digital Blue), 1 per loop each, soft in and out
      if (p.g < 0.022) { const d = (((t / L + p.gp) % 1) + 1) % 1; const glow = d < 0.2 ? Math.sin((d / 0.2) * Math.PI) : 0; c.lerp(p.gc ? GRN : DIG, 0.85 * glow * glow); }
      T.mesh.setColorAt(i, c);
    });
    T.mesh.instanceMatrix.needsUpdate = true;
    T.mesh.instanceColor.needsUpdate = true;
  }, [t]);
  return <primitive object={T.mesh} />;
}

const rig = (t, d) => ({ position: [0, 18 * per(t, L, 1, 0.25), d.D + 160 * per(t, L, 1)], target: [0, 0, 0] });

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = LOOKS.dark;
  if (!a) return null;
  const design = { W: GS.W, H: GS.H };
  return (
    <AbsoluteFill style={{ background: C.dark_navy }}>
      <AbsoluteFill>
        <ShotCanvas design={design} fov={10} far={60000} background={C.dark_navy}>
          <ambientLight intensity={1.25} />
          <hemisphereLight args={["#FFFFFF", "#1D3070", 0.7]} />
          <directionalLight position={[-5000, 8000, 10000]} intensity={1.5} />
          <directionalLight position={[6000, -4000, 7000]} intensity={0.5} color={"#BFD6FF"} />
          <CameraRig rig={rig} />
          <Tiles t={t} />
        </ShotCanvas>
      </AbsoluteFill>
      <DesignSpace design={design}>
        <FontProvider font={a.font}><CentreCard look={look} logo={a.logo.url} mode="plate" t={t} L={L} /></FontProvider>
        <Seams look={look} />
      </DesignSpace>
    </AbsoluteFill>
  );
}
