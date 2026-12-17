// BFSNE27CYL S73 CYL5F_HouseBuild3D: CYL-5 Delivery & Installed Services, direction F "Pieces come together" in
// real 3D (Ian, 17 Dec 2026: "make it look like a real 3D design ... a house in 3D being built"). Owner: B.
// Beat sheet: clients/BFS/NE27_REWORK_BEATS.md (CYL-5 F in real 3D). 4606x1728 expo cylinder, 40 s seamless loop,
// two halves of 2303 px, each with its own camera on one 3D scene (half A sees the front, half B the back).
//
// The house is real platform framing, in feet: 32'x24' on a concrete stem wall; 2x6 sill, 2x10 rim and floor joists
// at 16" o.c. on a girder, 23/32" OSB subfloor in staggered 4x8 sheets; 2x6 wall panels (studs 16" o.c., double top
// plate, 92-5/8" studs) with king/jack studs, 2-2x10 headers, rough sills and cripples; Fink (W) trusses 6/12 at
// 24" o.c. with 12" overhangs and gable-end trusses (studs 16" o.c.). Not scissor trusses (client note, 16 Dec).
//
// Pieces hover exploded in depth, land in delivery order (06:30 STAGED ... 13:00 INSTALLED) into a dashed ghost of
// the finished frame, the headline lands, then the pieces exhale back out so frame 1200 equals frame 0.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, delayRender, continueRender, cancelRender, useVideoConfig } from "remotion";
import { useThree } from "@react-three/fiber";
import { useAssets, useT, useFrameLayout, DesignSpace } from "../lib/three.jsx";
import { rng, segment, clamp, lerp, smoothstep, cubicInOut, BFS_EASE, bezier3 } from "../lib/math.js";
import tokens from "../../clients/BFS/brand_tokens.json";

export const meta = {
  job: "BFSNE27CYL",
  shot: "S73",
  name: "CYL5F_HouseBuild3D",
  owner: "B",
  title: "CYL-5 F: a real 3D house frame comes together from its delivered pieces (Delivery & Installed Services)",
  design: { width: 4606, height: 1728 },
  fps: 30,
  seconds: 40,
  seed: 1217,
  checkpoints: [0, 3, 6.5, 9, 12, 15.5, 20, 23, 26.5, 29, 31.5, 34, 36.5, 39.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
  },
};

const C = Object.fromEntries(Object.entries(tokens.colors).map(([k, v]) => [k, v.hex]));
const W = 4606, H = 1728, HW = W / 2;           // design px; one half = 2303
const SAFE_Y = Math.round(H * 0.85);            // nothing key below this line (bottom 15 %, YES_NO N27)
const LOOP = 40;
const TAU = Math.PI * 2;
const CAD = "'Roboto Condensed', 'Roboto', sans-serif";
const deg = (d) => (d * Math.PI) / 180;

// ================================================================ the house (feet)
const IN = (i) => i / 12;
const T2 = IN(1.5), D4 = IN(3.5), D6 = IN(5.5), D10 = IN(9.25);
const FT = 1.0 + T2 + D10 + IN(0.75);          // finished floor height: stem 1'-0", sill, 2x10, 3/4" OSB
const STUD = IN(92.625);
const WALL_H = T2 + STUD + 2 * T2;              // 8'-1 1/8"
const TW = FT + WALL_H;                         // top of wall = truss bearing
const RO_TOP = T2 + IN(82.625) + IN(0.25);      // rough-opening top, wall-local (header bottom)
const HDR_TOP = T2 + STUD;                      // header top = underside of the top plate
const PITCH = 6 / 12;
const COS = 1 / Math.sqrt(1 + PITCH * PITCH);
const yTopC = (z) => D4 + (D4 / 2) / COS + PITCH * (12 - Math.abs(z));   // top-chord centreline above truss seat

// Box list helpers: a box is [cx, cy, cz, sx, sy, sz] in piece-local feet.
function boxesGeo(boxes) {
  const gs = boxes.map(([cx, cy, cz, sx, sy, sz]) => { const g = new THREE.BoxGeometry(sx, sy, sz); g.translate(cx, cy, cz); return g; });
  return mergeGeometries(gs, false);
}
// A member in a truss plane (y-z), thickness along x: from (z1, y1) to (z2, y2), in-plane depth d.
function memberGeo(z1, y1, z2, y2, d = D4, t = T2) {
  const L = Math.hypot(z2 - z1, y2 - y1);
  const g = new THREE.BoxGeometry(t, d, L);
  g.rotateX(-Math.atan2(y2 - y1, z2 - z1));
  g.translate(0, (y1 + y2) / 2, (z1 + z2) / 2);
  return g;
}

// One wall panel in wall-local coordinates: u along the wall, y up from the floor, w across (0 outer face, -D6 inner).
function wallPanelBoxes(u0, u1, openings) {
  const out = [];
  const L = u1 - u0, uc = (u0 + u1) / 2, wc = -D6 / 2;
  // bottom plate (cut out under doors)
  let segs = [[u0, u1]];
  for (const o of openings) if (o.door) segs = segs.flatMap(([a, b]) => {
    const l = o.c - o.w / 2, r = o.c + o.w / 2;
    if (r <= a || l >= b) return [[a, b]];
    return [[a, l], [r, b]].filter(([x, y]) => y - x > 0.05);
  });
  for (const [a, b] of segs) out.push([(a + b) / 2, T2 / 2, wc, b - a, T2, D6]);
  out.push([uc, T2 + STUD + T2 / 2, wc, L, T2, D6]);              // top plate
  out.push([uc, T2 + STUD + T2 * 1.5, wc, L, T2, D6]);            // cap (double top plate)
  const stud = (u, y0 = T2, y1 = T2 + STUD) => out.push([u, (y0 + y1) / 2, wc, T2, y1 - y0, D6]);
  // layout studs at 16" o.c. from the panel start, plus end studs
  const blocked = (u) => openings.some((o) => u > o.c - o.w / 2 - IN(4.5) && u < o.c + o.w / 2 + IN(4.5));
  stud(u0 + T2 / 2); stud(u1 - T2 / 2);
  for (let u = u0 + IN(16); u < u1 - IN(3); u += IN(16)) {
    if (!blocked(u)) stud(u);
    else for (const o of openings) if (!o.door && u > o.c - o.w / 2 && u < o.c + o.w / 2) stud(u, T2, o.bottom - T2);   // cripples under the sill
  }
  for (const o of openings) {
    const l = o.c - o.w / 2, r = o.c + o.w / 2;
    stud(l - T2 / 2, T2, RO_TOP); stud(r + T2 / 2, T2, RO_TOP);                   // jack (trimmer) studs
    stud(l - T2 * 1.5); stud(r + T2 * 1.5);                                         // king studs
    out.push([o.c, (RO_TOP + HDR_TOP) / 2, wc, o.w + 2 * T2, HDR_TOP - RO_TOP, D6]);  // 2-2x10 header
    if (!o.door) out.push([o.c, o.bottom - T2 / 2, wc, o.w, T2, D6]);              // rough sill
  }
  return out;
}

