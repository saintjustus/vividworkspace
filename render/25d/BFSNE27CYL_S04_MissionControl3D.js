// 2.5D choreography for BFSNE27CYL S04 MissionControl3D (Figma frame [A] S04_R6_MissionControl, 305:43, unchanged).
// Owner: B. Read by render/25d.jsx. Every function here is a pure function of t (seconds) and loops on the
// 30 s timeline, so the cylinder loop stays seamless (frame 900 = frame 0).
//
// z is in design px, + toward the viewer. The map rig is the reference plane (z = 0): it keeps its Figma framing
// exactly, and every other layer is compensated so that, with the camera centred, it also sits exactly where Figma
// draws it. Depth shows as parallax when the camera drifts, and as a "dolly zoom" during the zooms: layers in front
// of the map grow faster than it, layers behind it slower.
//
// v002 (Ian, 13 Dec): the particles are no longer a backdrop. They live in the same 3D space as the layers, in
// depth bands drawn between the Figma layers (most behind the dot grid and the map, a few in front), and they are
// seen through a camera derived from the Figma map rig's own zoom (CAMERA_LAYER): a particle on the map plane moves
// exactly with the map, deeper ones move slower and nearer ones faster, and the nearest fly past the viewer.
//
// v004 (Ian, 13 Dec): real 3D motion on the Figma layers themselves. Every layer is a plane in one CSS 3D scene:
// the camera orbits slowly (rotateX/rotateY, stronger and swinging through the zooms), and each layer has its own
// moves in MOTION: Z travel and tilts as it enters and leaves (timed from its own Figma opacity keys), small idle
// sways, and 3D spins on the flying squares. The particles live in the same 3D space and orbit with the layers.
//
// v005 (Ian, 14 Dec): more dramatic but slower. About 1.6x the layer separation, roughly double the Z travel,
// dolly and camera swing in every move, with longer envelopes (a 1.5 s tail). The FLORIDA / ORLANDO labels get their
// own 1.5-2 s move windows instead of Figma's 0.6-0.8 s fades. The WE BRING MORE OF THE JOB TOGETHER headline flies
// in from much deeper, and the photo spins away as it shrinks. The return to COAST TO COAST is one big 3D spin: the
// camera swings about 30 degrees and the words turn in from about 150 degrees over 2.4 s.
//
// v006 (Ian, 14 Dec): v005 went too far. The 3D is dialled back to about v004's strength (depths, Z travel, dolly,
// swing), but keeps v005's longer, slower windows and tails, so every move is smaller and more fluid. The return to
// COAST TO COAST is a gentle swing (no mirrored text). The Orlando marker is lifted off the map (BEACONS): a pin
// hovering above the map plane, with a soft shadow on the map and rings that close in on it.
//
// v007 (Ian, 14 Dec): the beacon loses its shadow on the map (pin, glow and rings stay). The WE BRING MORE OF THE
// JOB TOGETHER slide (photo takeover + headline, 15.3-25.7 s) goes back to the first Remotion pass (v001,
// 69f9b76): the photo and headline lines keep only their v001 depths, the slow drift and the gentle Z float; no
// per-layer flips, tilts or spins, no camera orbit on the headline, and the takeover's two camera moves are v001's
// plain dolly (120 / -110, no swing). The rest of the shot is unchanged from v006.

const TAU = Math.PI * 2;
export const P = 1600;            // perspective distance (design px) for a 1152 x 864 viewport
const LOOP = 30;

// The Figma layer whose zoom/pan defines the camera (its scale S and offset): camera distance to the map = P / S.
// With P = 1600, Figma's own dot grid zoom (1 -> 1.25 -> 1.6 while the map goes 1 -> 3.2 -> 8) is what a plane
// 800 px behind the map does, so the camera and the design agree.
export const CAMERA_LAYER = "Mid_MapRig";

