// BFSNE27GS S03 LogoBump3_Extruded3D: Logo bumper variation 3, light look (round 1 motion test). Owner: B.
// Real 3D (three.js). Dark look: S13.
//
// Idea: everything is solid. 3D Brother 1816 letters (extruded, bevelled) swoop in big and close from the outer edges
// of 1 + 5 and land letter by letter as BUILDERS / FIRSTSOURCE on 2 + 4; offset-outline frames rush in on 1 + 5 behind
// them; a 3D Builder Blue card swings in from deep in the centre with its Digital Blue offset frame, One Dot and accent
// bar, and the extruded logo lands on its face.
// Hold (7-16 s, seamless 9 s loop): a slow wave runs through the letters outside-in, the card sways a few degrees, a
// key light glides across the bevels, the frames on 1 + 5 drift inward on a conveyor.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ShotCanvas, CameraRig, useT, useFrameLayout, DesignSpace } from "../lib/three.jsx";
import { GS, LOOKS, per, env, useGsAssets, Backdrop, Seams, textGlyphs, svgGeometries, roundedRectShape, roundedFrameShape, wx } from "../lib/gs.jsx";
import { rng, clamp, lerp, segment, bezier3, BFS_EASE } from "../lib/math.js";
import { C } from "../lib/bfs.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S03", name: "LogoBump3_Extruded3D", owner: "B", look: "light",
  title: "Logo bumper 3 (light): 3D letters swoop in from the outer screens, a 3D card with the extruded logo swings in",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 16, seed: 2703,
  checkpoints: [0.6, 1.4, 2.2, 3.2, 4.2, 5.2, 7, 9.5, 12, 15.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const INTRO = 7, LOOP = 9;
const per9 = (t, k = 1, ph = 0) => per(t - INTRO, LOOP, k, ph);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.05, ...o });

// ---------------------------------------------------------------- the name, as 3D letters (both sides)
function useLetters(font, look) {
  return useMemo(() => {
    const R = rng(meta.seed);
    const face = std(look.ink), face1 = std(look.ink1), side = std(look.key === "dark" ? C.accent_blue : C.digital_blue, { roughness: 0.35 });
    const l1 = textGlyphs(font, "BUILDERS", { weight: "medium", size: 230, tracking: -13, depth: 34, bevel: 3 });
    const l2 = textGlyphs(font, "FIRSTSOURCE", { weight: "extrabold", size: 322, tracking: -11, depth: 48, bevel: 4 });
    const out = [];
    for (const sideSign of [-1, 1]) {
      const cx = sideSign < 0 ? wx(GS.cx(1)) : wx(GS.cx(3));
      [[l1, 58, face1], [l2, -224, face]].forEach(([L, base, mat], line) => {
        const left = cx - L.width / 2;
        L.glyphs.forEach((g, i) => {
          const n = L.glyphs.length;
          const order = sideSign < 0 ? i : n - 1 - i;           // outer letters first
          const mesh = new THREE.Mesh(g.geo, [mat, side]);
          out.push({ mesh, final: [left + g.x, base, 0], sideSign, t1: 1.0 + order * 0.11 + line * 0.3, r: [R(), R(), R(), R()], u: (sideSign < 0 ? (left + g.x - wx(0)) : (wx(GS.W) - (left + g.x))) / 8640 });
        });
      });
    }
    return out;
  }, [font, look]);
}
function letterPose(L, t) {
  const FLY = 1.25, k = segment(t, L.t1 - FLY, L.t1), e = BFS_EASE.drop(k);
  const s = L.sideSign;
  const p0 = [s * (9800 + L.r[0] * 2600), (L.r[1] - 0.5) * 1800, 4200 + L.r[2] * 2400];
  const p1 = [s * 7400, (L.r[1] - 0.5) * 900, 3200];
  const p2 = [L.final[0] + s * 900, L.final[1], 900];
  const pos = bezier3(p0, p1, p2, L.final, e);
  const spin = (1 - e) * (1 - e);
  const w = env(t, 5.5, INTRO);
  const wave = Math.max(0, per9(t, 2, -L.u * 0.9));
  pos[2] += w * 70 * wave * wave;
  return { pos, rot: [spin * (L.r[2] - 0.5) * 4, spin * s * -2.2 + w * 0.05 * wave, spin * (L.r[3] - 0.5) * 2.5], vis: k > 0 };
}
function Letters({ font, look, t }) {
  const letters = useLetters(font, look);
  useFrameLayout(() => {
    for (const L of letters) { const p = letterPose(L, t); L.mesh.position.set(...p.pos); L.mesh.rotation.set(...p.rot); L.mesh.visible = p.vis; }
  }, [t]);
  return letters.map((L, i) => <primitive key={i} object={L.mesh} />);
}