// Wall placements. map(box) -> world-oriented box relative to the panel origin.
const WALLS = {
  front: { n: [0, 0, 1], map: ([u, y, w, su, sy, sw]) => [u, y, 12 + w, su, sy, sw] },
  back: { n: [0, 0, -1], map: ([u, y, w, su, sy, sw]) => [u, y, -12 - w, su, sy, sw] },
  left: { n: [-1, 0, 0], map: ([u, y, w, su, sy, sw]) => [-16 - w, y, u, sw, sy, su] },
  right: { n: [1, 0, 0], map: ([u, y, w, su, sy, sw]) => [16 + w, y, u, sw, sy, su] },
};
const WIN = (c) => ({ c, w: IN(36.5), bottom: RO_TOP - IN(60.5), kind: "3050" });     // 3050 SH: RO 36-1/2 x 60-1/2
const DOOR = (c) => ({ c, w: IN(38), bottom: T2, door: true, kind: "3068" });           // 3068 entry: RO 38 x 82-1/2
const SIDE = 12 - D6;
const PANELS = [
  { id: "W1", wall: "front", u: [-16, 0], open: [WIN(-10), DOOR(-3)], batch: 1 },
  { id: "W2", wall: "front", u: [0, 16], open: [WIN(8)], batch: 1 },
  { id: "W3", wall: "left", u: [-SIDE, SIDE], open: [WIN(0)], batch: 1 },
  { id: "W4", wall: "back", u: [-16, 0], open: [WIN(-8)], batch: 2 },
  { id: "W5", wall: "back", u: [0, 16], open: [WIN(8)], batch: 2 },
  { id: "W6", wall: "right", u: [-SIDE, SIDE], open: [WIN(0)], batch: 2 },
];

function trussGeo(gable) {
  const gs = [];
  gs.push(memberGeo(-12, D4 / 2, 12, D4 / 2));                                     // bottom chord
  const tail = 13, yT = (z) => yTopC(z);
  gs.push(memberGeo(-tail, yT(-tail) - PITCH * 0 , 0, yT(0)));                    // top chords with 12" tails
  gs.push(memberGeo(0, yT(0), tail, yT(tail)));
  if (!gable) {                                                                     // Fink (W) webs
    for (const s of [-1, 1]) {
      gs.push(memberGeo(s * 4, D4 / 2, 0, yT(0) - 0.2));
      gs.push(memberGeo(s * 4, D4 / 2, s * 6, yT(s * 6)));
    }
  } else {
    for (let z = -12 + IN(16); z < 12 - IN(3); z += IN(16)) {
      const top = yT(z) - (D4 / 2) / COS;
      if (top - D4 > 0.2) gs.push(memberGeo(z, D4, z, top, D4));
    }
  }
  return mergeGeometries(gs, false);
}
function windowGeo() {      // outward = +z, centred on the rough opening; frame 3'-0" x 5'-0"
  const w = 3, h = 5, f = IN(2), d = IN(4.5), z = -d / 2 + IN(1);
  const frame = boxesGeo([
    [-(w - f) / 2, 0, z, f, h, d], [(w - f) / 2, 0, z, f, h, d],
    [0, (h - f) / 2, z, w, f, d], [0, -(h - f) / 2, z, w, f, d],
    [0, 0.25, z + IN(0.5), w - 2 * f, IN(1.75), IN(2.5)],                          // meeting rail (single hung)
    [0, -(h / 2) - IN(0.75), z + IN(1.5), w + IN(2), IN(1.5), d + IN(2)],        // sill nose
  ]);
  const glass = boxesGeo([[0, 0, z, w - 2 * f, h - 2 * f, IN(0.4)]]);
  return { frame, glass };
}
function doorGeo() {        // 3068: slab 3'-0" x 6'-8"
  const w = 3, h = IN(80), f = IN(1.5), d = IN(4.5), z = -d / 2 + IN(1), y0 = h / 2 - (RO_TOP - T2) / 2;
  const frame = boxesGeo([
    [-(w + f) / 2, y0, z, f, h + f, d], [(w + f) / 2, y0, z, f, h + f, d], [0, y0 + (h + f) / 2, z, w + 2 * f, f, d],
    [0, y0, z + IN(0.5), w, h, IN(1.75)],                                           // slab
    [0, y0 + IN(18), z + IN(1.6), w - IN(10), h * 0.34, IN(0.3)],                  // two raised panels
    [0, y0 - IN(18), z + IN(1.6), w - IN(10), h * 0.34, IN(0.3)],
    [w / 2 - IN(4), y0 - IN(2), z + IN(2.4), IN(1.2), IN(1.2), IN(2)],            // lever
  ]);
  return { frame, glass: null };
}