// Base depth per layer (name without the L_/R_ prefix); `float` = gentle Z bob in flat moments (design px).
export const LAYERS = {
  Far_DotGrid: { z: -460, float: 0 },
  Mid_MapRig: { z: 0, float: 0 },
  National_COAST: { z: 160, float: 14 },
  National_TOCOAST: { z: 200, float: 14 },
  National_OneDot: { z: 130, float: 10 },
  State_FLORIDA: { z: 160, float: 14 },
  State_Stat_STANDIN_unvalidated: { z: 115, float: 12 },
  Market_ORLANDO: { z: 160, float: 14 },
  Market_Sub_STANDIN: { z: 115, float: 12 },
  Takeover: { z: 0, float: 0, spread: false, orbit: false },  // full-screen photo: no depth or orbit (no edge reveal)
  Headline_OneDot: { z: 150, float: 10, orbit: false },  // v001
  Headline_L1_Clip: { z: 120, float: 8, orbit: false },  // v001
  Headline_L2_Clip: { z: 128, float: 8, orbit: false },  // v001
  Headline_L3_Clip: { z: 136, float: 8, orbit: false },  // v001
  Headline_L4_Clip: { z: 144, float: 8, orbit: false },  // v001
  Near_Fly_1: { z: 380, float: 30 },
  Near_Fly_2: { z: 300, float: 30 },
  Near_Fly_3: { z: 460, float: 30 },
  Near_Fly_4: { z: 340, float: 30 },
  Near_Fly_5: { z: 420, float: 30 },
};

// The Figma transitions (keyframe times from the scene dump). dolly: extra camera push (+) / pull (-) in design px
// at map scale 1, spread: extra depth separation of the layers (x base z) at the peak.
// rx / ry: extra camera orbit (degrees) at the peak, so each move swings the whole scene in 3D.
export const TRANSITIONS = [
  { a: 5.6, b: 7.4, dolly: 55, spread: 0.3, ry: -3.5 },               // COAST / TO COAST slide out
  { a: 7.0, b: 9.5, dolly: 220, spread: 0.85, rx: 6, ry: 7.5 },        // zoom national -> Florida (x3.2)
  { a: 12.3, b: 14.3, dolly: 200, spread: 0.85, rx: -5, ry: -7.5 },    // zoom Florida -> Orlando (x2.5)
  { a: 15.5, b: 17.3, dolly: 120, spread: 0.5 },                       // photo takeover grows from the Orlando dot (v001)
  { a: 24.0, b: 25.6, dolly: -110, spread: 0.45 },                      // takeover shrinks back into the map (v001)
  { a: 25.6, b: 28.4, dolly: -240, spread: 0.85, rx: -6, ry: 10 },     // zoom out Orlando -> national
  { a: 27.4, b: 29.4, dolly: 45, spread: 0.25, ry: 3 },                // COAST / TO COAST swing back in
];

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const cubicInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
export const smoothstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };

// A transition's envelope: rises over the first half of the move, eases back over the rest plus a 1.5 s tail
// (cut at the loop end, so frame 900 still equals frame 0).
function bump(t, { a, b }) {
  const peak = a + (b - a) * 0.5, end = Math.min(b + 1.5, LOOP);
  if (t <= a || t >= end) return 0;
  if (t < peak) return Math.sin((Math.PI / 2) * cubicInOut((t - a) / (peak - a)));
  return 0.5 + 0.5 * Math.cos(Math.PI * cubicInOut((t - peak) / (end - peak)));
}

/** Camera and depth state at time t (seconds). */
export function camera(t) {
  let dolly = 0, spread = 0, energy = 0, tiltX = 0, tiltY = 0;
  for (const tr of TRANSITIONS) {
    const e = bump(t, tr); dolly += tr.dolly * e; spread += tr.spread * e; energy = Math.max(energy, e * Math.min(1, Math.abs(tr.dolly) / 150));
    tiltX += (tr.rx || 0) * e; tiltY += (tr.ry || 0) * e;
  }
  // Slow drift of the viewpoint (design px), periods that divide the 30 s loop; a little wider in the moves.
  const w = (p) => (TAU * t) / p;
  const amp = 1 + 0.5 * energy;
  const dx = amp * (58 * Math.sin(w(15) + 0.4) + 16 * Math.sin(w(7.5) + 1.3));
  const dy = amp * (30 * Math.sin(w(10) + 2.1) + 9 * Math.sin(w(6) + 0.2));
  // Camera orbit (degrees) about the map plane: a slow figure-of-eight, plus the swing of each move.
  const rx = amp * (2.2 * Math.sin(w(10) + 0.7) + 0.8 * Math.sin(w(6) + 2.0)) + tiltX;
  const ry = amp * (3.4 * Math.sin(w(15) + 1.1) + 1.0 * Math.sin(w(7.5) + 0.3)) + tiltY;
  return { dolly, spread: 1 + spread, dx, dy, rx, ry };
}