// ---------------------------------------------------------------- offset-outline frames on 1 + 5 (conveyor inward)
function useFrames(look) {
  return useMemo(() => {
    const R = rng(meta.seed + 7);
    const out = [];
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) {
      const w = 700 + R() * 900, h = w * (0.55 + R() * 0.25), th = 12 + R() * 8;
      const solid = R() < 0.3;
      const geo = new THREE.ExtrudeGeometry(solid ? roundedRectShape(w, h, 26) : roundedFrameShape(w, h, 26, th), { depth: solid ? 30 : 16, bevelEnabled: false, curveSegments: 6 });
      const col = solid ? (R() < 0.5 ? look.panel : look.panel2) : look.line;
      const mat = std(col, { transparent: true });
      out.push({ mesh: new THREE.Mesh(geo, mat), mat, s, ph: i / 8 + R() * 0.04, y: (R() - 0.5) * 1500, rz: (R() - 0.5) * 0.4, spd: R() < 0.5 ? 1 : 2, at: 0.05 + R() * 0.9 });
    }
    return out;
  }, [look]);
}
function framePose(F, t) {
  const e = BFS_EASE.drop(segment(t, F.at, F.at + 1.3));
  let u = (((F.ph + ((t - INTRO) / LOOP) * F.spd * 0.5) % 1) + 1) % 1;
  u = u - (1 - e) * 0.9;
  const x = F.s * lerp(10600, 7700, u), z = lerp(2600, -4200, u);
  const a = clamp(Math.min(u * 6, (1 - u) * 6)) * (e > 0 ? 1 : 0);
  return { pos: [x, F.y * lerp(1, 0.6, u), z], rot: [0, F.s * -0.55, F.rz + per9(t, 1, F.ph) * 0.04], a };
}
function Frames({ look, t }) {
  const frames = useFrames(look);
  useFrameLayout(() => {
    for (const F of frames) { const p = framePose(F, t); F.mesh.position.set(...p.pos); F.mesh.rotation.set(...p.rot); F.mat.opacity = p.a; F.mesh.visible = p.a > 0.003; }
  }, [t]);
  return frames.map((F, i) => <primitive key={i} object={F.mesh} />);
}