// ---------------------------------------------------------------- the pieces, in delivery order
function buildPieces() {
  const R = rng(meta.seed);
  const pieces = [];
  const jit = (a) => R.range(-a, a);
  const add = (p) => { p.i = pieces.length; pieces.push(p); return p; };
  const rotOff = (a) => [deg(jit(a)), deg(jit(a)), deg(jit(a))];

  // foundation: the jobsite plate, already on site (it never moves)
  const fnd = boxesGeo([
    [0, 0.5, 12 - IN(4), 32, 1, IN(8)], [0, 0.5, -12 + IN(4), 32, 1, IN(8)],
    [-16 + IN(4), 0.5, 0, IN(8), 1, 24 - IN(16)], [16 - IN(4), 0.5, 0, IN(8), 1, 24 - IN(16)],
    ...[-8, 0, 8].map((x) => [x, (1 + T2 - D10) / 2, 0, 1, 1 + T2 - D10, 1]),
  ]);
  add({ id: "FND", kind: "concrete", geo: fnd, home: [0, 0, 0], static: true });

  // 06:30 STAGED: floor system
  const yRim = 1 + T2 + D10 / 2;
  add({ id: "F0", kind: "lumber", batch: 0, t0: 5.0, dur: 2.8, e0: 36.9, ring: true, home: [0, 0, 0],
    geo: boxesGeo([
      [0, 1 + T2 / 2, 12 - D6 / 2, 32, T2, D6], [0, 1 + T2 / 2, -12 + D6 / 2, 32, T2, D6],
      [-16 + D6 / 2, 1 + T2 / 2, 0, D6, T2, 24 - 2 * D6], [16 - D6 / 2, 1 + T2 / 2, 0, D6, T2, 24 - 2 * D6],
      [0, yRim, 12 - T2 / 2, 32, D10, T2], [0, yRim, -12 + T2 / 2, 32, D10, T2],
      [-16 + T2 / 2, yRim, 0, T2, D10, 24 - 2 * T2], [16 - T2 / 2, yRim, 0, T2, D10, 24 - 2 * T2],
      [0, 1 + T2 - D10 / 2, 0, 32 - 2 * T2, D10, IN(4.5)],                     // 3-ply 2x10 girder on the piers
    ]),
    off: [0, 6.5, 0], rot: rotOff(3) });
  const joistX = []; for (let k = 1; k <= 23; k++) joistX.push(-16 + k * IN(16));
  [joistX.slice(0, 8), joistX.slice(8, 16), joistX.slice(16)].forEach((xs, b) => {
    const cx = (xs[0] + xs[xs.length - 1]) / 2;
    add({ id: `J${b}`, kind: "lumber", batch: 0, t0: 5.7 + b * 0.6, dur: 2.6, e0: 36.6 - b * 0.1, home: [cx, 0, 0],
      geo: boxesGeo(xs.map((x) => [x - cx, yRim, 0, T2, D10, 24 - 2 * T2])),
      off: [(b - 1) * 9 + jit(1.5), 4 + b * 0.8 + jit(0.6), (b === 1 ? 13 : -9) + jit(1.5)], rot: rotOff(10) });
  });
  const ySub = 1 + T2 + D10 + IN(0.75) / 2, gap = IN(0.0625);
  for (let r = 0; r < 6; r++) {
    const z0 = -12 + 4 * r, xs = r % 2 ? [[-16, -12], [-12, -4], [-4, 4], [4, 12], [12, 16]] : [[-16, -8], [-8, 0], [0, 8], [8, 16]];
    const cz = z0 + 2;
    add({ id: `S${r}`, kind: "osb", batch: 0, t0: 7.5 + r * 0.38, dur: 2.4, e0: 36.0 + (5 - r) * 0.1, home: [0, 0, cz], ring: r === 5,
      geo: boxesGeo(xs.map(([a, b]) => [(a + b) / 2, ySub, 0, b - a - 2 * gap, IN(0.75), 4 - 2 * gap])),
      off: [jit(3), 7.5 + r * 0.9 + jit(0.4), Math.sign(cz) * (8 + Math.abs(cz) * 0.6) + jit(1)], rot: rotOff(9) });
  }

  // 07:15 LOADED / 09:00 DELIVERED: wall panels
  PANELS.forEach((P, k) => {
    const Wd = WALLS[P.wall], uc = (P.u[0] + P.u[1]) / 2;
    const local = wallPanelBoxes(P.u[0], P.u[1], P.open).map(Wd.map);
    const anchor = Wd.map([uc, 0, -D6 / 2, 0, 0, 0]);
    const home = [anchor[0], FT, anchor[2]];
    const geo = boxesGeo(local.map(([x, y, z, sx, sy, sz]) => [x - home[0], y, z - home[2], sx, sy, sz]));
    const n = Wd.n, kk = P.batch === 1 ? k : k - 3;
    add({ id: P.id, kind: "lumber", batch: P.batch, t0: (P.batch === 1 ? 10.5 : 14.0) + kk * 0.7, dur: 2.8, e0: 35.5 + (5 - k) * 0.1,
      home, geo, ring: true, normal: n,
      off: [n[0] * (12 + jit(2)) + (n[2] ? jit(5) : 0), 4.5 + jit(1.2), n[2] * (12 + jit(2)) + (n[0] ? jit(5) : 0)],
      rot: [deg(n[2] * 12 + jit(3)), deg(jit(10)), deg(-n[0] * 12 + jit(3))] });
  });

  // 10:30 CRANE SET: trusses at 24" o.c., gable ends at both ends
  const tx = [-16 + T2 / 2]; for (let x = -14; x <= 14; x += 2) tx.push(x); tx.push(16 - T2 / 2);
  const gTruss = trussGeo(false), gGable = trussGeo(true);
  tx.forEach((x, i) => {
    const gable = i === 0 || i === tx.length - 1;
    add({ id: `T${i}`, kind: "lumber", batch: 3, crane: true, t0: 18.6 + i * 0.34, dur: 2.3, e0: 34.8 + (tx.length - 1 - i) * 0.06,
      home: [x, TW, 0], geo: gable ? gGable : gTruss, ring: i === 0 || i === 8 || i === tx.length - 1,
      off: [x * 0.55 + jit(0.6), 13 + 2.2 * Math.sin(i * 0.9) + jit(0.5), (i % 2 ? 2.5 : -2.5) + jit(1)],
      rot: [deg(jit(3)), deg(jit(12)), deg(jit(4))] });
  });

  // 13:00 INSTALLED: windows and the door
  const wg = windowGeo(), dg = doorGeo();
  const units = [];
  PANELS.forEach((P) => P.open.forEach((o) => units.push({ P, o })));
  const order = [0, 1, 2, 3, 4, 5, 6];
  units.forEach(({ P, o }, j) => {
    const Wd = WALLS[P.wall];
    const c = Wd.map([o.c, 0, 0, 0, 0, 0]);
    const yMid = o.door ? FT + (T2 + RO_TOP) / 2 : FT + (o.bottom + RO_TOP) / 2;
    const n = Wd.n, q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...n));
    if (n[2] < 0) q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
    const g = o.door ? dg : wg;
    add({ id: `U${j}`, kind: "unit", batch: 4, t0: 24.8 + order[j] * 0.4, dur: 1.8, e0: 34.5 + j * 0.05, slide: true, ring: true,
      home: [c[0], yMid, c[2]], homeQ: q, geo: g.frame, glass: g.glass, normal: n, door: !!o.door,
      off: [n[0] * (9 + jit(1.5)), 2.5 + jit(1), n[2] * (9 + jit(1.5))], rot: rotOff(8) });
  });
  return pieces;
}

// ---------------------------------------------------------------- per-piece motion (pure function of t)
const DROP = BFS_EASE.drop;
const EXHALE = 3.0;
function bob(p, t) {
  const f = p.i * 1.731;
  return [0.35 * Math.sin((TAU * t) / 10 + f), 0.5 * Math.sin((TAU * t) / 8 + f * 1.3), 0.35 * Math.sin((TAU * t) / 10 + f * 0.7 + 1.1)];
}
const _q0 = new THREE.Quaternion(), _q1 = new THREE.Quaternion(), _e = new THREE.Euler();
function pose(p, t) {
  if (p.static) return { pos: p.home, quat: new THREE.Quaternion(), u: 1, E: 0, a: 1 };
  const u = segment(t, p.t0, p.t0 + p.dur), ue = DROP(u);
  const E = cubicInOut(segment(t, p.e0, p.e0 + EXHALE));
  const b = bob(p, t);
  const rb = Math.sin((TAU * t) / 20 + p.i) * deg(2.5);
  _e.set(p.rot[0] + rb, p.rot[1] + rb * 0.7, p.rot[2] - rb); _q0.setFromEuler(_e);   // exploded orientation
  const H0 = p.home, O = p.off;
  let pos, mixQ, a;
  if (E > 0) {
    a = 1 - E;
    const lift = Math.sin(Math.PI * E) * 1.6;
    pos = [H0[0] + O[0] * E + b[0] * E, H0[1] + O[1] * E + b[1] * E + lift, H0[2] + O[2] * E + b[2] * E];
    mixQ = E;
  } else {
    a = ue;
    const P0 = [H0[0] + O[0], H0[1] + O[1], H0[2] + O[2]];
    let P1, P2;
    if (p.crane) {        // glide in high under the crane, then lower straight down onto the plates
      P1 = [H0[0] + O[0] * 0.2, P0[1] + 1.5, H0[2] + O[2] * 0.2];
      P2 = [H0[0], H0[1] + 3.2, H0[2]];
    } else if (p.slide) { // windows/doors: line up outside the opening, then slide in along the wall normal
      const n = p.normal;
      P1 = [H0[0] + n[0] * 6, H0[1] + 0.6, H0[2] + n[2] * 6];
      P2 = [H0[0] + n[0] * 2.2, H0[1], H0[2] + n[2] * 2.2];
    } else {
      P1 = [P0[0], P0[1] + 2.5, P0[2]];
      P2 = [H0[0], H0[1] + 3.0, H0[2]];
    }
    pos = bezier3(P0, P1, P2, H0, ue);
    const k = 1 - ue;
    pos = [pos[0] + b[0] * k, pos[1] + b[1] * k, pos[2] + b[2] * k];
    if (p.crane) pos[1] -= 0.16 * Math.sin(Math.PI * segment(u, 0.74, 1));            // soft settle onto the plates
    mixQ = 1 - cubicInOut(u);
  }
  _q1.identity().slerp(_q0, mixQ);
  const quat = (p.homeQ ? p.homeQ.clone() : new THREE.Quaternion()).multiply(_q1);
  return { pos, quat, u, E, a };
}
const landT = (p) => p.t0 + p.dur;
const flashOf = (p, t) => (p.static ? 0 : t >= landT(p) && t < p.e0 ? Math.exp(-(t - landT(p)) / 0.55) : 0);
const flying = (p, t) => !p.static && ((t > p.t0 && t < landT(p)) || (t > p.e0 && t < p.e0 + EXHALE));

