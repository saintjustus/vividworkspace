// BFSNE27GS S30 R2Plate5_FloatingFrames: round 2, Sessions backplate direction 5. Owner: B. Real 3D (three.js).
// 24 s exact loop. Calm, on colour.
// Idea: the brand's offset frame as quiet sculpture. Thin Digital Blue rounded frames and translucent Builder Blue and
// Accent panels float in depth on both sides, each pair offset like the print system, drifting slowly from the outer
// edges toward the centre and back into the distance (one full path per loop, so it wraps without a seam), turning a
// few degrees as they go. Centre: the card (logo + BUILT FOR HOW YOU BUILD), moving gently and safe to freeze.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ShotCanvas, CameraRig, useT, useFrameLayout, DesignSpace } from "../lib/three.jsx";
import { FontProvider } from "../lib/bfs.jsx";
import { GS, LOOKS, per, TAU, useGsAssets, Seams, CentreCard, roundedRectShape, roundedFrameShape, rgba, C, abs } from "../lib/gs.jsx";
import { rng, clamp, lerp } from "../lib/math.js";

export const meta = {
  job: "BFSNE27GS", shot: "S30", name: "R2Plate5_FloatingFrames", owner: "B",
  title: "Round 2 Sessions backplate 5: offset frames and translucent panels float slowly inward in depth",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 24, seed: 2730,
  checkpoints: [0, 4, 8, 12, 16, 20, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const L = 24, N = 14;
const P0 = [-11200, 2400], P1 = [-2600, -9800];

function useItems() {
  return useMemo(() => {
    const r = rng(meta.seed), out = [];
    for (let i = 0; i < N; i++) {
      const w = 900 + r() * 1300, h = w * (0.5 + r() * 0.3), y = (r() - 0.5) * 1400, u0 = i / N + r() * 0.03, spin = (r() - 0.5) * 0.5;
      const panelCol = r() < 0.6 ? C.builder_blue : C.accent_blue;
      for (const side of [-1, 1]) {
        const g = new THREE.Group();
        const panelMat = new THREE.MeshStandardMaterial({ color: panelCol, transparent: true, opacity: 0.4, roughness: 0.4, depthWrite: false, side: THREE.DoubleSide });
        const frameMat = new THREE.MeshBasicMaterial({ color: C.digital_blue, transparent: true, side: THREE.DoubleSide });
        const panel = new THREE.Mesh(new THREE.ShapeGeometry(roundedRectShape(w, h, 40), 6), panelMat);
        const frame = new THREE.Mesh(new THREE.ShapeGeometry(roundedFrameShape(w, h, 40, 12), 6), frameMat);
        frame.position.set(side * -60, -60, 30);
        g.add(panel); g.add(frame);
        out.push({ g, mats: [panelMat, frameMat], side, y, u0, spin });
      }
    }
    return out;
  }, []);
}

function Items({ t }) {
  const items = useItems();
  useFrameLayout(() => {
    items.forEach((it) => {
      const u = (((it.u0 + t / L) % 1) + 1) % 1;
      const z = lerp(P0[1], P1[1], u);
      it.g.position.set(it.side < 0 ? lerp(P0[0], P1[0], u) : -lerp(P0[0], P1[0], u), it.y + 60 * Math.sin(TAU * (t / L + it.u0)), z);
      it.g.rotation.set(0.04 * Math.sin(TAU * (t / L + it.u0 * 2)), it.side * (-0.55 + it.spin * 0.3) + 0.08 * Math.sin(TAU * (t / L + it.u0)), 0);
      const a = clamp(Math.min(u * 6, (1 - u) * 5));
      it.mats[0].opacity = 0.4 * a; it.mats[1].opacity = 0.9 * a;
      it.g.visible = a > 0.003;
    });
  }, [t]);
  return items.map((it, i) => <primitive key={i} object={it.g} />);
}

const rig = (t, d) => ({ position: [0, 30 * per(t, L, 1, 0.25), d.D + 240 * per(t, L, 1)], target: [0, 0, 0] });

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = LOOKS.dark;
  if (!a) return null;
  const design = { W: GS.W, H: GS.H };
  return (
    <AbsoluteFill style={{ background: C.dark_navy }}>
      <DesignSpace design={design}>
        <div style={abs({ left: 0, top: 0, width: GS.W, height: GS.H, background: `linear-gradient(90deg, ${C.builder_blue} 0%, ${C.dark_navy} 38%, ${C.dark_navy} 62%, ${C.builder_blue} 100%)` })} />
      </DesignSpace>
      <AbsoluteFill>
        <ShotCanvas design={design} fov={10} far={60000}>
          <fog attach="fog" args={[C.dark_navy, 15000, 25000]} />
          <ambientLight intensity={1.1} />
          <directionalLight position={[-5000, 7000, 10000]} intensity={1.2} />
          <CameraRig rig={rig} />
          <Items t={t} />
        </ShotCanvas>
      </AbsoluteFill>
      <DesignSpace design={design}>
        <FontProvider font={a.font}><CentreCard look={look} logo={a.logo.url} mode="plate" t={t} L={L} /></FontProvider>
        <Seams look={look} />
      </DesignSpace>
    </AbsoluteFill>
  );
}