// Per-layer 3D moves (layer names without L_/R_). `in` / `out`: the pose a layer travels from as it enters / to as
// it leaves (z in design px, + toward the viewer; rx/ry/rz in degrees, about the layer's own centre). The windows
// come from the layer's own Figma OPACITY keys unless `windows` gives them ([start, end, "in"|"out"], seconds).
// `idle`: { key: [amplitude, period s, phase] } sways (periods divide the 30 s loop).
const sway = (a, p, ph) => [a, p, ph];
// Headline lines: the same windows as Figma's own slide-in / slide-out of each line in its clip (17.0 s + 0.22 s per
// line in, 23.2 s + 0.06 s per line out), so the 3D move starts exactly as the line appears (no jump).
const hl = (i) => ({
  windows: [[17.0 + 0.22 * i, 19.4 + 0.22 * i, "in"], [22.6 + 0.08 * i, 24.0 + 0.06 * i, "out"]],
  in: { z: -360, rx: 36, ry: -6 }, out: { z: 240, rx: -18, ry: 6 },
  idle: { ry: sway(2.5, 10, 0.6 * i), rx: sway(1.5, 7.5, 1 + i) },
});
// spin: whole turns per 30 s loop about X / Y (the flying squares tumble in 3D), ph = start angle (degrees).
const spin = (nx, ny, ph) => ({ spin: { rx: 360 * nx, ry: 360 * ny, ph: (ph * 180) / Math.PI } });
export const MOTION = {
  Far_DotGrid: { idle: { rz: sway(1.2, 30, 0.5), rx: sway(2, 15, 1.3) } },
  // The final return: the words swing in from depth over about 2.3 s and settle exactly at the loop end.
  National_COAST: { windows: [[5.6, 7.2, "out"], [27.4, 29.8, "in"]], in: { z: -440, ry: -34, rx: 6 }, out: { z: 260, ry: 20 }, idle: { ry: sway(3, 10, 0.2), rx: sway(1.5, 15, 1) } },
  National_TOCOAST: { windows: [[5.7, 7.3, "out"], [27.6, 29.9, "in"]], in: { z: -440, ry: 34, rx: -6 }, out: { z: 260, ry: -20 }, idle: { ry: sway(3, 10, 2.4), rx: sway(1.5, 15, 3) } },
  National_OneDot: { windows: [[5.6, 6.8, "out"], [28.0, 29.9, "in"]], in: { z: -220, ry: 120, rz: 45 }, out: { z: 200, rz: -45 } },
  State_FLORIDA: { windows: [[9.0, 11.0, "in"], [11.3, 12.6, "out"]], in: { z: -360, rx: 28 }, out: { z: 240, rx: -14 }, idle: { ry: sway(3, 10, 1.1) } },
  State_Stat_STANDIN_unvalidated: { windows: [[9.3, 11.3, "in"], [11.4, 12.5, "out"]], in: { z: -280, rx: 34 }, out: { z: 200, rx: -14 }, idle: { ry: sway(2.5, 10, 1.6) } },
  Market_ORLANDO: { windows: [[13.4, 15.0, "in"], [15.0, 16.0, "out"]], in: { z: -360, ry: -26 }, out: { z: 240, ry: 14 }, idle: { rx: sway(2.5, 10, 0.4) } },
  Market_Sub_STANDIN: { windows: [[13.6, 15.1, "in"], [15.1, 15.9, "out"]], in: { z: -280, ry: -28 }, out: { z: 200, ry: 14 }, idle: { rx: sway(2, 10, 0.9) } },
  Near_Fly_1: spin(2, 1, 0.3), Near_Fly_2: spin(1, 2, 1.9), Near_Fly_3: spin(3, 1, 4.1), Near_Fly_4: spin(1, 3, 2.6), Near_Fly_5: spin(2, 2, 5.0),
};