// ================================================================ camera (shared by the canvases and the DOM overlay)
const CAM_KEYS = [   // t, distance, elevation (deg), target height, lens shift (fraction of the half width)
  [0, 150, 26, 7.0, 0.10], [4.5, 150, 26, 7.0, 0.10], [9.5, 118, 25, 5.5, 0.11], [17.5, 114, 26, 6.0, 0.11],
  [20.5, 120, 31, 8.5, 0.11], [26.5, 118, 28, 8.0, 0.11], [30, 126, 25, 8.0, 0.17], [34.5, 126, 25, 8.0, 0.17], [40, 150, 26, 7.0, 0.10],
];
function camKey(t) {
  let i = 0; while (i < CAM_KEYS.length - 2 && t >= CAM_KEYS[i + 1][0]) i++;
  const A = CAM_KEYS[i], B = CAM_KEYS[i + 1], k = cubicInOut(segment(t, A[0], B[0]));
  return A.map((v, j) => lerp(v, B[j], k));
}
function camState(t, half) {
  const [, R, el, ty, sx] = camKey(t);
  const az = deg(38 + half * 180 + 14 * Math.sin((TAU * t) / LOOP) + 5 * Math.sin((TAU * t) / 20 + 0.7));
  const e = deg(el + 1.5 * Math.sin((TAU * t) / LOOP + 1.2));
  return { pos: [R * Math.cos(e) * Math.sin(az), ty + R * Math.sin(e), R * Math.cos(e) * Math.cos(az)], target: [0, ty, 0], fov: 28, sx };
}
function applyCam(cam, s, w, h) {
  cam.fov = s.fov; cam.aspect = w / h; cam.near = 1; cam.far = 900;
  cam.position.set(...s.pos); cam.up.set(0, 1, 0); cam.lookAt(...s.target);
  cam.setViewOffset(w, h, -s.sx * w, 0, w, h);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
}
const _pc = new THREE.PerspectiveCamera();
function projector(t, half) {
  applyCam(_pc, camState(t, half), HW, H);
  const v = new THREE.Vector3();
  return (p) => { v.set(p[0], p[1], p[2]).project(_pc); return { x: (v.x + 1) / 2 * HW, y: (1 - v.y) / 2 * H, ok: v.z < 1 && v.z > -1 }; };
}

// ================================================================ 3D scene
function Rig({ half }) {
  const { camera, size } = useThree();
  const t = useT();
  useFrameLayout(() => { applyCam(camera, camState(t, half), size.width, size.height); }, [t, size.width]);
  return null;
}

