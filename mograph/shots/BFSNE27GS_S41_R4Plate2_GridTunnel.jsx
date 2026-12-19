// BFSNE27GS S41 R4Plate2_GridTunnel: round 4 Sessions backplate example (5 s; designed as a 24 s loop). Owner: B. Real 3D.
// A perspective grid floor and ceiling run to a vanishing point behind the centre card; the cross lines glide slowly
// toward the room while Digital Blue pulses (a few Safety Green) run along the lines into the distance.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useT, useFrameLayout } from "../lib/three.jsx";
import { useGsAssets, rgba, C, abs } from "../lib/gs.jsx";
import { rng } from "../lib/math.js";
import { ASSETS, Plate3D, W, H, frac } from "../lib/gs_plate4.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S41", name: "R4Plate2_GridTunnel", owner: "B",
  title: "Round 4 Sessions backplate example 2 Grid Tunnel: perspective grid floor and ceiling with pulses running to the centre",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 5, seed: 2741,
  checkpoints: [0, 1.5, 3, 4.966],
  assets: ASSETS,
};

const Y = 760, Z0 = 2500, ZL = 90000, NX = 47, XS = 700, NC = 45, CS = 2000;
function useMeshes() {
  return useMemo(() => {
    const box = new THREE.BoxGeometry(1, 1, 1);
    const mk = (n, color, opacity = 1) => { const m = new THREE.InstancedMesh(box, new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity }), n); m.frustumCulled = false; return m; };
    const r = rng(meta.seed), pulses = [];
    for (let i = 0; i < 90; i++) pulses.push({ xi: Math.floor(r() * NX), ceil: r() < 0.4, ph: r(), sp: [12, 8, 6][Math.floor(r() * 3)], green: r() < 0.12 });
    const P = mk(pulses.length * 1, "#FFFFFF");
    pulses.forEach((p, i) => P.setColorAt(i, new THREE.Color(p.green ? C.safety_green : C.digital_blue)));
    return { Z: mk(NX * 2, C.accent_blue, 0.75), X: mk(NC * 2, C.builder_blue), P, pulses };
  }, []);
}
function Grid({ t }) {
  const M = useMeshes();
  useFrameLayout(() => {
    const o = new THREE.Object3D();
    let i = 0;
    for (const s of [-1, 1]) for (let k = 0; k < NX; k++) {
      o.position.set((k - (NX - 1) / 2) * XS, s * Y, Z0 - ZL / 2); o.scale.set(s < 0 ? 12 : 9, 6, ZL); o.updateMatrix(); M.Z.setMatrixAt(i++, o.matrix);
    }
    i = 0;
    const off = frac(t / 6) * CS;                              // cross lines glide toward the room, one spacing per 6 s
    for (const s of [-1, 1]) for (let k = 0; k < NC; k++) {
      o.position.set(0, s * Y, Z0 - k * CS + off - CS); o.scale.set(40000, 6, s < 0 ? 14 : 10); o.updateMatrix(); M.X.setMatrixAt(i++, o.matrix);
    }
    M.pulses.forEach((p, j) => {
      const z = Z0 - frac(t / p.sp + p.ph) * ZL;
      o.position.set((p.xi - (NX - 1) / 2) * XS, (p.ceil ? 1 : -1) * (Y - 4), z); o.scale.set(22, 12, 1800); o.updateMatrix(); M.P.setMatrixAt(j, o.matrix);
    });
    M.Z.instanceMatrix.needsUpdate = M.X.instanceMatrix.needsUpdate = M.P.instanceMatrix.needsUpdate = true;
  }, [t]);
  return (<><primitive object={M.Z} /><primitive object={M.X} /><primitive object={M.P} /></>);
}

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  if (!a) return null;
  return (
    <Plate3D t={t} a={a} back={<div style={abs({ left: 0, top: 0, width: W, height: H, background: `radial-gradient(ellipse 40% 60% at 50% 50%, ${C.builder_blue} 0%, ${C.dark_navy} 100%)` })} />}>
      <fog attach="fog" args={[C.dark_navy, 14000, 80000]} />
      <Grid t={t} />
    </Plate3D>
  );
}
