// BFSNE27GS S08 Plate3_TileField: Sessions animated backplate variation 3, light look (round 1 motion test). Owner: B.
// Real 3D (three.js, one instanced mesh of bevelled rounded tiles). Dark look: S18. 24 s seamless loop.
//
// Idea: the tile wall of Logo bumper 4 at rest. The curved wall of rounded tiles (outer screens leaning toward the
// room) breathes with broad, slow ripples that travel outside-in three times a loop; each ripple tilts the tiles a few
// degrees so the light rolls across them, and a few tiles catch Digital Blue as it passes. The tiles round the centre
// sit in a Builder Blue glow behind the card (logo + BUILT FOR HOW YOU BUILD), which moves gently and can be frozen.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ShotCanvas, CameraRig, useT, useFrameLayout, DesignSpace } from "../lib/three.jsx";
import { FontProvider, C } from "../lib/bfs.jsx";
import { GS, LOOKS, per, useGsAssets, Backdrop, Seams, CentreCard, roundedRectShape } from "../lib/gs.jsx";
import { clamp, hash01 } from "../lib/math.js";

export const meta = {
  job: "BFSNE27GS", shot: "S08", name: "Plate3_TileField", owner: "B", look: "light",
  title: "Sessions backplate 3 (light): a curved wall of 3D tiles with slow ripples rolling in to the centre card",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 24, seed: 2708,
  checkpoints: [0, 4, 8, 12, 16, 20, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const L = 24, PITCH = 144, TILE = 124;
const curveZ = (x) => 2600 * Math.pow(Math.abs(x) / 8640, 2);

function useTiles(look) {
  return useMemo(() => {
    const cols = Math.ceil(GS.W / PITCH) + 2, rows = Math.ceil(GS.H / PITCH) + 1;
    const tiles = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = (c - cols / 2 + 0.5) * PITCH, y = (r - rows / 2 + 0.5) * PITCH;
      const dx = Math.max(0, Math.abs(x) - 1300), dy = Math.max(0, Math.abs(y) - 580);
      tiles.push({ x, y, u: Math.abs(x) / 8640, v: y / 960, glow: Math.exp(-Math.pow(Math.hypot(dx * 1.6, dy * 1.4) / 1100, 2)), j: hash01(r, c, 31), sp: hash01(r, c, 43) });
    }
    const geo = new THREE.ExtrudeGeometry(roundedRectShape(TILE, TILE, 30), { depth: 26, bevelEnabled: true, bevelThickness: 8, bevelSize: 7, bevelSegments: 2, curveSegments: 4 });
    geo.translate(0, 0, -26);
    const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.5, metalness: 0 }), tiles.length);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(tiles.length * 3), 3);
    mesh.frustumCulled = false;
    return { tiles, mesh, base: new THREE.Color(look.key === "dark" ? C.dark_navy : "#FFFFFF"), blue: new THREE.Color(C.builder_blue), hi: new THREE.Color(C.digital_blue) };
  }, [look]);
}

function Tiles({ t }) {
  const T = useTiles(useLookCtx());
  useFrameLayout(() => {
    const o = new THREE.Object3D(), c = new THREE.Color();
    T.tiles.forEach((p, i) => {
      // broad ripple, 3 per loop, outside-in, with a slight vertical lean so the front isn't a straight line
      const ph = p.u * 0.9 + p.v * 0.05;
      const rip = Math.pow(0.5 + 0.5 * per(t, L, 3, ph), 6);
      const s = Math.sign(p.x || 1);
      o.position.set(p.x, p.y, curveZ(p.x) + 70 * rip);
      o.rotation.set(-0.06 * rip * p.v, 0.18 * rip * s, 0);
      o.updateMatrix();
      T.mesh.setMatrixAt(i, o.matrix);
      const dS = (((t / L) * 3 + p.sp) % 1 + 1) % 1;
      const spark = p.j < 0.03 ? (dS < 0.1 ? Math.sin((dS / 0.1) * Math.PI) : 0) : 0;
      c.copy(T.base).lerp(T.blue, p.glow).lerp(T.hi, clamp(spark * 0.85 + rip * 0.2 * (1 - p.glow)));
      T.mesh.setColorAt(i, c);
    });
    T.mesh.instanceMatrix.needsUpdate = true;
    T.mesh.instanceColor.needsUpdate = true;
  }, [t]);
  return <primitive object={T.mesh} />;
}
const LookCtx = React.createContext(null);
const useLookCtx = () => React.useContext(LookCtx);

const rig = (t, d) => ({ position: [0, 20 * per(t, L, 1, 0.25), d.D + 200 * per(t, L, 1)], target: [0, 0, 0] });

export default function Shot({ meta: m, assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = LOOKS[m.look || "light"];
  if (!a) return null;
  const design = { W: GS.W, H: GS.H };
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
          <LookCtx.Provider value={look}><Tiles t={t} /></LookCtx.Provider>
        </ShotCanvas>
      </AbsoluteFill>
      <DesignSpace design={design}>
        <FontProvider font={a.font}><CentreCard look={look} logo={a.logo.url} mode="plate" t={t} L={L} /></FontProvider>
        <Seams look={look} />
      </DesignSpace>
    </AbsoluteFill>
  );
}