function makeGridMat() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uC: { value: new THREE.Color(C.digital_blue) } },
    vertexShader: "varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `
      varying vec3 vW; uniform vec3 uC;
      float gl1(float c, float px){ float d = abs(fract(c - 0.5) - 0.5) / fwidth(c); return 1.0 - clamp(d / px, 0.0, 1.0); }
      void main(){
        float minor = max(gl1(vW.x / 2.0, 0.9), gl1(vW.z / 2.0, 0.9));
        float major = max(gl1(vW.x / 8.0, 1.3), gl1(vW.z / 8.0, 1.3));
        float r = length(vW.xz);
        float fade = 1.0 - smoothstep(24.0, 58.0, r);
        float a = max(minor * 0.10, major * 0.26) * fade;
        gl_FragColor = vec4(uC, a);
      }`,
  });
}

function useSceneData() {
  return useMemo(() => {
    const pieces = buildPieces();
    const mats = {
      lumber: new THREE.MeshLambertMaterial({ color: "#E9EEF7" }),
      osb: new THREE.MeshLambertMaterial({ color: "#C4D3EE" }),
      concrete: new THREE.MeshLambertMaterial({ color: "#7F95C4" }),
      unit: new THREE.MeshLambertMaterial({ color: "#F4F6FA" }),
      glass: new THREE.MeshLambertMaterial({ color: C.digital_blue, transparent: true, opacity: 0.38, depthWrite: false }),
      cable: new THREE.MeshBasicMaterial({ color: C.limestone_white, transparent: true }),
      hook: new THREE.MeshLambertMaterial({ color: C.safety_green, transparent: true }),
    };
    for (const p of pieces) {
      p.edges = new THREE.EdgesGeometry(p.geo, 25);
      p.edgeMat = new THREE.LineBasicMaterial({ color: C.digital_blue, transparent: true, opacity: 0.5 });
      p.ghostMat = new THREE.LineDashedMaterial({ color: C.digital_blue, transparent: true, opacity: 0.25, dashSize: 0.9, gapSize: 0.6, depthWrite: false });
      p.ghost = new THREE.LineSegments(p.edges, p.ghostMat);
      p.ghost.computeLineDistances();
      if (p.homeQ) p.ghost.quaternion.copy(p.homeQ);
      p.ghost.position.set(...p.home);
    }
    // crane rig parts (piece-local, above the truss peak)
    const peak = yTopC(0) + D4;
    const rig = {
      cable: boxesGeo([[0, peak + 2.6 + 40, 0, 0.06, 80, 0.06]]),
      hook: boxesGeo([[0, peak + 2.3, 0, 0.5, 0.7, 0.35], [0, peak + 1.75, 0, 0.12, 0.45, 0.12]]),
      slings: new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, peak + 1.55, 0), new THREE.Vector3(0, yTopC(5), -5), new THREE.Vector3(0, peak + 1.55, 0), new THREE.Vector3(0, yTopC(5), 5)]),
      slingMat: new THREE.LineBasicMaterial({ color: C.limestone_white, transparent: true }),
    };
    // ground dimension strings (both sides of the house), drawn on the grid
    const dimPts = [];
    const seg = (a, b) => dimPts.push(new THREE.Vector3(...a), new THREE.Vector3(...b));
    for (const s of [1, -1]) {
      const zd = s * 15, xd = s * 19, y = 0.03;
      seg([-16, y, zd], [16, y, zd]); seg([-16, y, s * 12.4], [-16, y, zd + s * 0.8]); seg([16, y, s * 12.4], [16, y, zd + s * 0.8]);
      seg([-16.5, y, zd + 0.5], [-15.5, y, zd - 0.5]); seg([15.5, y, zd + 0.5], [16.5, y, zd - 0.5]);
      seg([xd, y, -12], [xd, y, 12]); seg([s * 16.4, y, -12], [xd + s * 0.8, y, -12]); seg([s * 16.4, y, 12], [xd + s * 0.8, y, 12]);
      seg([xd - 0.5, y, -12.5], [xd + 0.5, y, -11.5]); seg([xd - 0.5, y, 11.5], [xd + 0.5, y, 12.5]);
    }
    const dims = new THREE.BufferGeometry().setFromPoints(dimPts);
    const dimMat = new THREE.LineBasicMaterial({ color: C.digital_blue, transparent: true, opacity: 0.55 });
    return { pieces, mats, rig, dims, dimMat, gridMat: makeGridMat() };
  }, []);
}

function Piece({ p, t, data }) {
  const s = pose(p, t);
  const showCrane = p.crane ? smoothstep(p.t0 - 0.3, p.t0 + 0.4, t) * (1 - smoothstep(landT(p) + 0.1, landT(p) + 0.9, t)) : 0;
  return (
    <group position={s.pos} quaternion={s.quat}>
      <mesh geometry={p.geo} material={data.mats[p.kind]} castShadow receiveShadow />
      {p.glass && <mesh geometry={p.glass} material={data.mats.glass} />}
      <lineSegments geometry={p.edges} material={p.edgeMat} />
      {showCrane > 0.002 && (
        <group>
          <mesh geometry={data.rig.cable} material={data.mats.cable} material-opacity={0.7 * showCrane} />
          <mesh geometry={data.rig.hook} material={data.mats.hook} material-opacity={showCrane} />
          <lineSegments geometry={data.rig.slings} material={data.rig.slingMat} material-opacity={0.8 * showCrane} />
        </group>
      )}
    </group>
  );
}

function Scene({ half, data }) {
  const t = useT();
  // materials are shared by both canvases; both halves see the same values for the same t
  useFrameLayout(() => {
    for (const p of data.pieces) {
      const s = pose(p, t);
      p.edgeMat.opacity = p.static ? 0.35 : flying(p, t) ? 0.95 : clamp(0.42 + (1 - s.a) * 0.18 + 0.55 * flashOf(p, t), 0, 1);
      p.edgeMat.color.set(flashOf(p, t) > 0.05 || flying(p, t) ? C.digital_blue : "#5FD3FF");
      p.ghostMat.opacity = p.static ? 0 : (p.crane ? 0.1 : 0.15) * (1 - s.a);
    }
  }, [t]);
  const fogColor = "#0B2BA6";
  return (
    <>
      <fog attach="fog" args={[fogColor, 110, 250]} />
      <ambientLight intensity={1.35} color={"#9DB4F0"} />
      <hemisphereLight args={["#FFFFFF", "#2A3FA8", 0.7]} />
      <directionalLight position={[34, 60, 26]} intensity={2.1} castShadow
        shadow-mapSize={[4096, 4096]} shadow-camera-left={-48} shadow-camera-right={48} shadow-camera-top={48} shadow-camera-bottom={-48}
        shadow-camera-near={10} shadow-camera-far={180} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={4} />
      <directionalLight position={[-40, 25, -30]} intensity={0.7} color={"#BFD6FF"} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[220, 220]} />
        <shadowMaterial transparent opacity={0.38} color={C.dark_navy} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} material={data.gridMat}>
        <planeGeometry args={[220, 220]} />
      </mesh>
      <lineSegments geometry={data.dims} material={data.dimMat} />
      {data.pieces.map((p) => <primitive key={`g${p.id}`} object={p.ghost} />)}
      {data.pieces.map((p) => <Piece key={p.id} p={p} t={t} data={data} />)}
    </>
  );
}

function HalfCanvas({ half, data }) {
  const { width, height } = useVideoConfig();
  const hw = width / 2;
  const mask = "linear-gradient(to right, transparent 0%, #000 6.5%, #000 93.5%, transparent 100%)";
  return (
    <div style={{ position: "absolute", left: half * hw, top: 0, width: hw, height, WebkitMaskImage: mask, maskImage: mask }}>
      <ThreeCanvas width={hw} height={height} linear flat legacy dpr={1} shadows
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: true, powerPreference: "high-performance" }}
        camera={{ fov: 28, near: 1, far: 900, position: [0, 40, 100] }}
        onCreated={({ gl }) => { gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.toneMapping = THREE.NoToneMapping; gl.setClearColor(0x000000, 0); }}>
        <Rig half={half} />
        <Scene half={half} data={data} />
      </ThreeCanvas>
    </div>
  );
}

// ================================================================ 2D: type, Hulu borders, atmosphere
function useFonts() {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fonts: Roboto Condensed"));
  useEffect(() => {
    Promise.all([import("@fontsource/roboto-condensed/400.css"), import("@fontsource/roboto-condensed/700.css")])
      .then(() => Promise.all(["400 40px 'Roboto Condensed'", "700 40px 'Roboto Condensed'"].map((f) => document.fonts.load(f))))
      .then(() => { setOk(true); continueRender(h); }).catch((e) => cancelRender(e));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return ok;
}

// Brother 1816 outlines (units/em 1000, caps 720, y up). Returns { width, el } at a given cap height.
function brother(font, weight, text, cap, track = 0) {
  const g = font[weight], s = cap / 720;
  let x = 0; const parts = [];
  for (const ch of text) {
    const gl = g[ch] || g[ch.toUpperCase()];
    if (!gl) { x += 260 * s + track; continue; }
    if (gl.d) parts.push(<path key={parts.length} d={gl.d} transform={`translate(${x.toFixed(2)} 0) scale(${s} ${-s})`} />);
    x += gl.w * s + track;
  }
  return { width: x - track, el: parts };
}

const abs = (style) => ({ position: "absolute", ...style });

/** Hulu border: draws on clockwise from the top-left, keeps a slow soft chase and a gentle corner-node pulse,
 *  and leads the exit (draws off before the content fades). in/out are seconds. */
function Hulu({ x, y, w, h, t, tin = -99, tout = 999, period = 20, phase = 0, fill = "rgba(12,39,71,0.86)", stroke = C.digital_blue, node = 12, children }) {
  const P = 2 * (w + h);
  const on = cubicInOut(segment(t, tin, tin + 0.9));
  const off = cubicInOut(segment(t, tout, tout + 0.8));
  const drawn = on * (1 - off);
  const content = smoothstep(tin + 0.35, tin + 0.95, t) * (1 - smoothstep(tout + 0.25, tout + 0.75, t));
  if (drawn <= 0.001 && content <= 0.001) return null;
  const s = (((t + phase) / period) % 1 + 1) % 1;
  const seg = P * 0.11;
  const dash = off > 0 ? `${P * (1 - off)} ${P}` : `${P * on} ${P}`;
  const dashOff = off > 0 ? -P * off : 0;
  const pulse = (k) => 0.72 + 0.28 * Math.sin((TAU * t) / 5 + k * 1.57 + phase);
  return (
    <div style={abs({ left: x, top: y, width: w, height: h })}>
      <div style={abs({ inset: 0, background: fill, opacity: content })} />
      <svg width={w + 40} height={h + 40} viewBox={`-20 -20 ${w + 40} ${h + 40}`} style={abs({ left: -20, top: -20, overflow: "visible" })}>
        <rect x={0} y={0} width={w} height={h} fill="none" stroke={stroke} strokeOpacity={0.55} strokeWidth={2.5} strokeDasharray={dash} strokeDashoffset={dashOff} />
        {drawn > 0.98 && (
          <g>
            <rect x={0} y={0} width={w} height={h} fill="none" stroke={stroke} strokeWidth={9} strokeOpacity={0.22 * content} strokeDasharray={`${seg} ${P / 2 - seg}`} strokeDashoffset={-s * P} style={{ filter: "blur(5px)" }} />
            <rect x={0} y={0} width={w} height={h} fill="none" stroke={"#BDEBFF"} strokeWidth={3.5} strokeOpacity={0.85 * content} strokeDasharray={`${seg} ${P / 2 - seg}`} strokeDashoffset={-s * P} strokeLinecap="square" />
          </g>
        )}
        {[[0, 0], [w, 0], [w, h], [0, h]].map(([cx, cy], k) => {
          const vis = smoothstep(k * 0.22, k * 0.22 + 0.12, on) * (1 - smoothstep(k * 0.2, k * 0.2 + 0.15, off));
          return <rect key={k} x={cx - node / 2} y={cy - node / 2} width={node} height={node} fill={stroke} opacity={vis * pulse(k)} />;
        })}
      </svg>
      <div style={abs({ inset: 0, opacity: content })}>{children}</div>
    </div>
  );
}

// ---------------------------------------------------------------- atmosphere (behind everything; wraps at x 0 / W)
const ATM = (() => {
  const R = rng(meta.seed + 7);
  const sq = [];
  for (let i = 0; i < 84; i++) sq.push({ x: R.range(0, W), y: R.range(40, H - 40), s: R.pick([6, 8, 10, 14, 18, 24]), c: R() < 0.75 ? C.digital_blue : C.limestone_white,
    o: R.range(0.07, 0.3), kx: R.int(1, 2), ky: R.int(1, 3), ax: R.range(18, 60), ay: R.range(12, 40), f: R.range(0, TAU), tw: R.pick([4, 5, 8, 10]) });
  const nodes = [];
  for (let i = 0; i < 46; i++) nodes.push({ gx: R.int(0, 48), gy: R.int(1, 17), per: R.pick([5, 8, 10]), f: R.range(0, TAU) });
  const outl = [];
  for (let i = 0; i < 8; i++) outl.push({ x: R.range(0, W), y: R.range(120, H - 300), s: R.range(140, 420), r: R.pick([0, 45]), o: R.range(0.05, 0.1), f: R.range(0, TAU) });
  return { sq, nodes, outl };
})();
const GRID = W / 49;     // 94 px, divides the full width, so the grid wraps

function Atmosphere({ t }) {
  const wrapX = (x, pad) => { const out = [x]; if (x < pad) out.push(x + W); if (x > W - pad) out.push(x - W); return out; };
  const lines = [];
  for (let i = 0; i < 49; i++) lines.push(<line key={`v${i}`} x1={i * GRID} y1={0} x2={i * GRID} y2={H} stroke="#FFFFFF" strokeOpacity={i % 7 === 0 ? 0.075 : 0.04} strokeWidth={2} />);
  for (let j = 0; j <= 18; j++) lines.push(<line key={`h${j}`} x1={0} y1={j * GRID} x2={W} y2={j * GRID} stroke="#FFFFFF" strokeOpacity={j % 7 === 0 ? 0.075 : 0.04} strokeWidth={2} />);
  return (
    <div style={abs({ left: 0, top: 0, width: W, height: H, overflow: "hidden" })}>
      <div style={abs({ inset: 0, background: `linear-gradient(to bottom, #011678 0%, ${C.builder_blue} 38%, ${C.builder_blue} 70%, #011A80 100%)` })} />
      {[0, 1].map((hf) => {
        const br = 0.75 + 0.25 * Math.sin((TAU * t) / 10 + hf * 2);
        return <div key={hf} style={abs({ left: hf * HW + 150, top: 120, width: HW - 300, height: 1250, opacity: br,
          background: "radial-gradient(ellipse 50% 46% at 60% 52%, rgba(20,192,255,0.20) 0%, rgba(20,192,255,0.07) 45%, rgba(20,192,255,0) 75%)" })} />;
      })}
      <svg width={W} height={H} style={abs({ left: 0, top: 0 })}>
        {lines}
        {ATM.outl.map((o, i) => {
          const dx = 40 * Math.sin((TAU * t) / LOOP + o.f), dy = 26 * Math.sin((TAU * t) / 20 + o.f);
          return wrapX(o.x + dx, o.s).map((x, k) => (
            <rect key={`o${i}_${k}`} x={x - o.s / 2} y={o.y + dy - o.s / 2} width={o.s} height={o.s} fill="none" stroke="#FFFFFF" strokeOpacity={o.o} strokeWidth={2.5}
              transform={o.r ? `rotate(45 ${x} ${o.y + dy})` : undefined} />
          ));
        })}
        {ATM.nodes.map((n, i) => {
          const a = Math.pow(Math.max(0, Math.sin((TAU * t) / n.per + n.f)), 3);
          return <rect key={`n${i}`} x={n.gx * GRID - 5} y={n.gy * GRID - 5} width={10} height={10} fill={C.digital_blue} opacity={0.55 * a} />;
        })}
        {ATM.sq.map((q, i) => {
          const x = q.x + q.ax * Math.sin((TAU * t * q.kx) / LOOP + q.f), y = q.y + q.ay * Math.sin((TAU * t * q.ky) / LOOP + q.f * 1.7);
          const o = q.o * (0.65 + 0.35 * Math.sin((TAU * t) / q.tw + q.f));
          return wrapX(x, 30).map((xx, k) => <rect key={`s${i}_${k}`} x={xx - q.s / 2} y={y - q.s / 2} width={q.s} height={q.s} fill={q.c} opacity={o} />);
        })}
      </svg>
    </div>
  );
}

