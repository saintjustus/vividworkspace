// BFSNE27GS S48 R4Plate9_Louvres: round 4 Sessions backplate example (5 s; designed as a 24 s loop). Owner: B. Real 3D.
// A wall of horizontal louvre boards in navy and Builder Blue; a slow wave rolls in from the outer screens and tilts the
// boards a few degrees so the light slides over them, a few boards carry a Digital Blue edge light.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useT, useFrameLayout } from "../lib/three.jsx";
import { useGsAssets, C } from "../lib/gs.jsx";
import { hash01 } from "../lib/math.js";
import { ASSETS, Plate3D, W, TAU } from "../lib/gs_plate4.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S48", name: "R4Plate9_Louvres", owner: "B",
  title: "Round 4 Sessions backplate example 9 Louvres: a wall of horizontal boards tilting in a slow wave that rolls inward",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 5, seed: 2748,
  checkpoints: [0, 1.5, 3, 4.966],
  assets: ASSETS,
};

const ROWS = 10, RH = 192, BH = 150, BL = 680, GAP = 40, NB = Math.ceil(W / (BL + GAP)) + 1;
function Boards({ t }) {
  const M = useMemo(() => {
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.55, metalness: 0.1 }), ROWS * NB);
    const e = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: C.digital_blue }), ROWS * NB);
    const cols = [C.dark_navy, C.builder_blue, C.builder_blue, C.accent_blue];
    let i = 0;
    for (let r = 0; r < ROWS; r++) for (let b = 0; b < NB; b++) { const h = hash01(r, b, 4); m.setColorAt(i++, new THREE.Color(cols[h < 0.35 ? 0 : h < 0.8 ? 1 : h < 0.94 ? 2 : 3])); }
    m.frustumCulled = e.frustumCulled = false;
    return { m, e };
  }, []);
  useFrameLayout(() => {
    const o = new THREE.Object3D();
    let i = 0;
    for (let r = 0; r < ROWS; r++) for (let b = 0; b < NB; b++) {
      const x = -W / 2 + b * (BL + GAP) + BL / 2 - (r % 2 ? (BL + GAP) / 2 : 0), y = (r - (ROWS - 1) / 2) * RH;
      const th = 0.42 * Math.sin(TAU * (Math.abs(x) / 7200 + t / 12 + r * 0.03)) + 0.12 * Math.sin(TAU * (t / 24 + b * 0.05));
      o.position.set(x, y, 0); o.rotation.set(th, 0, 0); o.scale.set(BL, BH, 26); o.updateMatrix(); M.m.setMatrixAt(i, o.matrix);
      const lit = hash01(r, b, 9) < 0.05;
      o.position.set(x, y + Math.cos(th) * (BH / 2 + 4), Math.sin(th) * (BH / 2 + 4)); o.scale.set(lit ? BL : 0.001, 8, 28); o.updateMatrix(); M.e.setMatrixAt(i++, o.matrix);
    }
    M.m.instanceMatrix.needsUpdate = M.e.instanceMatrix.needsUpdate = true;
  }, [t]);
  return (<><primitive object={M.m} /><primitive object={M.e} /></>);
}

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  if (!a) return null;
  return (
    <Plate3D t={t} a={a}>
      <ambientLight intensity={0.9} />
      <directionalLight position={[-3000, 9000, 6000]} intensity={1.6} />
      <directionalLight position={[4000, -5000, 5000]} intensity={0.35} color={"#9FC4FF"} />
      <Boards t={t} />
    </Plate3D>
  );
}