/** Z bob for a layer in flat moments (none during the moves, so the zooms stay clean). */
export function floatZ(name, t, cam) {
  const L = LAYERS[name]; if (!L || !L.float) return 0;
  let h = 0; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 997;
  const ph = (h / 997) * TAU;
  const calm = 1 - clamp(cam.spread - 1);
  return L.float * calm * Math.sin((TAU * t) / 10 + ph) * (0.75 + 0.25 * Math.sin((TAU * t) / 7.5 + 2 * ph));
}

// Light particles (the end of BFSMOGRAPH S01 MosaicSlogan: small square nodes fading into the navy with distance),
// in world space. Each band is drawn just before the named Figma layer (null = above every layer), so particles
// in it are covered by that layer and everything after it. z ranges are world depth (map plane = 0).
export const PARTICLES = {
  seed: 2704,
  size: [4, 10],                // design px at the map plane, camera at rest
  colors: [["#14C0FF", 0.68], ["#EFEFEF", 0.22], ["#A8D542", 0.10]],   // digital blue, limestone, safety green
  alpha: [0.4, 0.95],
  fog: "#0C2747", fogMax: 0.7,    // far particles sink into the dark navy (by distance to the camera)
  fogNear: 1300, fogFar: 4600,    // camera distance where the fog starts / is full
  nearFade: [140, 420],           // camera distance: gone at 140, full at 420 (the nearest fly past, then vanish)
  blurFrom: 1.7,                  // particles magnified more than this (very near the camera) go soft, like the Near_Fly squares
  wobble: 14,                     // design px of slow drift in x/y
  // v003 (Ian, 13 Dec): fewer particles, and none on the main objects. No band sits between the map and the type
  // any more; particles on the map's land are dropped (the map already has its own dots); the few in front of
  // everything also stay off visible text and fade out while the takeover photo is up.
  keepOff: {
    boxes: ["National_COAST", "National_TOCOAST", "State_FLORIDA", "State_Stat_STANDIN_unvalidated", "Market_ORLANDO", "Market_Sub_STANDIN"],
    boxPad: 30,
    fadeWith: ["Takeover"],
  },
  bands: [
    // alpha: band opacity (the mid band shows through the 9 % map fill where it isn't dropped, so it stays quieter)
    { name: "far", z: [-3400, -820], count: 260, alpha: 1, before: "Far_DotGrid" },      // behind the dot grid (most)
    { name: "mid", z: [-780, -60], count: 70, alpha: 0.6, before: "Mid_MapRig" },        // between the dot grid and the map
    { name: "near", z: [190, 420], count: 8, alpha: 0.8, before: null, overlay: true },   // in front of everything (few)
  ],
};

// v006: the Orlando marker (Figma L/R_Marker_Orlando, 8.64 px safety green, inside the map rig) as a hovering pin.
// hover: design px above the map per unit of Figma zoom (capped at maxHover); bob: +/- fraction of the hover, over
// bobPeriod s; rings close in from `from` x the pin size, `count` at a time, one every period / count s, a little
// brighter while the map is on Florida and Orlando (`focus`, where Figma had its pulse).
export const BEACONS = [
  {
    name: "Orlando", layer: CAMERA_LAYER, hide: ["Marker_Orlando", "Orlando_Pulse"],
    at: [896.64, 594.72], size: 8.64, color: "#A8D542",
    shadow: false, hover: 7, maxHover: 56, bob: 0.18, bobPeriod: 3,
    rings: { count: 3, period: 3, from: 4.2, alpha: [0.28, 0.55], focus: [[9.4, 25.6]] },
  },
];

export const BACKGROUND = "#0C2747";
export const LOOP_SECONDS = LOOP;