// ---------------------------------------------------------------- per-half overlay: header, timeline, callouts, end card
const CHIPS = [
  { t: 5.0, time: "06:30", label: "STAGED" },
  { t: 10.5, time: "07:15", label: "LOADED" },
  { t: 14.0, time: "09:00", label: "DELIVERED" },
  { t: 18.6, time: "10:30", label: "CRANE SET" },
  { t: 24.8, time: "13:00", label: "INSTALLED" },
];
const CHIP_OUT = 28.4;
const HEAD_IN = 29.0, HEAD_OUT = 36.6, SLOT_IN = 30.2, SLOT_OUT = 36.2;

const CALLOUTS = [   // per half: world anchor (half A front, half B back), label, window
  { a: [[12, 1.55, 12.05], [-12, 1.55, -12.05]], text: '2x10 FLOOR JOISTS @ 16" O.C.', w: [7.4, 11.4] },
  { a: [[13.35, FT + 4.4, 12.0], [-13.35, FT + 4.4, -12.0]], text: '2x6 STUDS @ 16" O.C.', w: [12.2, 16.0] },
  { a: [[8, FT + RO_TOP + 0.4, 12.0], [-8, FT + RO_TOP + 0.4, -12.0]], text: "2-2x10 HEADER", w: [15.4, 19.2], dx: -1 },
  { a: [[3, TW + yTopC(7), 7], [-3, TW + yTopC(7), -7]], text: 'FINK TRUSS · 6/12 · 24" O.C.', w: [20.8, 25.4] },
  { a: [[8, FT + 3.4, 12.25], [-8, FT + 3.4, -12.25]], text: "3050 SH WINDOW", w: [26.2, 28.8] },
  { a: [[-3, FT + 3.2, 12.25], [-16.25, FT + 3.4, 0]], text: ["3068 ENTRY DOOR", "3050 SH WINDOW"], w: [26.6, 28.8], dx: -1 },
];

