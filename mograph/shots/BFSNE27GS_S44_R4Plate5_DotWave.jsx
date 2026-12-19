// BFSNE27GS S44 R4Plate5_DotWave: round 4 Sessions backplate example (5 s; designed as a 24 s loop). Owner: B. Real 3D.
// Two surfaces of fine points (a floor and a ceiling) undulate in slow waves that roll in from the outer screens, their
// crests lighting from navy to Digital Blue, receding to a horizon behind the centre card.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useT, useFrameLayout } from "../lib/three.jsx";
import { useGsAssets, C, abs } from "../lib/gs.jsx";
import { hash01, clamp } from "../lib/math.js";
import { ASSETS, Plate3D, W, H, TAU } from "../lib/gs_plate4.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S44", name: "R4Plate5_DotWave", owner: "B",
  title: "Round 4 Sessions backplate example 5 Dot Wave: floor and ceiling of fine points undulating in slow inward waves",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 5, seed: 2744,
  checkpoints: [0, 1.5, 3, 4.966],
  assets: ASSETS,
};

const NX = 170, NZ = 64, XS = 200, ZS = 520, Z0 = 2200, BASE = 700;
const NAVY = new THREE.Color(C.builder_blue), DIG = new THREE.Color(C.digital_blue), GRN = new THREE.Color(C.safety_green);
function Points({ t }) {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: "#FFFFFF" }), NX * NZ * 2);
    m.frustumCulled = false; return m;
  }, []);
  useFrameLayout(() => {
    const o = new THREE.Object3D(), c = new THREE.Color();
    let i = 0;
    for (const s of [-1, 1]) for (let iz = 0; iz < NZ; iz++) for (let ix = 0; ix < NX; ix++) {
      const x = (ix - (NX - 1) / 2) * XS, z = Z0 - iz * ZS;
      const w = Math.sin(TAU * (Math.abs(x) / 6000 + t / 12)) * 0.65 + Math.sin(TAU * (z / 5200 - t / 8 + (s > 0 ? 0.3 : 0))) * 0.35;
      o.position.set(x, s * (BASE - 150 * w), z); o.scale.set(34, 34, 34); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
      const g = hash01(ix, iz, s) < 0.006;
      c.copy(NAVY).lerp(DIG, clamp(0.5 + 0.5 * w)); if (g) c.lerp(GRN, 0.9);
      mesh.setColorAt(i++, c);
    }
    mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
  }, [t]);
  return <primitive object={mesh} />;
}

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  if (!a) return null;
  return (
    <Plate3D t={t} a={a} back={<div style={abs({ left: 0, top: 0, width: W, height: H, background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${C.builder_blue} 0%, ${C.dark_navy} 100%)` })} />}>
      <fog attach="fog" args={[C.dark_navy, 12000, 42000]} />
      <Points t={t} />
    </Plate3D>
  );
}
