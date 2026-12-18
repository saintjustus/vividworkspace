// BFSNE27GS S01 LogoBump1_FrameRush: Logo bumper variation 1, light look (round 1 motion test, brief
// clients/BFS/NE27_GS_BRIEF.md). Owner: B. Real 3D (three.js). Dark look: S11 (same file, meta.look "dark").
//
// Idea: real stud-wall framing. Studs and plates rush in from the outer edges of screens 1 + 5 and lock into two
// framed walls that recede toward the centre; the walls' plates shoot on across screens 2 + 4 like a laid line,
// a light pulse rides them into the centre, where the offset-outline card opens on the logo and the name lands on 2 + 4.
// Hold (7-16 s, seamless 9 s loop): a Digital Blue pulse keeps travelling the framing outside-in, the camera breathes,
// the card's node, outline and sheen drift.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ShotCanvas, CameraRig, useT, useFrameLayout, DesignSpace } from "../lib/three.jsx";
import { FontProvider } from "../lib/bfs.jsx";
import { GS, LOOKS, TAU, per, env, useGsAssets, Backdrop, Seams, CentreCard, NameLockup, GsLights } from "../lib/gs.jsx";
import { rng, clamp, lerp, segment, bezier3, BFS_EASE } from "../lib/math.js";

export const meta = {
  job: "BFSNE27GS", shot: "S01", name: "LogoBump1_FrameRush", owner: "B", look: "light",
  title: "Logo bumper 1 (light): framing rushes in from the outer screens, pulse leads to the centre logo card",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 16, seed: 2701,
  checkpoints: [0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 7, 9.5, 12, 15.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const INTRO = 7, LOOP = 9;
const FOV = 10;

// ---------------------------------------------------------------- framing layout (world units, left side; mirrored)
const STUD = { len: 2100, th: 56, dp: 200 };
function buildMembers() {
  const R = rng(meta.seed);
  const out = [];
  const A = [-10200, 3500], B = [-6400, -2200], Cc = [-1700, -6600];
  const wall = (P, Q) => { const dx = Q[0] - P[0], dz = Q[1] - P[1]; const L = Math.hypot(dx, dz); return { L, yaw: Math.atan2(-dz, dx), at: (s) => [P[0] + (dx * s) / L, P[1] + (dz * s) / L] }; };
  const w1 = wall(A, B), w2 = wall(B, Cc);
  const total = w1.L + w2.L;
  const add = (pos, size, yaw, u, kind) => out.push({ pos, size, yaw, u, kind, r: [R(), R(), R(), R()] });
  // studs at 380 o.c. on the wall
  const n = Math.floor(w1.L / 380);
  for (let i = 0; i <= n; i++) { const s = i * 380 + 40; const [x, z] = w1.at(s); add([x, 0, z], [STUD.th, STUD.len, STUD.dp], w1.yaw, s / total, "stud"); }
  // plates (bottom, top, double top) in 4 lengths each, and blocking staggered between studs
  for (const y of [-STUD.len / 2 - 28, STUD.len / 2 + 28, STUD.len / 2 + 84]) {
    const seg = w1.L / 4;
    for (let k = 0; k < 4; k++) { const [x, z] = w1.at(seg * (k + 0.5)); add([x, y, z], [seg - 6, 56, STUD.dp], w1.yaw, (seg * (k + 0.5)) / total, "plate"); }
  }
  for (let i = 0; i < n; i++) { const s = i * 380 + 40 + 190; const [x, z] = w1.at(s); add([x, i % 2 ? 90 : -30, z], [324, 56, STUD.dp], w1.yaw, s / total, "block"); }
  // plates run on across screen 2 toward the centre, laid in 14 pieces each
  for (const y of [-STUD.len / 2 - 28, STUD.len / 2 + 28]) {
    const seg = w2.L / 14;
    for (let k = 0; k < 14; k++) { const [x, z] = w2.at(seg * (k + 0.5)); add([x, y, z], [seg - 10, 56, STUD.dp], w2.yaw, (w1.L + seg * (k + 0.5)) / total, "run"); }
  }
  // mirror to the right side
  const right = out.map((m) => ({ ...m, pos: [-m.pos[0], m.pos[1], m.pos[2]], yaw: -m.yaw, r: [m.r[1], m.r[0], m.r[3], m.r[2]] }));
  return [...out, ...right];
}

// When each member lands (outer pieces first), and its flight from off the outer edge.
const landAt = (m) => (m.kind === "run" ? 1.9 + (m.u - 0.55) * 3.0 : 0.25 + m.u * 3.4 + m.r[0] * 0.35);
const FLY = 1.15;
function memberPose(m, t) {
  const t1 = landAt(m), k = segment(t, t1 - FLY, t1);
  const side = Math.sign(m.pos[0]) || 1;
  if (m.kind === "run") {
    // shoots in along its line from the previous piece
    const e = BFS_EASE.drop(segment(t, t1 - 0.5, t1));
    return { pos: [m.pos[0] - side * (1 - e) * 1400, m.pos[1], m.pos[2] + (1 - e) * 900], rot: [0, m.yaw, 0], vis: e > 0.001 ? 1 : 0, land: t - t1 };
  }
  const e = BFS_EASE.drop(k);
  const p0 = [m.pos[0] + side * (4200 + m.r[1] * 3000), m.pos[1] + (m.r[2] - 0.5) * 2600, m.pos[2] + 2600 + m.r[3] * 3000];
  const p1 = [p0[0] - side * 1800, p0[1] * 0.4, p0[2] - 800];
  const p2 = [m.pos[0] + side * 500, m.pos[1], m.pos[2] + 500];
  const pos = bezier3(p0, p1, p2, m.pos, e);
  const spin = (1 - e) * (1 - e);
  return { pos, rot: [spin * (m.r[0] - 0.5) * 3.2, m.yaw + spin * (m.r[1] - 0.5) * 2.4, spin * (m.r[2] - 0.5) * 3.6], vis: k > 0 ? 1 : 0, land: t - t1 };
}

// Digital Blue pulse along the framing, 0..1. Intro: a flash on landing plus one run-in pulse (3.0-4.2 s) that
// opens the card. Hold: two pulses per loop, outside-in, phase-locked to the loop.
function pulse(m, t) {
  const flash = m.land >= 0 ? Math.exp(-m.land * 5) * 0.8 : 0;
  const lead = (() => { const head = lerp(-0.15, 1.15, segment(t, 3.0, 4.3)); const d = head - m.u; return d > 0 && d < 0.18 ? Math.sin((d / 0.18) * Math.PI) : 0; })();
  const w = env(t, 5.2, INTRO);
  const ph = (((t - INTRO) / (LOOP / 2)) % 1 + 1) % 1;
  const d = (((ph - m.u) % 1) + 1) % 1;
  const hold = d < 0.22 ? Math.sin((d / 0.22) * Math.PI) * 0.75 : 0;
  return clamp(Math.max(flash, lead) * (1 - w) + hold * w);
}

// A unit box with a per-face shade (px, nx, py, ny, pz, nz) as vertex colours, so faces read apart under flat light.
function shadedBox(shade) {
  const g = new THREE.BoxGeometry(1, 1, 1);
  const col = new Float32Array(24 * 3);
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) col.fill(shade[f], (f * 4 + v) * 3, (f * 4 + v) * 3 + 3);
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
}

function Framing({ look, t }) {
  const members = useMemo(buildMembers, []);
  const { mesh, base, hi } = useMemo(() => {
    const geo = shadedBox(look.key === "dark" ? [0.8, 0.8, 0.92, 0.7, 1, 1] : [1.7, 1.7, 2.3, 0.8, 1, 1]);
    const mat = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.62, metalness: 0, vertexColors: true });
    const mesh = new THREE.InstancedMesh(geo, mat, members.length);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(members.length * 3), 3);
    mesh.frustumCulled = false;
    return { mesh, base: new THREE.Color(look.solid), hi: new THREE.Color(look.key === "dark" ? "#14C0FF" : "#14C0FF") };
  }, [members.length, look.solid, look.key]);
  useFrameLayout(() => {
    const o = new THREE.Object3D(), c = new THREE.Color();
    members.forEach((m, i) => {
      const p = memberPose(m, t);
      o.position.set(...p.pos);
      o.rotation.set(p.rot[0], p.rot[1], p.rot[2], "YXZ");
      o.scale.set(m.size[0] * p.vis + 1e-4, m.size[1] * p.vis + 1e-4, m.size[2] * p.vis + 1e-4);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      c.copy(base).lerp(hi, pulse(m, t));
      mesh.setColorAt(i, c);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
  }, [t]);
  return <primitive object={mesh} />;
}

// Camera: a push from further back through the intro, handing over to a periodic breathing move for the hold.
function rig(t, d) {
  const w = env(t, 4.6, INTRO);
  const push = lerp(2600, 0, BFS_EASE.glide(segment(t, 0, 5.6)));
  const hx = 60 * per(t - INTRO, LOOP, 1), hy = 30 * per(t - INTRO, LOOP, 1, 0.25), hz = 180 * per(t - INTRO, LOOP, 1, 0.5);
  const z = d.D + push * (1 - w) + hz * w;
  return { position: [hx * w, hy * w, z], target: [hx * w * 0.3, hy * w * 0.3, 0] };
}

export default function Shot({ meta: m, assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = LOOKS[m.look || "light"];
  if (!a) return null;
  const design = { W: GS.W, H: GS.H };
  const th = t - INTRO;
  return (
    <AbsoluteFill>
      <DesignSpace design={design}><Backdrop look={look} glow={0.5} grid /></DesignSpace>
      <AbsoluteFill>
        <ShotCanvas design={design} fov={FOV} far={60000}>
          <fog attach="fog" args={[look.bg, 13000, 24000]} />
          <GsLights look={look} />
          <CameraRig rig={rig} />
          <Framing look={look} t={t} />
        </ShotCanvas>
      </AbsoluteFill>
      <DesignSpace design={design}>
        <FontProvider font={a.font}>
          <NameLockup look={look} cx={GS.cx(1)} p={segment(t, 4.3, 6.2)} t={th} L={LOOP} live={env(t, 5.5, INTRO)} />
          <NameLockup look={look} cx={GS.cx(3)} p={segment(t, 4.3, 6.2)} t={th} L={LOOP} live={env(t, 5.5, INTRO)} />
          <CentreCard look={look} logo={a.logo.url} mode="logo" t={th} L={LOOP} reveal={segment(t, 3.7, 5.7)} live={env(t, 5.2, INTRO)} />
        </FontProvider>
        <Seams look={look} />
      </DesignSpace>
    </AbsoluteFill>
  );
}