function Callout({ pt, text, t, w, dx = 1 }) {
  const k = smoothstep(w[0], w[0] + 0.6, t) * (1 - smoothstep(w[1] - 0.5, w[1], t));
  if (k <= 0.001 || !pt.ok) return null;
  const lead = 120, run = 70;
  const x2 = pt.x + dx * lead, y2 = Math.min(pt.y - lead * 0.9, SAFE_Y - 90);
  const x3 = x2 + dx * run;
  const draw = smoothstep(w[0], w[0] + 0.7, t);
  return (
    <div style={abs({ left: 0, top: 0, width: HW, height: H, opacity: k })}>
      <svg width={HW} height={H} style={abs({ left: 0, top: 0, overflow: "visible" })}>
        <polyline points={`${pt.x},${pt.y} ${lerp(pt.x, x2, Math.min(1, draw * 2))},${lerp(pt.y, y2, Math.min(1, draw * 2))} ${lerp(x2, x3, clamp(draw * 2 - 1))},${y2}`}
          fill="none" stroke={C.limestone_white} strokeOpacity={0.85} strokeWidth={2.5} />
        <rect x={pt.x - 7} y={pt.y - 7} width={14} height={14} fill={C.digital_blue} />
        <circle cx={pt.x} cy={pt.y} r={18 + 26 * segment(t, w[0], w[0] + 1.2)} fill="none" stroke={C.digital_blue} strokeWidth={2.5} opacity={1 - segment(t, w[0], w[0] + 1.2)} />
      </svg>
      <div style={abs({ left: dx > 0 ? x3 + 14 : undefined, right: dx < 0 ? HW - x3 + 14 : undefined, top: y2 - 24, whiteSpace: "nowrap",
        font: `700 38px ${CAD}`, letterSpacing: "1.5px", color: C.limestone_white, opacity: smoothstep(w[0] + 0.4, w[0] + 0.9, t) })}>{text}</div>
    </div>
  );
}

function Rings({ data, t, proj }) {
  const out = [];
  for (const p of data.pieces) {
    if (!p.ring) continue;
    const L = landT(p), u = segment(t, L - 0.05, L + 1.5);
    if (u <= 0 || u >= 1) continue;
    const top = p.crane ? [p.home[0], p.home[1] + yTopC(0), 0] : p.normal ? [p.home[0], p.home[1] + (p.kind === "unit" ? 0 : WALL_H * 0.5), p.home[2]] : [p.home[0], FT, p.home[2]];
    const s = proj(top); if (!s.ok) continue;
    out.push(
      <g key={p.id} opacity={1 - u}>
        <circle cx={s.x} cy={s.y} r={24 + 150 * cubicInOut(u)} fill="none" stroke={C.digital_blue} strokeWidth={3} />
        <circle cx={s.x} cy={s.y} r={12 + 80 * cubicInOut(u)} fill="none" stroke={C.limestone_white} strokeOpacity={0.6} strokeWidth={2} />
        <rect x={s.x - 6} y={s.y - 6} width={12} height={12} fill={C.digital_blue} />
      </g>,
    );
  }
  return <svg width={HW} height={H} style={abs({ left: 0, top: 0, overflow: "visible" })}>{out}</svg>;
}

function DimLabels({ t, proj, half }) {
  const s = half ? -1 : 1;
  const mk = (a, b, text) => {
    const A = proj(a), B = proj(b); if (!A.ok || !B.ok) return null;
    let ang = (Math.atan2(B.y - A.y, B.x - A.x) * 180) / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
    const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
    if (my > SAFE_Y + 120) return null;
    return <div key={text} style={abs({ left: mx, top: my, transform: `translate(-50%, -115%) rotate(${ang}deg)`, transformOrigin: "50% 115%",
      font: `700 34px ${CAD}`, color: C.digital_blue, letterSpacing: "1px", whiteSpace: "nowrap", opacity: 0.85 })}>{text}</div>;
  };
  return <>{mk([-16, 0, s * 15], [16, 0, s * 15], `32'-0"`)}{mk([s * 19, 0, -12], [s * 19, 0, 12], `24'-0"`)}</>;
}

