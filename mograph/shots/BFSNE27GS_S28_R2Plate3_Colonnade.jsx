// BFSNE27GS S28 R2Plate3_Colonnade: round 2, Sessions backplate direction 3. Owner: B. Real 3D (three.js). 24 s exact
// loop. Calm, on colour.
// Idea: architecture, not graphics. Two rows of tall rounded columns on each side recede from the outer edges toward the
// centre over a dark floor, like a hall leading to the stage. A soft Digital Blue glow walks along the columns toward the
// centre twice a loop, the columns' faces catch a slow travelling light, and the camera breathes. Centre: the card
// (logo + BUILT FOR HOW YOU BUILD), moving gently and safe to freeze on any frame.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ShotCanvas, CameraRig, useT, useFrameLayout, DesignSpace } from "../lib/three.jsx";
import { FontProvider } from "../lib/bfs.jsx";
import { GS, LOOKS, per, TAU, useGsAssets, Seams, CentreCard, roundedRectShape, rgba, C, abs } from "../lib/gs.jsx";
import { clamp, lerp } from "../lib/math.js";

export const meta = {
  job: "BFSNE27GS", shot: "S28", name: "R2Plate3_Colonnade", owner: "B",
  title: "Round 2 Sessions backplate 3: a hall of rounded columns recedes to the centre card, a soft glow walks inward",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 24, seed: 2728,
  checkpoints: [0, 4, 8, 12, 16, 20, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const L = 24;
const ROWS = [
  { a: [-11200, 2600], b: [-2100, -8200], n: 14, w: 300, col: C.builder_blue },
  { a: [-12600, -1400], b: [-3600, -12400], n: 14, w: 260, col: C.dark_navy },
];

function useColumns() {
  return useMemo(() => {
    const geo = new THREE.ExtrudeGeometry(roundedRectShape(1, 1, 0.22), { depth: 1, bevelEnabled: false, curveSegments: 6 });
    geo.translate(0, 0, -0.5);
    geo.rotateX(Math.PI / 2);                                         // extrude along y: a rounded column, unit size
    const items = [];
    for (const side of [-1, 1]) ROWS.forEach((R, ri) => {
      for (let i = 0; i < R.n; i++) {
        const f = i / (R.n - 1), z = lerp(R.a[1], R.b[1], f);
        items.push({ x: side < 0 ? lerp(R.a[0], R.b[0], f) : -lerp(R.a[0], R.b[0], f), z, u: f, ri, w: R.w, col: new THREE.Color(R.col) });
      }
    });
    const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.35, metalness: 0.1 }), items.length);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(items.length * 3), 3);
    mesh.frustumCulled = false;
    const o = new THREE.Object3D();
    items.forEach((it, i) => { o.position.set(it.x, 0, it.z); o.scale.set(it.w, 4200, it.w); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); });
    mesh.instanceMatrix.needsUpdate = true;
    return { items, mesh };
  }, []);
}
const DIG = new THREE.Color(C.digital_blue);

function Columns({ t }) {
  const K = useColumns();
  useFrameLayout(() => {
    const c = new THREE.Color();
    K.items.forEach((it, i) => {
      const ph = (((2 * t) / L - it.u * 0.9) % 1 + 1) % 1;
      const d = ph < 0.3 ? Math.sin((ph / 0.3) * Math.PI) : 0;
      c.copy(it.col).lerp(DIG, 0.55 * d * d * (it.ri ? 0.6 : 1));
      K.mesh.setColorAt(i, c);
    });
    K.mesh.instanceColor.needsUpdate = true;
  }, [t]);
  return <primitive object={K.mesh} />;
}

// A travelling key light across the hall (periodic) and a dark floor that catches it.
function Lights({ t }) {
  const x = 9000 * Math.sin(TAU * (t / L));
  return (
    <>
      <ambientLight intensity={0.95} color={"#A9BCF2"} />
      <hemisphereLight args={["#FFFFFF", "#10204A", 0.55]} />
      <directionalLight position={[x, 4000, 9000]} intensity={1.7} />
      <directionalLight position={[-x * 0.5, -3000, 6000]} intensity={0.35} color={"#7FA8FF"} />
    </>
  );
}
function Floor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1180, -6000]}>
      <planeGeometry args={[60000, 30000]} />
      <meshStandardMaterial color={C.dark_navy} roughness={0.6} metalness={0.2} />
    </mesh>
  );
}

const rig = (t, d) => ({ position: [90 * per(t, L, 1), 40 * per(t, L, 1, 0.25), d.D + 260 * per(t, L, 1, 0.5)], target: [0, -60, 0] });

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = LOOKS.dark;
  if (!a) return null;
  const design = { W: GS.W, H: GS.H };
  return (
    <AbsoluteFill style={{ background: C.dark_navy }}>
      <DesignSpace design={design}>
        <div style={abs({ left: 0, top: 0, width: GS.W, height: GS.H, background: `linear-gradient(180deg, ${C.builder_blue} 0%, ${C.dark_navy} 70%)` })} />
      </DesignSpace>
      <AbsoluteFill>
        <ShotCanvas design={design} fov={10} far={60000}>
          <fog attach="fog" args={[C.dark_navy, 14000, 26000]} />
          <Lights t={t} />
          <CameraRig rig={rig} />
          <Floor />
          <Columns t={t} />
        </ShotCanvas>
      </AbsoluteFill>
      <DesignSpace design={design}>
        <FontProvider font={a.font}><CentreCard look={look} logo={a.logo.url} mode="plate" t={t} L={L} /></FontProvider>
        <Seams look={look} />
      </DesignSpace>
    </AbsoluteFill>
  );
}
