// BFSNE27GS S29 R2Plate4_GraphiteMatrix: round 2, Sessions backplate direction 4. Owner: B. Real 3D (three.js,
// instanced flat squares). 24 s exact loop. Calm, on Graphite (the brand's dark grey as the base).
// Idea: a Graphite ground with a fine matrix of small Dark Navy squares. Slow Digital Blue swells roll through it from
// the outer edges toward the centre, and every so often a small Safety Green square blooms and fades, so the field is
// always quietly alive. The squares nearest the centre settle into Builder Blue behind the card (logo + BUILT FOR HOW
// YOU BUILD), which moves gently and can be frozen.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ShotCanvas, useT, useFrameLayout, DesignSpace } from "../lib/three.jsx";
import { FontProvider } from "../lib/bfs.jsx";
import { GS, LOOKS, TAU, useGsAssets, Seams, CentreCard, roundedRectShape, wx, wy, C } from "../lib/gs.jsx";
import { clamp, hash01 } from "../lib/math.js";

export const meta = {
  job: "BFSNE27GS", shot: "S29", name: "R2Plate4_GraphiteMatrix", owner: "B",
  title: "Round 2 Sessions backplate 4: Graphite ground, a fine square matrix with slow blue swells and green blooms",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 24, seed: 2729,
  checkpoints: [0, 4, 8, 12, 16, 20, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const L = 24, PITCH = 96, SQ = 58;

function useMatrix() {
  return useMemo(() => {
    const cols = Math.floor(GS.W / PITCH), rows = Math.floor(GS.H / PITCH), cells = [];
    const offX = (GS.W - cols * PITCH) / 2 + PITCH / 2, offY = (GS.H - rows * PITCH) / 2 + PITCH / 2;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = offX + c * PITCH, y = offY + r * PITCH, u = Math.abs(x - GS.W / 2) / (GS.W / 2);
      const dx = Math.max(0, Math.abs(x - GS.W / 2) - 1400), dy = Math.max(0, Math.abs(y - GS.H / 2) - 640);
      cells.push({ x, y, u, v: (y - GS.H / 2) / 960, core: Math.exp(-Math.pow(Math.hypot(dx * 1.4, dy * 1.3) / 900, 2)), b: hash01(r, c, 81), bp: hash01(r, c, 83) });
    }
    const mesh = new THREE.InstancedMesh(new THREE.ShapeGeometry(roundedRectShape(SQ, SQ, 12), 3), new THREE.MeshBasicMaterial({ color: "#FFFFFF" }), cells.length);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cells.length * 3), 3);
    mesh.frustumCulled = false;
    return { cells, mesh };
  }, []);
}
const NAVY = new THREE.Color(C.dark_navy), BLUE = new THREE.Color(C.builder_blue), DIG = new THREE.Color(C.digital_blue), GRN = new THREE.Color(C.safety_green), GRAPH = new THREE.Color(C.graphite);

function Matrix({ t }) {
  const M = useMatrix();
  useFrameLayout(() => {
    const o = new THREE.Object3D(), c = new THREE.Color();
    M.cells.forEach((p, i) => {
      // two broad swells per loop, outside-in, gently bent
      const swell = Math.pow(0.5 + 0.5 * Math.cos(TAU * ((2 * t) / L + p.u * 1.6 + 0.06 * Math.sin(TAU * (p.v * 0.5 + t / L)))), 6);
      // sparse green blooms, one per loop each
      let bloom = 0;
      if (p.b < 0.012) { const d = (((t / L + p.bp) % 1) + 1) % 1; bloom = d < 0.16 ? Math.sin((d / 0.16) * Math.PI) : 0; }
      const s = 1 + 0.35 * swell * (1 - p.core) + 0.5 * bloom;
      o.position.set(wx(p.x), wy(p.y), 0);
      o.scale.set(s, s, 1);
      o.updateMatrix();
      M.mesh.setMatrixAt(i, o.matrix);
      c.copy(NAVY).lerp(GRAPH, 0.25).lerp(DIG, 0.7 * swell * (1 - p.core)).lerp(BLUE, p.core).lerp(GRN, 0.9 * bloom);
      M.mesh.setColorAt(i, c);
    });
    M.mesh.instanceMatrix.needsUpdate = true;
    M.mesh.instanceColor.needsUpdate = true;
  }, [t]);
  return <primitive object={M.mesh} />;
}

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = LOOKS.dark;
  if (!a) return null;
  const design = { W: GS.W, H: GS.H };
  return (
    <AbsoluteFill style={{ background: C.graphite }}>
      <AbsoluteFill>
        <ShotCanvas design={design} fov={10} far={60000} background={C.graphite}>
          <Matrix t={t} />
        </ShotCanvas>
      </AbsoluteFill>
      <DesignSpace design={design}>
        <FontProvider font={a.font}><CentreCard look={look} logo={a.logo.url} mode="plate" t={t} L={L} /></FontProvider>
        <Seams look={look} />
      </DesignSpace>
    </AbsoluteFill>
  );
}