function HalfOverlay({ half, t, font, data }) {
  const proj = projector(t, half);
  // header
  const head = "DELIVERY & INSTALLED SERVICES";
  const hx = 130, hy = 108, hh = 100, hw = 860;
  // timeline chips
  const cx = 196, cy0 = 300, cstep = 100, ch = 74;
  const visible = CHIPS.map((c) => smoothstep(c.t, c.t + 0.6, t) * (1 - smoothstep(CHIP_OUT + 0.4, CHIP_OUT + 1.0, t)));
  const lastIdx = CHIPS.reduce((m, c, i) => (t >= c.t ? i : m), -1);
  const ruleDown = CHIPS.reduce((y, c, i) => (t >= c.t ? lerp(y, cy0 + i * cstep + ch / 2, cubicInOut(segment(t, c.t, c.t + 0.8))) : y), hy + hh);
  const ruleUp = cubicInOut(segment(t, CHIP_OUT + 0.3, CHIP_OUT + 1.2));
  const ruleEnd = lerp(ruleDown, hy + hh, ruleUp);
  // headline (Brother 1816 outlines)
  const L1 = brother(font, "medium", "WE BRING MORE OF THE", 44, 2);
  const L2 = brother(font, "bold", "JOB TOGETHER.", 74, 1);
  const bx = 130, by = 1120, bw = Math.max(L1.width, L2.width) + 180, bh = 232;
  const land = BFS_EASE.drop(segment(t, HEAD_IN + 0.2, HEAD_IN + 1.3));
  const l2 = BFS_EASE.drop(segment(t, HEAD_IN + 0.35, HEAD_IN + 1.35)), l1 = BFS_EASE.drop(segment(t, HEAD_IN + 0.8, HEAD_IN + 1.8));
  // slot
  const sx = 1420, sy = 108, sw = 760, sh = 428;
  const slotK = smoothstep(SLOT_IN, SLOT_IN + 0.8, t) * (1 - smoothstep(SLOT_OUT, SLOT_OUT + 0.7, t));
  const slotDraw = cubicInOut(segment(t, SLOT_IN, SLOT_IN + 1.1)) * (1 - cubicInOut(segment(t, SLOT_OUT - 0.3, SLOT_OUT + 0.5)));
  const SP = 2 * (sw + sh);
  return (
    <div style={abs({ left: half * HW, top: 0, width: HW, height: H, overflow: "hidden" })}>
      <DimLabels t={t} proj={proj} half={half} />
      <Rings data={data} t={t} proj={proj} />
      {CALLOUTS.map((c, i) => {
        const text = Array.isArray(c.text) ? c.text[half] : c.text;
        return <Callout key={i} pt={proj(c.a[half])} text={text} t={t} w={c.w} dx={(c.dx || 1) * (half ? -1 : 1) * (i === 5 && half ? -1 : 1)} />;
      })}
      {/* header box: always on (seamless loop) */}
      <Hulu x={hx} y={hy} w={hw} h={hh} t={t} period={20} phase={half * 10}>
        <div style={abs({ left: 34, top: 40, width: 20, height: 20, background: C.builder_red })} />
        <div style={abs({ left: 76, top: 22, font: `700 50px ${CAD}`, letterSpacing: "2px", color: C.limestone_white, whiteSpace: "nowrap" })}>{head}</div>
      </Hulu>
      {/* timeline rule with square nodes */}
      <svg width={HW} height={H} style={abs({ left: 0, top: 0 })}>
        {ruleEnd > hy + hh + 1 && <line x1={150} y1={hy + hh} x2={150} y2={ruleEnd} stroke={C.digital_blue} strokeWidth={3} strokeOpacity={0.8} />}
        {CHIPS.map((c, i) => visible[i] > 0.01 && (
          <rect key={i} x={150 - 8} y={cy0 + i * cstep + ch / 2 - 8} width={16} height={16} fill={i === lastIdx && t < CHIP_OUT ? C.digital_blue : "#7FD8FF"} opacity={visible[i]} />
        ))}
      </svg>
      {CHIPS.map((c, i) => {
        const active = i === lastIdx && t < CHIP_OUT;
        const dim = active ? 1 : 0.62;
        const slide = (1 - cubicInOut(segment(t, c.t, c.t + 0.8))) * -30;
        const pulse = segment(t, c.t + 0.4, c.t + 1.8);
        return (
          <div key={i} style={abs({ left: slide, top: 0, opacity: dim })}>
            <Hulu x={cx} y={cy0 + i * cstep} w={c.label.length * 24 + 230} h={ch} t={t} tin={c.t} tout={CHIP_OUT + (4 - i) * 0.08} period={10} phase={i * 2} node={10}>
              <div style={abs({ left: 26, top: 27, width: 18, height: 18, background: C.builder_red })} />
              <svg width={80} height={80} style={abs({ left: -5, top: -4, overflow: "visible" })}>
                <circle cx={35} cy={40} r={14 + 34 * pulse} fill="none" stroke={C.digital_blue} strokeWidth={2.5} opacity={(1 - pulse) * (pulse > 0 ? 1 : 0)} />
              </svg>
              <div style={abs({ left: 64, top: 13, font: `700 42px ${CAD}`, letterSpacing: "1.5px", whiteSpace: "nowrap" })}>
                <span style={{ color: C.digital_blue }}>{c.time}</span>
                <span style={{ color: "#7FA6E8" }}>{"  ·  "}</span>
                <span style={{ color: C.limestone_white }}>{c.label}</span>
              </div>
            </Hulu>
          </div>
        );
      })}
      {/* end card: headline box (Digital Blue, One Dot) */}
      <div style={abs({ left: 0, top: (1 - land) * 60, opacity: 1 })}>
        <Hulu x={bx} y={by} w={bw} h={bh} t={t} tin={HEAD_IN} tout={HEAD_OUT} period={20} phase={half * 10} fill={C.digital_blue} stroke={"#E9F8FF"} node={14}>
          <div style={abs({ left: 48, top: 48, width: 26, height: 26, background: C.builder_red })} />
          <svg width={bw} height={bh} style={abs({ left: 0, top: 0, overflow: "visible" })}>
            <g fill={C.limestone_white} opacity={l1} transform={`translate(110 ${80 + (1 - l1) * -24})`}>{L1.el}</g>
            <g fill={"#FFFFFF"} opacity={l2} transform={`translate(108 ${178 + (1 - l2) * 30})`}>{L2.el}</g>
          </svg>
        </Hulu>
      </div>
      {/* VID_01 styled slot (no photo yet; same treatment as the S70/S72 slots) */}
      {slotK > 0.001 && (
        <div style={abs({ left: sx, top: sy, width: sw, height: sh })}>
          <div style={abs({ inset: 0, background: "rgba(12,39,71,0.9)", opacity: slotK })} />
          <svg width={sw + 30} height={sh + 30} viewBox={`-15 -15 ${sw + 30} ${sh + 30}`} style={abs({ left: -15, top: -15, overflow: "visible" })}>
            <rect x={0} y={0} width={sw} height={sh} fill="none" stroke={C.digital_blue} strokeWidth={3} strokeDasharray={`${SP * slotDraw} ${SP}`} />
            <line x1={0} y1={0} x2={sw} y2={sh} stroke={C.digital_blue} strokeOpacity={0.18 * slotK} strokeWidth={2} />
            <line x1={sw} y1={0} x2={0} y2={sh} stroke={C.digital_blue} strokeOpacity={0.18 * slotK} strokeWidth={2} />
            {[[0, 0], [sw, 0], [sw, sh], [0, sh]].map(([x, y], k) => <rect key={k} x={x - 7} y={y - 7} width={14} height={14} fill={C.digital_blue} opacity={smoothstep(k * 0.2, k * 0.2 + 0.15, slotDraw)} />)}
          </svg>
          <div style={abs({ left: 26, top: 22, opacity: slotK, display: "flex", alignItems: "center", gap: 14, padding: "10px 18px", border: `2px solid ${C.digital_blue}`, background: "rgba(12,39,71,0.95)" })}>
            <div style={{ width: 14, height: 14, background: C.builder_red }} />
            <div style={{ font: `700 30px ${CAD}`, letterSpacing: "1.2px", color: C.limestone_white, whiteSpace: "nowrap" }}>VID_01 · INSTALLED HOME · 13:00</div>
          </div>
          <div style={abs({ left: 0, right: 0, top: sh / 2 - 22, textAlign: "center", font: `700 34px ${CAD}`, letterSpacing: "3px", color: C.digital_blue, opacity: 0.85 * slotK })}>VIDEO PLACEHOLDER</div>
        </div>
      )}
    </div>
  );
}

// ================================================================ the shot
export default function HouseBuild3D({ meta: m, assets }) {
  const loaded = useAssets(assets);
  const fonts = useFonts();
  const t = useT();
  const data = useSceneData();
  const design = { W: m.design.width, H: m.design.height };
  if (!loaded || !fonts) return <AbsoluteFill style={{ background: C.builder_blue }} />;
  return (
    <AbsoluteFill style={{ background: C.builder_blue }}>
      <DesignSpace design={design}><Atmosphere t={t} /></DesignSpace>
      <HalfCanvas half={0} data={data} />
      <HalfCanvas half={1} data={data} />
      <DesignSpace design={design}>
        <HalfOverlay half={0} t={t} font={loaded.font} data={data} />
        <HalfOverlay half={1} t={t} font={loaded.font} data={data} />
      </DesignSpace>
    </AbsoluteFill>
  );
}
