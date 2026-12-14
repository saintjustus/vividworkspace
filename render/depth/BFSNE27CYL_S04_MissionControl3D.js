// Depth choreography for BFSNE27CYL S04 MissionControl3D (Figma frame [A] S04_R6_MissionControl, 305:43, unchanged).
// Owner: B. Read by render/depth.jsx. Every function here is a pure function of t (seconds) and loops on the
// 30 s timeline, so the cylinder loop stays seamless (frame 900 = frame 0).
//
// z is in design px, + toward the viewer. The map rig is the reference plane (z = 0): it keeps its Figma framing
// exactly, and every other layer is compensated so that, with the camera centred, it also sits exactly where Figma
// draws it. Depth shows as parallax when the camera drifts, and as a "dolly zoom" during the zooms: layers in front
// of the map grow faster than it, layers behind it slower.

const TAU = Math.PI * 2;
export const P = 1600;            // perspective distance (design px) for a 1152 x 864 viewport
const LOOP = 30;

// Base depth per layer (name without the L_/R_ prefix); `float` = gentle Z bob in flat moments (design px).
export const LAYERS = {
  Far_DotGrid: { z: -420, float: 0 },
  Mid_MapRig: { z: 0, float: 0 },
  National_COAST: { z: 150, float: 16 },
  National_TOCOAST: { z: 190, float: 16 },
  National_OneDot: { z: 120, float: 10 },
  State_FLORIDA: { z: 150, float: 16 },
  State_Stat_STANDIN_unvalidated: { z: 110, float: 12 },
  Market_ORLANDO: { z: 150, float: 16 },
  Market_Sub_STANDIN: { z: 110, float: 12 },
  Takeover: { z: 0, float: 0, spread: false },  // full-screen photo: stays on the reference plane (no edge reveal)
  Headline_OneDot: { z: 150, float: 10 },
  Headline_L1_Clip: { z: 120, float: 8 },
  Headline_L2_Clip: { z: 128, float: 8 },
  Headline_L3_Clip: { z: 136, float: 8 },
  Headline_L4_Clip: { z: 144, float: 8 },
  Near_Fly_1: { z: 380, float: 30 },
  Near_Fly_2: { z: 300, float: 30 },
  Near_Fly_3: { z: 460, float: 30 },
  Near_Fly_4: { z: 340, float: 30 },
  Near_Fly_5: { z: 420, float: 30 },
};

// The Figma transitions (keyframe times from the scene dump). dolly: camera push (+) / pull (-) in design px,
// spread: extra depth separation (x base z) at the peak, travel: particle-field travel (design px, + toward viewer).
export const TRANSITIONS = [
  { a: 6.0, b: 7.4, dolly: 50, spread: 0.25, travel: 0 },       // COAST / TO COAST slide out
  { a: 7.0, b: 9.5, dolly: 210, spread: 0.8, travel: 1500 },    // zoom national -> Florida (x3.2)
  { a: 12.3, b: 14.3, dolly: 190, spread: 0.8, travel: 1300 },  // zoom Florida -> Orlando (x2.5)
  { a: 15.5, b: 17.3, dolly: 120, spread: 0.5, travel: 500 },   // photo takeover grows from the Orlando dot
  { a: 24.0, b: 25.6, dolly: -110, spread: 0.45, travel: -400 },// takeover shrinks back into the map
  { a: 25.6, b: 28.2, dolly: -230, spread: 0.8, travel: -2400 },// zoom out Orlando -> national (x1/8)
  { a: 27.6, b: 29.3, dolly: 40, spread: 0.25, travel: 0 },     // COAST / TO COAST slide back in
];

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const cubicInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
export const smoothstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };

// A transition's envelope: rises over the first 45 % of the move, eases back over the rest plus a 0.9 s tail.
function bump(t, { a, b }) {
  const peak = a + (b - a) * 0.45, end = b + 0.9;
  if (t <= a || t >= end) return 0;
  if (t < peak) return Math.sin((Math.PI / 2) * cubicInOut((t - a) / (peak - a)));
  return 0.5 + 0.5 * Math.cos(Math.PI * cubicInOut((t - peak) / (end - peak)));
}

/** Camera and depth state at time t (seconds). */
export function camera(t) {
  let dolly = 0, spread = 0, energy = 0;
  for (const tr of TRANSITIONS) { const e = bump(t, tr); dolly += tr.dolly * e; spread += tr.spread * e; energy = Math.max(energy, e * Math.min(1, Math.abs(tr.dolly) / 150)); }
  // Slow drift of the viewpoint (design px), periods that divide the 30 s loop; a little wider in the moves.
  const w = (p) => (TAU * t) / p;
  const amp = 1 + 0.5 * energy;
  const dx = amp * (58 * Math.sin(w(15) + 0.4) + 16 * Math.sin(w(7.5) + 1.3));
  const dy = amp * (30 * Math.sin(w(10) + 2.1) + 9 * Math.sin(w(6) + 0.2));
  return { dolly, spread: 1 + spread, dx, dy };
}

/** Z bob for a layer in flat moments (none during the moves, so the zooms stay clean). */
export function floatZ(name, t, cam) {
  const L = LAYERS[name]; if (!L || !L.float) return 0;
  let h = 0; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 997;
  const ph = (h / 997) * TAU;
  const calm = 1 - clamp(cam.spread - 1);
  return L.float * calm * Math.sin((TAU * t) / 10 + ph) * (0.75 + 0.25 * Math.sin((TAU * t) / 7.5 + 2 * ph));
}

/** Total particle travel toward the viewer at time t; loops: travel(30) - travel(0) = PARTICLES.depth. */
export function travel(t) {
  let extra = 0, total = 0;
  for (const tr of TRANSITIONS) { total += tr.travel; extra += tr.travel * cubicInOut(clamp((t - tr.a) / (tr.b - tr.a))); }
  const v0 = (PARTICLES.depth - total) / LOOP;
  return v0 * t + extra;
}

// Background light particles: the end of BFSMOGRAPH S01 MosaicSlogan (small square nodes drifting in depth,
// fading into the navy with distance), here streaming toward the viewer during the zooms.
export const PARTICLES = {
  count: 560,
  seed: 2704,
  near: -180, depth: 3200,        // z from near - depth (far) to near
  size: [4.5, 11],               // design px at z = 0
  colors: [["#14C0FF", 0.68], ["#EFEFEF", 0.22], ["#A8D542", 0.10]],   // digital blue, limestone, safety green
  alpha: [0.4, 0.95],
  fog: "#0C2747",                 // dark navy
  fogMax: 0.55,                   // how far the farthest particles sink into the navy
};

export const BACKGROUND = "#0C2747";
export const LOOP_SECONDS = LOOP;