// ---------------------------------------------------------------- the centre card with the extruded logo
function Card({ logo, look, t }) {
  const parts = useMemo(() => {
    const g = new THREE.Group();
    const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRectShape(2460, 1060, 30), { depth: 110, bevelEnabled: true, bevelThickness: 8, bevelSize: 6, bevelSegments: 3, curveSegments: 8 }), [std(C.builder_blue), std(C.accent_blue)]);
    slab.position.z = -110;
    const ring = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedFrameShape(2460, 1060, 30, 12), { depth: 18, bevelEnabled: false, curveSegments: 8 }), std(look.line, { emissive: look.line, emissiveIntensity: 0.25 }));
    const dot = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRectShape(70, 70, 18), { depth: 40, bevelEnabled: false }), std(look.line, { emissive: look.line, emissiveIntensity: 0.3 }));
    const bar = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRectShape(26, 200, 8), { depth: 30, bevelEnabled: false }), std(look.line, { emissive: look.line, emissiveIntensity: 0.3 }));
    const L = svgGeometries(logo, { height: 400, depth: 26, raise: { "#c8102e": 0.35 } });
    const logoG = new THREE.Group();
    for (const p of L.parts) logoG.add(new THREE.Mesh(p.geo, std(p.color, { roughness: 0.4 })));
    g.add(slab); g.add(logoG); g.add(dot); g.add(bar);
    return { g, slab, ring, dot, bar, logoG };
  }, [logo, look]);
  useFrameLayout(() => {
    const e = BFS_EASE.drop(segment(t, 2.9, 4.9)), w = env(t, 5.2, INTRO);
    const { g, ring, dot, bar, logoG } = parts;
    g.position.set(0, -20, lerp(-9000, 0, e));
    g.rotation.set(lerp(0.35, 0, e) + w * 0.025 * per9(t, 1, 0.25), lerp(1.25, 0, e) + w * 0.06 * per9(t, 1), 0);
    const el = BFS_EASE.drop(segment(t, 4.1, 5.4));
    logoG.position.set(0, 0, lerp(700, 2, el)); logoG.visible = el > 0;
    logoG.scale.setScalar(lerp(1.25, 1, el));
    const er = BFS_EASE.drop(segment(t, 3.4, 5.2));
    const off = 48 + w * 12 * per9(t, 1, 0.1), offY = 48 + w * 12 * per9(t, 1, 0.35);
    ring.position.set(g.position.x + off, g.position.y - offY, g.position.z - 160 - (1 - er) * 2500);
    ring.rotation.copy(g.rotation); ring.visible = er > 0;
    const ed = env(t, 5.0, 5.6);
    dot.position.set(-1230, 530, 20); dot.scale.setScalar(ed + 1e-4);
    bar.position.set(-1230 + off, -offY, 0); bar.scale.set(1, env(t, 5.2, 6.0) * (1 + w * 0.2 * per9(t, 2, 0.2)) + 1e-4, 1);
  }, [t]);
  return <><primitive object={parts.g} /><primitive object={parts.ring} /></>;
}

function KeyLight({ t }) {
  const w = env(t, 5.5, INTRO);
  const x = lerp(-6000, -6000 + 12000 * (0.5 + 0.5 * per9(t, 1, -0.25)), w);
  return <directionalLight position={[x, 7000, 12000]} intensity={2.1} />;
}

function rig(t, d) {
  const w = env(t, 5, INTRO);
  const push = lerp(1800, 0, BFS_EASE.glide(segment(t, 0, 5.6)));
  return { position: [w * 50 * per9(t, 1), w * 25 * per9(t, 1, 0.25), d.D + push * (1 - w) + w * 150 * per9(t, 1, 0.5)], target: [0, 0, 0] };
}

export default function Shot({ meta: m, assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = LOOKS[m.look || "light"];
  if (!a) return null;
  const design = { W: GS.W, H: GS.H };
  return (
    <AbsoluteFill>
      <DesignSpace design={design}><Backdrop look={look} glow={0.55} grid /></DesignSpace>
      <AbsoluteFill>
        <ShotCanvas design={design} fov={10} far={60000}>
          <fog attach="fog" args={[look.bg, 14000, 26000]} />
          <ambientLight intensity={look.key === "dark" ? 1.0 : 1.25} />
          <hemisphereLight args={["#FFFFFF", look.key === "dark" ? "#1D3070" : "#AEB9D6", 0.6]} />
          <KeyLight t={t} />
          <directionalLight position={[7000, -3000, 6000]} intensity={0.5} color={"#BFD6FF"} />
          <CameraRig rig={rig} />
          <Frames look={look} t={t} />
          <Letters font={a.font} look={look} t={t} />
          <Card logo={a.logo.text} look={look} t={t} />
        </ShotCanvas>
      </AbsoluteFill>
      <DesignSpace design={design}><Seams look={look} /></DesignSpace>
    </AbsoluteFill>
  );
}
