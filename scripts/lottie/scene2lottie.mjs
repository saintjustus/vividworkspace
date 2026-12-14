#!/usr/bin/env node
// scene2lottie v2: converts a vivid scene dump (figma/scene-dump.js) into Lottie JSON (bodymovin 5.7).
//
//   node scripts/lottie/scene2lottie.mjs <JOB_S##_Name_v###.scene.json> [-o out.json] [--fps 30] [--assets dir]
//
// Text becomes vector glyph outlines (no fonts needed at playback). Images are embedded as data URIs from
// <stem>.assets/<imageHash>.<ext> (download them with the Figma MCP `download_assets`). Anything the
// exporter can't reproduce is a hard error, never a silent drop. The V3 checker (scripts/lottie/v3check.mjs)
// then compares the result against Figma's own render frame by frame, so every mapping below is checked
// on every shot.
//
// Mapping notes
// - Figma painting order is depth-first, later children on top. Lottie lists the top layer first.
// - A simple leaf becomes one shape layer drawn in its own local box, anchor at the box centre, with the
//   static absoluteTransform (relative to the shot frame) as position/rotation/scale. A leaf that needs
//   several layers (image fills, outside/inside strokes on paths, text stagger) becomes a precomp.
// - Precomps share the shot's coordinate space; the precomp layer transform is identity at rest (anchor =
//   position = node centre), so the node's keyframes move the whole group. Containers become precomps
//   when they clip, are animated, have effects or a blend mode, or group opacity over several layers;
//   other containers are flattened and their opacity multiplied into the children.
// - Keyframe easing in Figma belongs to the segment that ENDS at that keyframe; in Lottie the curve lives
//   on the keyframe that STARTS the segment. Springs are Figma's closed form, sampled at every frame.
// - Figma TRANSLATION_* and ROTATION add to the base value, SCALE_* multiplies, the rest replace it.
//   Figma rotation is counter-clockwise, Lottie clockwise.
// - Animation styles (presets) are compiled into keyframe tracks; text stagger into one layer per group.
// - Effects: layer blur -> Gaussian Blur effect; drop shadow -> a copy of the layer underneath with
//   Fill (shadow colour) + Gaussian Blur effects, offset, spread by growing rect/ellipse geometry.
// - Masks: the mask layer becomes a track matte (alpha, or luma for LUMINANCE) over a precomp of the
//   siblings above it.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as fontkitNs from "fontkit";

const fontkit = fontkitNs.default || fontkitNs;
const require = createRequire(import.meta.url);
export const VERSION = "scene2lottie 2.0";

const EASING = {
  LINEAR: [0, 0, 1, 1],
  EASE_IN: [0.42, 0, 1, 1],
  EASE_OUT: [0, 0, 0.58, 1],
  EASE_IN_AND_OUT: [0.42, 0, 0.58, 1],
  EASE_IN_BACK: [0.3, -0.05, 0.7, -0.5],
  EASE_OUT_BACK: [0.45, 1.45, 0.8, 1],
  EASE_IN_AND_OUT_BACK: [0.7, -0.4, 0.4, 1.4],
};
// Figma springs, as Figma's own code export writes them: progress p in 0..1 over the keyframe segment,
// f(p) = 1 - exp(-a p) (cos(w p) + a/w sin(w p)). The curve doesn't depend on the segment length
// (checked at 0.5 s, 1 s and 2 s). Presets are fixed; CUSTOM_SPRING's decay rate `a` was read for
// bounce 0, 0.1 .. 1 and is interpolated, with damping ratio 1 - bounce (clamped 0.03 .. 0.9999).
const SPRINGS = { GENTLE: [7.6657, 6.7605], QUICK: [7.4426, 10.5254], BOUNCY: [7.1866, 22.3441], SLOW: [11.1803, 0.1581] };
const CUSTOM_SPRING_A = [11.1803, 8.0277, 7.7551, 7.591, 7.4674, 7.3635, 7.2699, 7.1812, 7.0935, 7.0035, 6.9373];
const BLEND = { MULTIPLY: 1, SCREEN: 2, OVERLAY: 3, DARKEN: 4, LIGHTEN: 5, COLOR_DODGE: 6, COLOR_BURN: 7, HARD_LIGHT: 8,
  SOFT_LIGHT: 9, DIFFERENCE: 10, EXCLUSION: 11, HUE: 12, SATURATION: 13, COLOR: 14, LUMINOSITY: 15 };
// Figma blur radius R is ~2 Gaussian sigmas; lottie-web's blur uses sigma = blurriness * 0.3.
const BLUR_SIGMA_PER_RADIUS = 0.5;
const KAPPA = 0.5522847498;
const CONTAINERS = new Set(["FRAME", "GROUP", "COMPONENT", "COMPONENT_SET", "INSTANCE", "SECTION"]);
const XFORM_TRACKS = new Set(["OPACITY", "TRANSLATION_X", "TRANSLATION_Y", "TRANSLATION_XY", "ROTATION", "SCALE", "SCALE_X", "SCALE_Y", "SCALE_XY"]);
const CORNER_TRACKS = ["RECTANGLE_TOP_LEFT_CORNER_RADIUS", "RECTANGLE_TOP_RIGHT_CORNER_RADIUS", "RECTANGLE_BOTTOM_RIGHT_CORNER_RADIUS", "RECTANGLE_BOTTOM_LEFT_CORNER_RADIUS"];
const CONTENT_TRACKS = new Set(["WIDTH", "HEIGHT", "CORNER_RADIUS", ...CORNER_TRACKS, "STROKE_WEIGHT", "PATH_TRIM_START", "PATH_TRIM_END", "PATH_TRIM_OFFSET"]);
const EFFECT_FIELDS = new Set(["RADIUS", "OFFSET_X", "OFFSET_Y", "SPREAD", "COLOR"]);

const r4 = (v) => Math.round(v * 10000) / 10000;
const st = (k) => ({ a: 0, k });

// ---------- fonts ----------
// Figma renders "Inter" with Inter 3.19 (upm 2816); measured on VALTEST S02 it matches to the pixel, so that
// version is bundled (inter-ui@3.19.3). Other families come from, in order: an installed @fontsource/<family>
// npm package (Google Fonts builds, which is what Figma serves), font files in ~/MotionPipeline/fonts (or
// --fonts dir), then the Windows font folders. V3 flags any family whose version differs from Figma's.
const WEIGHTS = { thin: 100, hairline: 100, extralight: 200, ultralight: 200, light: 300, regular: 400, normal: 400, book: 400,
  medium: 500, semibold: 600, demibold: 600, bold: 700, extrabold: 800, ultrabold: 800, black: 900, heavy: 900 };
const INTER_FILE = { 100: "Thin", 200: "ExtraLight", 300: "Light", 400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold", 900: "Black" };
function parseStyle(style) {
  let s = String(style).toLowerCase().replace(/[\s_-]/g, "");
  const italic = /italic|oblique/.test(s);
  s = s.replace(/italic|oblique/, "") || "regular";
  const weight = WEIGHTS[s];
  if (!weight) throw new Error(`font style '${style}' not recognised`);
  return { weight, italic };
}
const fontCache = new Map();
let fontIndex = null;
function openFont(file, weight) {
  const key = file + "@" + weight;
  if (!fontCache.has(key)) {
    let f = fontkit.openSync(file);
    if (f.fonts) f = f.fonts[0]; // collection
    if (f.variationAxes && f.variationAxes.wght) f = f.getVariation({ wght: weight });
    fontCache.set(key, f);
  }
  return fontCache.get(key);
}
function indexFontDirs(dirs) {
  if (fontIndex) return fontIndex;
  fontIndex = [];
  for (const dir of dirs) {
    let files = [];
    try { files = fs.readdirSync(dir, { recursive: true }).map(String); } catch { continue; }
    for (const rel of files) {
      if (!/\.(ttf|otf|woff2?|ttc)$/i.test(rel)) continue;
      const file = path.join(dir, rel);
      try {
        let f = fontkit.openSync(file);
        if (f.fonts) f = f.fonts[0];
        const rec = (f.name && f.name.records) || {};
        const pick = (r) => (r ? r.en || Object.values(r)[0] : undefined);
        fontIndex.push({ file, family: pick(rec.preferredFamily) || f.familyName, sub: pick(rec.preferredSubfamily) || f.subfamilyName,
          variable: !!(f.variationAxes && f.variationAxes.wght) });
      } catch { /* not a readable font */ }
    }
  }
  return fontIndex;
}
function fontFor(family, style, text, fontDirs) {
  const { weight, italic } = parseStyle(style);
  const covers = (f) => [...text].every((ch) => /\s/.test(ch) || f.hasGlyphForCodePoint(ch.codePointAt(0)));
  if (family === "Inter") {
    const base = INTER_FILE[weight];
    const name = italic ? (base === "Regular" ? "Italic" : base + "Italic") : base;
    return openFont(path.join(path.dirname(require.resolve("inter-ui/package.json")), "Inter (web)", `Inter-${name}.woff`), weight);
  }
  const kebab = family.toLowerCase().replace(/\s+/g, "-");
  let pkg = null;
  try { pkg = path.dirname(require.resolve(`@fontsource/${kebab}/package.json`)); } catch { /* not installed */ }
  if (pkg) {
    const suffix = `-${weight}-${italic ? "italic" : "normal"}.woff`;
    const files = fs.readdirSync(path.join(pkg, "files")).filter((f) => f.endsWith(suffix));
    files.sort((a, b) => (a.includes("-latin-") ? -1 : b.includes("-latin-") ? 1 : a.localeCompare(b)));
    for (const f of files) { const font = openFont(path.join(pkg, "files", f), weight); if (covers(font)) return font; }
    if (files.length) throw new Error(`no single @fontsource/${kebab} subset covers all the characters of this text`);
  }
  const want = family.toLowerCase();
  const subOk = (sub) => { try { const p = parseStyle(sub); return p.weight === weight && p.italic === italic; } catch { return false; } };
  const cands = indexFontDirs(fontDirs).filter((e) => String(e.family).toLowerCase() === want);
  const exact = cands.find((e) => subOk(e.sub)) || cands.find((e) => e.variable && /italic/i.test(e.sub || "") === italic);
  if (exact) { const font = openFont(exact.file, weight); if (covers(font)) return font; throw new Error(`font '${family} ${style}' is missing glyphs for this text`); }
  throw new Error(`font '${family} ${style}' not found: run \`npm install @fontsource/${kebab}\` (Google Fonts) or put the font files in ${fontDirs[0]}`);
}

// ---------- geometry helpers ----------
function contour() { return { c: true, v: [], i: [], o: [] }; }
function applyM(m, x, y) { return [m[0] * x + m[1] * y + m[2], m[3] * x + m[4] * y + m[5]]; }
function applyLin(m, x, y) { return [m[0] * x + m[1] * y, m[3] * x + m[4] * y]; }
function invertM(m) {
  const [a, b, c, d, e, f] = m, det = a * e - b * d;
  if (Math.abs(det) < 1e-12) throw new Error("degenerate transform");
  return [e / det, -b / det, (b * f - c * e) / det, -d / det, a / det, (c * d - a * f) / det];
}
function mulM(p, q) { // p after q
  return [p[0] * q[0] + p[1] * q[3], p[0] * q[1] + p[1] * q[4], p[0] * q[2] + p[1] * q[5] + p[2],
    p[3] * q[0] + p[4] * q[3], p[3] * q[1] + p[4] * q[4], p[3] * q[2] + p[4] * q[5] + p[5]];
}
function transformShape(shape, m) {
  return { c: shape.c, v: shape.v.map(([x, y]) => applyM(m, x, y).map(r4)),
    i: shape.i.map(([x, y]) => applyLin(m, x, y).map(r4)), o: shape.o.map(([x, y]) => applyLin(m, x, y).map(r4)) };
}
function roundRectShape(w, h, radii, inset = 0) {
  const W = w - 2 * inset, H = h - 2 * inset;
  // When two corners don't fit along a side (e.g. 14 + 64 on a 72 px tall rectangle), Figma shrinks that pair
  // in proportion; each corner takes the smaller factor of its two sides, so corners on sides that fit keep their
  // radius (checked against Figma's render of BFSTEST S01 Hero_Mask, 4 Dec 2026).
  const rs = radii.map((r) => Math.max(0, r - inset));
  const fit = (side, a, b) => (a + b > side ? Math.max(0, side) / (a + b) : 1);
  const top = fit(W, rs[0], rs[1]), right = fit(H, rs[1], rs[2]), bottom = fit(W, rs[2], rs[3]), left = fit(H, rs[3], rs[0]);
  const [tl, tr, br, bl] = [rs[0] * Math.min(top, left), rs[1] * Math.min(top, right), rs[2] * Math.min(bottom, right), rs[3] * Math.min(bottom, left)];
  const s = contour();
  const p = (x, y, ix, iy, ox, oy) => { s.v.push([r4(x + inset), r4(y + inset)]); s.i.push([r4(ix), r4(iy)]); s.o.push([r4(ox), r4(oy)]); };
  p(tl, 0, -tl * KAPPA, 0, 0, 0);
  p(W - tr, 0, 0, 0, tr * KAPPA, 0);
  p(W, tr, 0, -tr * KAPPA, 0, 0);
  p(W, H - br, 0, 0, 0, br * KAPPA);
  p(W - br, H, br * KAPPA, 0, 0, 0);
  p(bl, H, 0, 0, -bl * KAPPA, 0);
  p(0, H - bl, 0, bl * KAPPA, 0, 0);
  p(0, tl, 0, 0, 0, -tl * KAPPA);
  return s;
}
function ellipseShape(w, h, inset = 0) {
  const rx = Math.max(0, w / 2 - inset), ry = Math.max(0, h / 2 - inset), cx = w / 2, cy = h / 2;
  const kx = rx * KAPPA, ky = ry * KAPPA;
  return { c: true, v: [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]].map((p) => p.map(r4)),
    i: [[-kx, 0], [0, -ky], [kx, 0], [0, ky]].map((p) => p.map(r4)), o: [[kx, 0], [0, ky], [-kx, 0], [0, -ky]].map((p) => p.map(r4)) };
}

// Commands -> Lottie contours. cmds: [{op:'M'|'L'|'C'|'Q'|'Z', pts:[x,y,...]}] in absolute coords.
function commandsToShapes(cmds) {
  const shapes = [];
  let cur = null, sx = 0, sy = 0, px = 0, py = 0;
  const close = (closed) => {
    if (!cur || cur.v.length === 0) { cur = null; return; }
    const n = cur.v.length;
    if (closed && n > 1) {
      const [fx, fy] = cur.v[0], [lx, ly] = cur.v[n - 1];
      if (Math.abs(fx - lx) < 1e-6 && Math.abs(fy - ly) < 1e-6) { cur.i[0] = cur.i[n - 1]; cur.v.pop(); cur.i.pop(); cur.o.pop(); }
    }
    cur.c = !!closed;
    shapes.push(cur);
    cur = null;
  };
  for (const { op, pts } of cmds) {
    if (op === "M") { close(false); cur = contour(); cur.v.push([pts[0], pts[1]]); cur.i.push([0, 0]); cur.o.push([0, 0]); sx = px = pts[0]; sy = py = pts[1]; continue; }
    if (op === "Z") { if (cur) close(true); px = sx; py = sy; continue; }
    if (!cur) { cur = contour(); cur.v.push([px, py]); cur.i.push([0, 0]); cur.o.push([0, 0]); }
    const last = cur.v.length - 1;
    if (op === "L") { cur.v.push([pts[0], pts[1]]); cur.i.push([0, 0]); cur.o.push([0, 0]); px = pts[0]; py = pts[1]; }
    else if (op === "C" || op === "Q") {
      let c1x, c1y, c2x, c2y, x, y;
      if (op === "C") [c1x, c1y, c2x, c2y, x, y] = pts;
      else { const [qx, qy] = pts; x = pts[2]; y = pts[3]; c1x = px + (2 / 3) * (qx - px); c1y = py + (2 / 3) * (qy - py); c2x = x + (2 / 3) * (qx - x); c2y = y + (2 / 3) * (qy - y); }
      cur.o[last] = [c1x - px, c1y - py];
      cur.v.push([x, y]); cur.i.push([c2x - x, c2y - y]); cur.o.push([0, 0]);
      px = x; py = y;
    } else throw new Error("path op " + op);
  }
  close(false);
  return shapes.map((s) => ({ c: s.c, v: s.v.map((p) => p.map(r4)), i: s.i.map((p) => p.map(r4)), o: s.o.map((p) => p.map(r4)) }));
}

// SVG path data (Figma vectorPaths / fillGeometry / strokeGeometry) -> commands.
export function parseSvgPath(d) {
  const toks = String(d).match(/[MmLlHhVvCcSsQqTtZzAa]|-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || [];
  const cmds = [];
  let i = 0, op = null, x = 0, y = 0, sx = 0, sy = 0;
  const num = () => parseFloat(toks[i++]);
  while (i < toks.length) {
    if (/^[A-Za-z]$/.test(toks[i])) op = toks[i++];
    const rel = op === op.toLowerCase(), O = op.toUpperCase();
    const ax = (v) => (rel ? x + v : v), ay = (v) => (rel ? y + v : v);
    if (O === "Z") { cmds.push({ op: "Z", pts: [] }); x = sx; y = sy; continue; }
    if (O === "M") { x = ax(num()); y = ay(num()); sx = x; sy = y; cmds.push({ op: "M", pts: [x, y] }); op = rel ? "l" : "L"; continue; }
    if (O === "L") { x = ax(num()); y = ay(num()); cmds.push({ op: "L", pts: [x, y] }); continue; }
    if (O === "H") { x = rel ? x + num() : num(); cmds.push({ op: "L", pts: [x, y] }); continue; }
    if (O === "V") { y = rel ? y + num() : num(); cmds.push({ op: "L", pts: [x, y] }); continue; }
    if (O === "C") { const a = [ax(num()), ay(num()), ax(num()), ay(num()), ax(num()), ay(num())]; cmds.push({ op: "C", pts: a }); x = a[4]; y = a[5]; continue; }
    if (O === "Q") { const a = [ax(num()), ay(num()), ax(num()), ay(num())]; cmds.push({ op: "Q", pts: a }); x = a[2]; y = a[3]; continue; }
    throw new Error(`SVG path command '${op}' not supported`);
  }
  return cmds;
}
const pathShapes = (paths) => paths.flatMap((p) => commandsToShapes(parseSvgPath(p.d)));

// ---------- easing and keyframe evaluation ----------
function cubicBezier([x1, y1, x2, y2]) {
  const B = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (p) => {
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    let lo = 0, hi = 1, t = p;
    for (let k = 0; k < 60; k++) { const x = B(x1, x2, t); if (Math.abs(x - p) < 1e-9) break; if (x < p) lo = t; else hi = t; t = (lo + hi) / 2; }
    return B(y1, y2, t);
  };
}
export function springParams(e) {
  if (SPRINGS[e.type]) return SPRINGS[e.type];
  const b = Math.min(1, Math.max(0, Number(e.spring && e.spring.bounce) || 0));
  const k = Math.min(9, Math.floor(b * 10)), f = b * 10 - k;
  const a = CUSTOM_SPRING_A[k] + (CUSTOM_SPRING_A[k + 1] - CUSTOM_SPRING_A[k]) * f;
  const z = Math.min(0.9999, Math.max(0.03, 1 - b));
  return [a, (a / z) * Math.sqrt(1 - z * z)];
}
const isSpring = (e) => !!e && (e.type === "CUSTOM_SPRING" || !!SPRINGS[e.type]);
// -> { hold } | { bez: [x1,y1,x2,y2], fn } | { fn } (springs)
function easeOf(e, where) {
  if (!e) return { bez: EASING.LINEAR, fn: (p) => p };
  if (e.type === "HOLD") return { hold: true, fn: (p) => (p >= 1 ? 1 : 0) };
  if (isSpring(e)) { const [a, w] = springParams(e); return { fn: (p) => (p >= 1 ? 1 : 1 - Math.exp(-a * p) * (Math.cos(w * p) + (a / w) * Math.sin(w * p))) }; }
  const b = e.bezier || EASING[e.type];
  if (!b) throw new Error(`${where}: easing '${e.type}' isn't supported`);
  return { bez: b, fn: cubicBezier(b) };
}
function lerp(a, b, f) {
  if (typeof a === "number") return a + (b - a) * f;
  if (Array.isArray(a)) return a.map((v, i) => v + (b[i] - v) * f);
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}
function evalTrack(track, t, where) {
  if (t <= track[0][0]) return track[0][2];
  for (let j = 0; j < track.length - 1; j++) {
    const [t0, , v0] = track[j], [t1, , v1, e] = track[j + 1];
    if (t <= t1) return lerp(v0, v1, t1 > t0 ? easeOf(e, where).fn((t - t0) / (t1 - t0)) : 1);
  }
  return track[track.length - 1][2];
}

// ---------- converter ----------
export function convert(scene, opts = {}) {
  if (!scene || scene.format !== "vivid-scene" || ![1, 2].includes(scene.version)) throw new Error("not a vivid-scene v1/v2 file");
  const fps = opts.fps || 30;
  const W = scene.frame.w, H = scene.frame.h;
  const duration = opts.duration || scene.duration;
  if (!duration) throw new Error("scene has no timeline duration (set one in Figma or pass --duration)");
  const op = Math.round(duration * fps);
  const fontDirs = opts.fontDirs || [path.join(os.homedir(), "MotionPipeline", "fonts"), "C:/Windows/Fonts",
    path.join(process.env.LOCALAPPDATA || "", "Microsoft", "Windows", "Fonts")];
  const errors = [], notes = [];
  const byId = new Map(scene.nodes.map((n) => [n.id, n]));
  const kids = new Map();
  for (const n of scene.nodes) if (n.parent) { if (!kids.has(n.parent)) kids.set(n.parent, []); kids.get(n.parent).push(n); }
  const root = byId.get(scene.frame.id);
  const assets = [], imageAssets = new Map();
  let compCounter = 0;
  const err = (n, msg) => errors.push(`${n.name} (${n.id}): ${msg}`);

  // ----- properties -----
  // inputs: [{ track, base }]; fn(...values) -> array (the Lottie value). One bezier-eased input with an affine
  // fn maps keyframe for keyframe; anything else (springs, several inputs) is sampled at every frame.
  function prop(inputs, fn, { affine = true, where = "" } = {}) {
    const statik = (vals) => { const v = fn(...vals); return v.length === 1 ? v[0] : v; };
    const act = inputs.filter((i) => i.track);
    if (!act.length) return st(statik(inputs.map((i) => i.base)));
    const tr = act[0].track;
    if (act.length === 1 && affine && !tr.some((k, j) => j > 0 && isSpring(k[3]))) {
      const k = tr.map(([t, , val], j) => {
        const s = fn(...inputs.map((i) => (i.track ? val : i.base)));
        const kf = { t: r4(t * fps), s };
        if (j < tr.length - 1) {
          const e = easeOf(tr[j + 1][3], where);
          if (e.hold) kf.h = 1;
          else { const n = s.length; kf.o = { x: Array(n).fill(e.bez[0]), y: Array(n).fill(e.bez[1]) }; kf.i = { x: Array(n).fill(e.bez[2]), y: Array(n).fill(e.bez[3]) }; }
        }
        return kf;
      });
      // A one-keyframe track is a constant: an animated property with a single keyframe draws nothing in lottie-web.
      if (k.length === 1) return st(k[0].s.length === 1 ? k[0].s[0] : k[0].s);
      return { a: 1, k };
    }
    const t0 = Math.min(...act.map((i) => i.track[0][0])), t1 = Math.max(...act.map((i) => i.track[i.track.length - 1][0]));
    const times = [t0 * fps];
    for (let f = Math.floor(t0 * fps) + 1; f < t1 * fps - 1e-6; f++) times.push(f);
    if (t1 > t0) times.push(t1 * fps);
    const k = times.map((tf, j) => {
      const s = fn(...inputs.map((i) => (i.track ? evalTrack(i.track, tf / fps, where) : i.base)));
      const kf = { t: r4(tf), s: s.map((v) => (typeof v === "number" ? r4(v) : v)) };
      if (j < times.length - 1) { const n = s.length; kf.o = { x: Array(n).fill(0), y: Array(n).fill(0) }; kf.i = { x: Array(n).fill(1), y: Array(n).fill(1) }; }
      return kf;
    });
    return k.length === 1 ? st(k[0].s.length === 1 ? k[0].s[0] : k[0].s) : { a: 1, k };
  }
  const tk = (n, f) => (n.tracks && Array.isArray(n.tracks[f]) ? n.tracks[f] : null);
  const num = (v, n) => { if (typeof v !== "number") throw new Error(`${n.name}: expected a number keyframe value`); return v; };
  const vec = (v) => (typeof v === "number" ? { x: v, y: v } : v);

  // ----- animation styles -> tracks -----
  function compileStyles(n) {
    if (!n.animationStyles) return n;
    if (!Array.isArray(n.animationStyles)) { err(n, "animation styles in this scene dump aren't readable (re-run figma/scene-dump.js v2)"); return n; }
    const tracks = { ...(n.tracks || {}) };
    let stagger = null;
    const add = (field, v0, v1, s) => {
      if (tracks[field]) { err(n, `animation style ${s.name} and a keyframe track both drive ${field}`); return; }
      const e = s.props.easing ? { type: s.props.easing.type, bezier: s.props.easing.easingFunctionCubicBezier && Object.values(s.props.easing.easingFunctionCubicBezier), spring: s.props.easing.easingFunctionSpring } : null;
      if (e && isSpring(e)) delete e.bezier;
      const type = typeof v0 === "number" ? "FLOAT" : "VECTOR";
      tracks[field] = [[s.offset, type, v0, null], [s.offset + s.duration, type, v1, e]];
    };
    const side = (dir, d) => ({ left: [-d, 0], right: [d, 0], top: [0, -d], bottom: [0, d] })[dir];
    for (const s of n.animationStyles) {
      const p = s.props || {}, kind = String(s.name).replace("motion.preset_name.", "");
      if (s.type && s.type !== "FIGMA") { err(n, `custom animation style '${s.name}' isn't supported (only Figma's presets)`); continue; }
      if (kind === "opacity") {
        const map = { fadeIn: [p.amount / 100 * n.o, n.o], fadeOut: [n.o, p.amount / 100 * n.o], custom: [p.startFrame / 100 * n.o, p.endFrame / 100 * n.o] }[p.type];
        if (!map) { err(n, `opacity style type ${p.type} isn't supported`); continue; }
        add("OPACITY", map[0], map[1], s);
      } else if (kind === "position") {
        let a, b;
        if (p.type === "slide_in" || p.type === "slide_out") { const o = side(p.direction, p.distance); if (!o) { err(n, `position style direction ${p.direction}`); continue; } [a, b] = p.type === "slide_in" ? [o, [0, 0]] : [[0, 0], o]; }
        else if (p.type === "custom") { a = [p.startX, p.startY]; b = [p.endX, p.endY]; }
        else { err(n, `position style type ${p.type} isn't supported`); continue; }
        add("TRANSLATION_XY", { x: a[0], y: a[1] }, { x: b[0], y: b[1] }, s);
      } else if (kind === "scale") {
        let a, b;
        if (p.type === "scaleIn" || p.type === "scaleOut") { const k = p.amount / 100; [a, b] = p.type === "scaleIn" ? [[k, k], [1, 1]] : [[1, 1], [k, k]]; }
        else if (p.type === "custom") {
          // Figma stores each value as ...WithDivider and/or ...WithoutDivider; not every key is always present.
          const [first, second] = p.axis === "whCombined" ? ["WithDivider", "WithoutDivider"] : ["WithoutDivider", "WithDivider"];
          const v = (k) => { const x = p[k + first] ?? p[k + second]; if (typeof x !== "number") throw new Error(`scale style is missing ${k}`); return x / 100; };
          a = [p.axis === "h" ? 1 : v("wStart"), p.axis === "w" ? 1 : v("hStart")];
          b = [p.axis === "h" ? 1 : v("wEnd"), p.axis === "w" ? 1 : v("hEnd")];
          if (p.axis !== "whCombined") notes.push(`${n.name}: custom scale style on one axis (${p.axis}) isn't checked against Figma yet; V3 decides`);
        } else { err(n, `scale style type ${p.type} isn't supported`); continue; }
        add("SCALE_XY", { x: a[0], y: a[1] }, { x: b[0], y: b[1] }, s);
      } else if (kind === "rotation") {
        // Figma's code export, CSS degrees (clockwise): rotateIn from -/+amount to 0, rotateOut to it, custom start -> end.
        const cw = p.direction !== "counterclockwise";
        const css = { rotateIn: [cw ? -p.amount : p.amount, 0], rotateOut: [0, cw ? p.amount : -p.amount], custom: [p.start, p.end] }[p.type];
        if (!css) { err(n, `rotation style type ${p.type} isn't supported`); continue; }
        add("ROTATION", -css[0], -css[1], s); // ROTATION is counter-clockwise
      } else if (kind === "size") {
        // Sizes grow by the amount (both axes); custom start/end are added to the size.
        const d = { resize_in: [[p.amount, p.amount], [0, 0]], resize_out: [[0, 0], [p.amount, p.amount]], custom: [[p.startWidth, p.startHeight], [p.endWidth, p.endHeight]] }[p.type];
        if (!d) { err(n, `size style type ${p.type} isn't supported`); continue; }
        add("WIDTH", n.w + d[0][0], n.w + d[1][0], s);
        add("HEIGHT", n.h + d[0][1], n.h + d[1][1], s);
      } else if (kind === "path") {
        const fwd = p.direction !== "backward";
        let tr;
        if (p.type === "draw") tr = fwd ? { s: [0, 0], e: [0, 1] } : { s: [1, 0], e: [1, 1] };
        else if (p.type === "erase") tr = fwd ? { s: [0, 1], e: [1, 1] } : { s: [0, 0], e: [1, 0] };
        else if (p.type === "travel") { const g = p.segment / 100; tr = fwd ? { s: [0, 1 - g], e: [g, 1] } : { s: [1 - g, 0], e: [1, g] }; }
        else if (p.type === "custom" && p.axis === "combined") tr = { s: [p.pathStartStartFrame / 100, p.pathStartEndWithDivider / 100], e: [p.pathEndStartWithDivider / 100, p.pathEndEndFrame / 100] };
        else { err(n, `path style ${p.type}${p.type === "custom" ? " on axis " + p.axis : ""} isn't supported`); continue; }
        add("PATH_TRIM_START", tr.s[0], tr.s[1], s);
        add("PATH_TRIM_END", tr.e[0], tr.e[1], s);
      } else if (kind === "text_stagger") {
        if (n.type !== "TEXT") { err(n, "text stagger on a non-text layer"); continue; }
        if (stagger) { err(n, "more than one text stagger on one layer"); continue; }
        stagger = s;
      } else err(n, `animation style '${s.name}' isn't supported`);
    }
    return { ...n, tracks, stagger, animationStyles: undefined };
  }

  // ----- checks -----
  function checkNode(n) {
    for (const f of Object.keys(n.tracks || {})) {
      const t = n.tracks[f];
      if (f === "__error") { err(n, "couldn't read keyframes: " + t); continue; }
      if (!Array.isArray(t)) { err(n, `keyframe track ${f} has no values (re-run figma/scene-dump.js v2)`); continue; }
      const m = /^(fills|strokes|effects)\[(\d+)\](?:\.(\w+))?$/.exec(f);
      if (m) {
        if (m[1] === "effects" ? !EFFECT_FIELDS.has(m[3]) : m[3]) err(n, `keyframe track ${f} isn't supported`);
        continue;
      }
      if (!XFORM_TRACKS.has(f) && !CONTENT_TRACKS.has(f)) err(n, `keyframe track ${f} isn't supported`);
    }
    for (const e of n.effects || []) {
      if (typeof e === "string") { err(n, `effects in this scene dump have no parameters (re-run figma/scene-dump.js v2)`); break; }
      if (e.type === "LAYER_BLUR") { if (e.blurType) err(n, `${e.blurType.toLowerCase()} layer blur isn't supported (normal blur only)`); }
      else if (e.type === "DROP_SHADOW") { if (e.blend) err(n, `drop shadow blend mode ${e.blend} isn't supported`); }
      else err(n, `${e.type} isn't supported by Lottie (bake it: docs/FIGMA_EFFECTS.md)`);
    }
    if (n.blend && !BLEND[n.blend]) err(n, `blend mode ${n.blend} isn't supported by Lottie players`);
    const [a, c, , b, d] = n.m;
    if (Math.abs(a * c + b * d) > 1e-3) err(n, "skewed transform isn't supported");
  }

  // ----- transform properties -----
  function opacityProp(n, mult) { return prop([{ track: tk(n, "OPACITY"), base: n.o }], (o) => [r4(o * 100 * mult)]); }
  function positionProp(n, P, off = [{ base: 0 }, { base: 0 }]) {
    const xy = tk(n, "TRANSLATION_XY");
    if (xy && (tk(n, "TRANSLATION_X") || tk(n, "TRANSLATION_Y"))) err(n, "TRANSLATION_XY combined with X/Y tracks");
    const axis = (k, f) => {
      const src = xy ? { track: xy, base: { x: 0, y: 0 } } : { track: tk(n, f), base: 0 };
      const pick = (v) => (xy ? vec(v)[k === 0 ? "x" : "y"] : num(v, n));
      return prop([src, off[k]], (v, o) => [r4(P[k] + pick(v) + o)], { where: n.name });
    };
    return { s: true, x: axis(0, "TRANSLATION_X"), y: axis(1, "TRANSLATION_Y") };
  }
  function scaleProp(n, sx, sy) {
    const xy = tk(n, "SCALE_XY") || tk(n, "SCALE");
    const inputs = xy ? [{ track: xy, base: { x: 1, y: 1 } }] : [{ track: tk(n, "SCALE_X"), base: 1 }, { track: tk(n, "SCALE_Y"), base: 1 }];
    const fn = xy ? (v) => { const s = vec(v); return [r4(100 * sx * s.x), r4(100 * sy * s.y), 100]; } : (x, y) => [r4(100 * sx * x), r4(100 * sy * y), 100];
    return prop(inputs, fn, { where: n.name });
  }
  // Figma's ROTATION turns the node inside its parent's space; Lottie layers here sit in frame space, so a
  // mirrored parent (negative determinant, e.g. a flipped hand) reverses the on-screen direction.
  const parentSign = (n) => { const p = n.parent && byId.get(n.parent); if (!p || !p.m) return 1; const [a, c, , b, d] = p.m; return a * d - b * c < 0 ? -1 : 1; };
  function rotationProp(n, base) { const sg = parentSign(n); return prop([{ track: tk(n, "ROTATION"), base: 0 }], (v) => [r4(base - sg * num(v, n))], { where: n.name }); }
  const nodeCentre = (n) => { const [a, c, e, b, d, f] = n.m; return [r4(a * n.w / 2 + c * n.h / 2 + e), r4(b * n.w / 2 + d * n.h / 2 + f)]; };
  const decompose = (m) => { const [a, c, , b, d] = m; const sx = Math.hypot(a, b) || 1; return { sx, sy: (a * d - b * c) / sx, rot: (Math.atan2(b, a) * 180) / Math.PI }; };
  // A leaf's shape layer transform; withTracks=false gives the static pose (layer inside a node precomp).
  function leafKs(n, mult, withTracks) {
    const P = nodeCentre(n), { sx, sy, rot } = decompose(n.m);
    const a = st([r4(n.w / 2), r4(n.h / 2), 0]);
    if (!withTracks) return { o: st(100), r: st(r4(rot)), p: st([P[0], P[1], 0]), a, s: st([r4(100 * sx), r4(100 * sy), 100]) };
    return { o: opacityProp(n, mult), r: rotationProp(n, rot), p: positionProp(n, P), a, s: scaleProp(n, sx, sy) };
  }
  function precompKs(n, mult) {
    const P = nodeCentre(n);
    if ((tk(n, "SCALE_XY") || tk(n, "SCALE_X") || tk(n, "SCALE_Y") || tk(n, "SCALE")) && Math.abs(n.m[3]) > 1e-6) err(n, "scale keyframes on a rotated layer that needs a precomp aren't supported");
    return { o: opacityProp(n, mult), r: rotationProp(n, 0), p: maskPivotPosition(n, P) || positionProp(n, P), a: st([P[0], P[1], 0]), s: scaleProp(n, 1, 1) };
  }
  // Figma scales a group about the centre of its current bounds, and a masked group's bounds are its mask's
  // layout box: animated WIDTH/HEIGHT move the pivot, the mask's own TRANSLATION keyframes don't (checked
  // against Figma's render, BFSNE27CYL S01: a mask sliding left while it grows). Keep the anchor static and
  // move the position instead (sampled per frame): p = T + P0 + (c(t) - P0)(1 - s(t)), c(t) = origin + size(t)/2.
  function maskPivotPosition(n, P) {
    const scaleXY = tk(n, "SCALE_XY") || tk(n, "SCALE");
    if (n.type !== "GROUP" || !(scaleXY || tk(n, "SCALE_X") || tk(n, "SCALE_Y"))) return null;
    const mask = (kids.get(n.id) || []).find((c) => c.isMask);
    if (!mask || !["WIDTH", "HEIGHT"].some((f) => tk(mask, f))) return null;
    if (Math.abs(mask.m[1]) > 1e-6 || Math.abs(mask.m[3]) > 1e-6 || Math.abs(n.m[1]) > 1e-6 || Math.abs(n.m[3]) > 1e-6) { err(n, "scale on a group whose rotated mask animates isn't supported"); return null; }
    if (tk(n, "TRANSLATION_XY")) { err(n, "scale on a group with a resizing mask and TRANSLATION_XY isn't supported"); return null; }
    const axis = (k) => {
      const sIn = scaleXY ? { track: scaleXY, base: { x: 1, y: 1 } } : { track: tk(n, k ? "SCALE_Y" : "SCALE_X"), base: 1 };
      const pickS = (v) => (scaleXY ? vec(v)[k ? "y" : "x"] : v);
      const inputs = [{ track: tk(n, k ? "TRANSLATION_Y" : "TRANSLATION_X"), base: 0 }, sIn,
        { track: tk(mask, k ? "HEIGHT" : "WIDTH"), base: k ? mask.h : mask.w }];
      const origin = k ? mask.m[5] : mask.m[2], scaleM = k ? mask.m[4] : mask.m[0];
      return prop(inputs, (t, s, size) => [r4(t + P[k] + (origin + (scaleM * size) / 2 - P[k]) * (1 - pickS(s)))], { affine: false, where: n.name });
    };
    return { s: true, x: axis(0), y: axis(1) };
  }
  const identityKs = () => ({ o: st(100), r: st(0), p: st([0, 0, 0]), a: st([0, 0, 0]), s: st([100, 100, 100]) });

  // ----- layers -----
  const shapeLayer = (nm, ks, shapes) => ({ ddd: 0, ind: 0, ty: 4, nm, sr: 1, ao: 0, bm: 0, ip: 0, op, st: 0, ks, shapes });
  // lottie-web clips a precomp to its w x h, so a frame-sized precomp would cut off content that starts outside
  // the frame and is moved into view (a panning group). Precomps get PAD on every side: their layers are
  // parented to an offset null (added after numbering, below) and the anchor moves by PAD to match.
  const PAD = 2 * Math.max(W, H);
  function precomp(nm, layers, ks) {
    const id = "comp_" + ++compCounter;
    assets.push({ id, nm, fr: fps, layers, padded: true });
    if (!ks.a || ks.a.a) throw new Error(`${nm}: precomp anchor must be static`);
    const a = [ks.a.k[0] + PAD, ks.a.k[1] + PAD, 0];
    return { ddd: 0, ind: 0, ty: 0, nm, refId: id, sr: 1, ao: 0, bm: 0, ip: 0, op, st: 0, w: W + 2 * PAD, h: H + 2 * PAD, ks: { ...ks, a: st(a) } };
  }
  const groupTr = (o = {}) => ({ ty: "tr", p: st(o.p || [0, 0]), a: st([0, 0]), s: st(o.s || [100, 100]), r: st(o.r || 0), o: st(100), sk: st(0), sa: st(0) });
  const group = (nm, items, tr) => ({ ty: "gr", nm, it: [...items, groupTr(tr)] });
  const sh = (ks, nm = "Path") => ({ ty: "sh", nm, ks });

  // ----- effects -----
  const blurriness = (R) => r4((R * BLUR_SIGMA_PER_RADIUS) / 0.3);
  const blurEffect = (v) => ({ ty: 29, nm: "Gaussian Blur", np: 5, mn: "ADBE Gaussian Blur 2", ix: 1, en: 1, ef: [
    { ty: 0, nm: "Blurriness", mn: "ADBE Gaussian Blur 2-0001", ix: 1, v },
    { ty: 7, nm: "Blur Dimensions", mn: "ADBE Gaussian Blur 2-0002", ix: 2, v: st(1) },
    { ty: 7, nm: "Repeat Edge Pixels", mn: "ADBE Gaussian Blur 2-0003", ix: 3, v: st(0) }] });
  const fillEffect = (color, opacity) => ({ ty: 21, nm: "Fill", np: 9, mn: "ADBE Fill", ix: 1, en: 1, ef: [
    { ty: 10, nm: "Fill Mask", mn: "ADBE Fill-0001", ix: 1, v: st(0) },
    { ty: 7, nm: "All Masks", mn: "ADBE Fill-0007", ix: 2, v: st(0) },
    { ty: 2, nm: "Color", mn: "ADBE Fill-0002", ix: 3, v: color },
    { ty: 7, nm: "Invert", mn: "ADBE Fill-0006", ix: 4, v: st(0) },
    { ty: 0, nm: "Horizontal Feather", mn: "ADBE Fill-0003", ix: 5, v: st(0) },
    { ty: 0, nm: "Vertical Feather", mn: "ADBE Fill-0004", ix: 6, v: st(0) },
    { ty: 0, nm: "Opacity", mn: "ADBE Fill-0005", ix: 7, v: opacity }] });
  const efTrack = (n, i, f) => tk(n, `effects[${i}].${f}`);

  // ----- paints -----
  function gradientG(p) {
    const cols = p.stops.flatMap(([pos, r, g, b]) => [pos, r, g, b]);
    const alpha = p.stops.some((s) => s[4] < 0.9999) ? p.stops.flatMap((s) => [s[0], s[4]]) : [];
    return { p: p.stops.length, k: st([...cols, ...alpha]) };
  }
  // Radial gradients: Figma's gradient space has centre (0.5, 0.5) and radius 0.5; in layer pixels that is an
  // ellipse. Draw a unit-circle Lottie gradient in a group whose transform maps the circle onto that ellipse.
  function radialFrame(p, w, h) {
    const [t0, t1, t2, t3, t4, t5] = p.tf;
    const M = [t0 / w, t1 / h, t2 - 0.5, t3 / w, t4 / h, t5 - 0.5]; // pixels -> centred gradient space
    const Mi = invertM(M);
    const p0 = [Mi[2], Mi[5]];
    const a = 0.5 * Mi[0], b = 0.5 * Mi[1], c = 0.5 * Mi[3], d = 0.5 * Mi[4];
    const E = (a + d) / 2, F = (a - d) / 2, G = (c + b) / 2, Hh = (c - b) / 2;
    const Q = Math.hypot(E, Hh), R = Math.hypot(F, G);
    const phi = (Math.atan2(Hh, E) + Math.atan2(G, F)) / 2;
    const sx = Q + R, sy = Math.abs(Q - R);
    const cos = Math.cos(phi), sin = Math.sin(phi);
    const fwd = [cos * sx, -sin * sy, p0[0], sin * sx, cos * sy, p0[1]];
    return { tr: { p: p0.map(r4), s: [r4(sx * 100), r4(sy * 100)], r: r4((phi * 180) / Math.PI) }, inv: invertM(fwd) };
  }
  // One Lottie group per paint: [geometry, trim?, paint]. geo = { shapes: [prop], static: [shape]|null, w, h }.
  function paintGroup(n, p, idx, kind, geo, trim) {
    const where = n.name;
    if (p.blend) err(n, `${kind} paint blend mode ${p.blend} isn't supported`);
    const track = tk(n, `${kind}s[${idx}]`);
    const stroke = kind === "stroke";
    const strokeProps = () => {
      const cap = { NONE: 1, ROUND: 2, SQUARE: 3 }[n.cap || "NONE"], join = { MITER: 1, ROUND: 2, BEVEL: 3 }[n.join || "MITER"];
      if (!cap) err(n, `stroke cap ${n.cap} isn't supported`);
      if (!join) err(n, `stroke join ${n.join} isn't supported`);
      if (n.sw === "MIXED") err(n, "mixed stroke weights aren't supported");
      const out = { w: prop([{ track: tk(n, "STROKE_WEIGHT"), base: n.sw }], (v) => [r4(num(v, n))]), lc: cap || 1, lj: join || 1, ml: 4 };
      if (n.dash) out.d = n.dash.map((v, i) => ({ n: i % 2 ? "g" : "d", nm: i % 2 ? "gap" : "dash", v: st(v) })).concat([{ n: "o", nm: "offset", v: st(0) }]);
      return out;
    };
    const items = geo.shapes.map((s) => sh(s));
    if (trim) items.push(trim);
    if (p.type === "SOLID") {
      const src = { track, base: p.c };
      const c = prop([src], (v) => [r4(v[0]), r4(v[1]), r4(v[2]), 1], { where });
      const o = prop([src], (v) => [r4(v[3] * 100)], { where });
      items.push(stroke ? { ty: "st", nm: "Stroke", c, o, ...strokeProps() } : { ty: "fl", nm: "Fill", c, o, r: geo.rule || 1 });
      return group(kind, items);
    }
    if (p.type === "GRADIENT_LINEAR" || p.type === "GRADIENT_RADIAL") {
      if (track) err(n, `keyframes on a ${p.type.toLowerCase()} paint aren't supported`);
      if (geo.animatedSize) { err(n, "gradient paints on a layer whose size is animated aren't supported"); return null; }
      const o = st(r4((p.o === undefined ? 1 : p.o) * 100));
      const base = { o, g: gradientG(p), ...(stroke ? strokeProps() : { r: geo.rule || 1 }) };
      if (p.type === "GRADIENT_LINEAR") {
        const a = p.tf[0] / geo.w, b = p.tf[1] / geo.h, c = p.tf[2], nn = a * a + b * b;
        if (nn < 1e-12) { err(n, "degenerate linear gradient"); return null; }
        const s = [(-c * a) / nn, (-c * b) / nn];
        items.push({ ty: stroke ? "gs" : "gf", nm: "Gradient", t: 1, s: st(s.map(r4)), e: st([s[0] + a / nn, s[1] + b / nn].map(r4)), ...base });
        return group(kind, items);
      }
      if (!geo.static) { err(n, "radial gradients on animated geometry aren't supported"); return null; }
      if (stroke) { err(n, "radial gradient strokes aren't supported"); return null; }
      if (trim) { err(n, "radial gradients on trimmed paths aren't supported"); return null; }
      const { tr, inv } = radialFrame(p, geo.w, geo.h);
      const local = geo.static.map((s) => sh(st(transformShape(s, inv))));
      return group(kind, [...local, { ty: "gf", nm: "Gradient", t: 2, s: st([0, 0]), e: st([1, 0]), h: st(0), a: st(0), ...base }], tr);
    }
    err(n, `${kind} paint ${p.type} isn't supported by Lottie (bake it: docs/FIGMA_EFFECTS.md)`);
    return null;
  }

  // ----- geometry -----
  // Returns { shapes: [Lottie shape prop], static: [shape] | null, w, h, animatedSize } for the node's box,
  // grown/shrunk by `inset` (static) plus k * strokeWeight/2 (animated with STROKE_WEIGHT) minus spread.
  function boxGeometry(n, { k = 0, spread = { base: 0 } } = {}) {
    const wT = tk(n, "WIDTH"), hT = tk(n, "HEIGHT");
    const swIn = { track: k ? tk(n, "STROKE_WEIGHT") : null, base: k ? n.sw : 0 };
    const inputs = [{ track: wT, base: n.w }, { track: hT, base: n.h }, swIn, spread];
    let fn;
    if (n.type === "ELLIPSE") {
      if (n.arc) err(n, "partial ellipse arcs / donuts aren't supported");
      fn = (w, h, sw, sp) => [ellipseShape(w, h, (k * sw) / 2 - sp)];
    } else {
      const base = n.r === undefined ? [0, 0, 0, 0] : Array.isArray(n.r) ? n.r : [n.r, n.r, n.r, n.r];
      const all = tk(n, "CORNER_RADIUS");
      CORNER_TRACKS.forEach((f, i) => inputs.push({ track: tk(n, f) || all, base: base[i] }));
      fn = (w, h, sw, sp, ...radii) => [roundRectShape(w, h, radii, (k * sw) / 2 - sp)];
    }
    const animated = inputs.some((i) => i.track);
    // roundRectShape shrinks radii that don't fit their sides, which isn't linear in the inputs: if that
    // happens at any keyframe, Lottie's vertex interpolation between two keyframes would grow the corner
    // with the size (Figma keeps the radius), so sample every frame instead.
    const clamps = (w, h, sw, sp, ...radii) => {
      const inset = (k * sw) / 2 - sp, W = w - 2 * inset, H = h - 2 * inset, r = radii.map((x) => x - inset);
      return r.some((x) => x < -1e-9) || r[0] + r[1] > W + 1e-9 || r[2] + r[3] > W + 1e-9 || r[1] + r[2] > H + 1e-9 || r[3] + r[0] > H + 1e-9;
    };
    const affine = n.type === "ELLIPSE" || !inputs.some((inp) => inp.track && inp.track.some(([, , v]) =>
      clamps(...inputs.map((i) => (i === inp ? v : i.base)))));
    return { shapes: [prop(inputs, fn, { where: n.name, affine })], static: animated ? null : [fn(...inputs.map((i) => i.base))[0]], w: n.w, h: n.h, animatedSize: !!(wT || hT) };
  }
  function staticGeometry(n, shapes, rule) {
    if (tk(n, "WIDTH") || tk(n, "HEIGHT")) err(n, `size keyframes on a ${n.type} aren't supported (rectangles and ellipses only)`);
    return { shapes: shapes.map((s) => st(s)), static: shapes, w: n.w, h: n.h, rule };
  }
  function trimItem(n) {
    const t = (f) => tk(n, f);
    if (!t("PATH_TRIM_START") && !t("PATH_TRIM_END") && !t("PATH_TRIM_OFFSET")) return null;
    const pct = (f, d) => prop([{ track: t(f), base: d }], (v) => [r4(num(v, n) * 100)], { where: n.name });
    return { ty: "tm", nm: "Trim", s: pct("PATH_TRIM_START", 0), e: pct("PATH_TRIM_END", 1),
      o: prop([{ track: t("PATH_TRIM_OFFSET"), base: 0 }], (v) => [r4(num(v, n) * 360)]), m: 1 };
  }

  // ----- text -----
  function layoutText(n) {
    const t = n.text;
    for (const k of ["family", "style", "size", "lineHeight", "letterSpacing", "textCase", "decoration"]) {
      if (t[k] === "MIXED") throw new Error(`mixed ${k} in one text layer isn't supported (split it into layers)`);
    }
    if (t.decoration && t.decoration !== "NONE") throw new Error(`text decoration ${t.decoration} isn't supported`);
    let chars = t.chars;
    if (t.textCase === "UPPER") chars = chars.toUpperCase();
    else if (t.textCase === "LOWER") chars = chars.toLowerCase();
    else if (t.textCase !== "ORIGINAL" && t.textCase) throw new Error(`text case ${t.textCase} isn't supported`);
    const font = fontFor(t.family, t.style, chars, fontDirs);
    const size = t.size, scale = size / font.unitsPerEm;
    const natural = (font.ascent - font.descent) * scale;
    const lh = t.lineHeight.unit === "PIXELS" ? t.lineHeight.value : t.lineHeight.unit === "PERCENT" ? (t.lineHeight.value / 100) * size : natural;
    const ls = t.letterSpacing.unit === "PIXELS" ? t.letterSpacing.value : (t.letterSpacing.value / 100) * size;
    const width = (s) => font.layout(s).positions.reduce((a, p) => a + p.xAdvance * scale + ls, 0);
    // Lines as [start, end) ranges into chars, trailing/leading wrap spaces excluded.
    const lines = [];
    let pos = 0;
    for (const para of chars.split("\n")) {
      const base = pos;
      pos += para.length + 1;
      if (t.autoResize === "WIDTH_AND_HEIGHT") { lines.push([base, base + para.length]); continue; }
      const tokens = [...para.matchAll(/\s+|\S+/g)].map((m) => [base + m.index, base + m.index + m[0].length]);
      let ls0 = base, le = base;
      for (const [a, b] of tokens) {
        const isSpace = /\s/.test(chars[a]);
        if (!isSpace && le > ls0 && width(chars.slice(ls0, b).trimEnd()) > n.w + 0.5) {
          lines.push([ls0, le]);
          ls0 = a;
        }
        le = b;
      }
      lines.push([ls0, le]);
    }
    const trimmed = lines.map(([a, b]) => { while (b > a && /\s/.test(chars[b - 1])) b--; return [a, b]; });
    const blockH = trimmed.length * lh;
    let top = 0;
    if (t.autoResize === "HEIGHT" || t.autoResize === "WIDTH_AND_HEIGHT" || t.alignV === "CENTER") top = (n.h - blockH) / 2;
    else if (t.alignV === "BOTTOM") top = n.h - blockH;
    const glyphs = [], lineBoxes = [];
    trimmed.forEach(([a, b], li) => {
      const line = chars.slice(a, b);
      const run = font.layout(line);
      // Figma aligns a line by its glyphs: the letter spacing after the last glyph doesn't count
      // (checked against Figma's render, BFSNE27HALL S14: centred 20% tracking sat ls/2 too far left).
      const w = run.positions.reduce((s, p) => s + p.xAdvance * scale + ls, 0) - (run.positions.length ? ls : 0);
      let x = t.alignH === "CENTER" ? (n.w - w) / 2 : t.alignH === "RIGHT" ? n.w - w : 0;
      if (t.alignH === "JUSTIFIED" && trimmed.length > 1) notes.push(`${n.name}: justified text drawn left-aligned`);
      const lineTop = top + li * lh;
      const base = lineTop + (lh - natural) / 2 + font.ascent * scale;
      lineBoxes.push({ top: lineTop, bottom: lineTop + lh, start: a, end: b });
      let ci = a;
      run.glyphs.forEach((g, gi) => {
        const p = run.positions[gi];
        const cps = g.codePoints.length ? g.codePoints : [0];
        const text = String.fromCodePoint(...g.codePoints);
        if (g.id === 0 && text.trim()) throw new Error(`glyph for '${text}' is missing from the font`);
        const gx = x + p.xOffset * scale, gy = base - p.yOffset * scale;
        const cmds = [];
        for (const c of g.path.commands) {
          const A = c.args, P = (i) => [gx + A[i] * scale, gy - A[i + 1] * scale];
          if (c.command === "moveTo") cmds.push({ op: "M", pts: P(0) });
          else if (c.command === "lineTo") cmds.push({ op: "L", pts: P(0) });
          else if (c.command === "bezierCurveTo") cmds.push({ op: "C", pts: [...P(0), ...P(2), ...P(4)] });
          else if (c.command === "quadraticCurveTo") cmds.push({ op: "Q", pts: [...P(0), ...P(2)] });
          else if (c.command === "closePath") cmds.push({ op: "Z", pts: [] });
        }
        const adv = p.xAdvance * scale + ls;
        glyphs.push({ ci, len: text.length, line: li, x0: x, x1: x + p.xAdvance * scale, cmds });
        x += adv;
        ci += text.length || cps.length;
      });
    });
    return { chars, glyphs, lines: lineBoxes };
  }
  function textGeometry(n, glyphs) {
    const shapes = commandsToShapes(glyphs.flatMap((g) => g.cmds));
    return staticGeometry(n, shapes, 1);
  }

  // ----- leaf content -----
  // A leaf's drawing as layers in shot space at its static pose (top-first). Transform/opacity keyframes,
  // blend and effects are applied by nodeLayers to the single layer or to a precomp around these.
  function shapeRun(n, items, trim) {
    const groups = [];
    for (const it of [...items].reverse()) { const g = paintGroup(n, it.p, it.i, it.kind, it.geo, trim); if (g) groups.push(g); }
    return groups.length ? shapeLayer(n.name, leafKs(n, 1, false), groups) : null;
  }
  function leafParts(n, { spread } = {}) {
    if (n.type === "TEXT") {
      const lay = layoutText(n);
      if (n.strokes && n.strokes.length) err(n, "text strokes aren't supported");
      if (n.stagger) return staggerParts(n, lay);
      const geo = textGeometry(n, lay.glyphs);
      return [shapeRun(n, (n.fills || []).map((p, i) => ({ p, i, kind: "fill", geo })), null)].filter(Boolean);
    }
    const trim = trimItem(n);
    const fills = n.fills || [], strokes = n.strokes || [];
    const sa = n.sa || "CENTER";
    let fillGeo, strokeGeo = null, maskedStroke = null;
    const boxy = n.type === "RECTANGLE" || n.type === "ELLIPSE" || CONTAINERS.has(n.type);
    if (boxy) {
      fillGeo = boxGeometry(n, { spread });
      if (strokes.length) strokeGeo = sa === "CENTER" ? fillGeo : boxGeometry(n, { k: sa === "INSIDE" ? 1 : -1, spread });
    } else if (n.type === "LINE") {
      // Figma draws a line's stroke on the -y side of its axis (strokeGeometry spans y -sw..0 for a Center
      // stroke; checked on BFSTEST S01 Rule_Line, 4 Dec 2026), so the centre line sits sw/2 above the node's y.
      if (tk(n, "STROKE_WEIGHT")) err(n, "animated stroke weight on a line isn't supported (Figma moves the stroke with it): use a thin rectangle");
      const y = r4(-(typeof n.sw === "number" ? n.sw : 0) / 2);
      fillGeo = staticGeometry(n, [{ c: false, v: [[0, y], [r4(n.w), y]], i: [[0, 0], [0, 0]], o: [[0, 0], [0, 0]] }]);
      strokeGeo = fillGeo;
    } else if (n.paths && n.paths.length) {
      const rule = n.paths.some((p) => p.wind === "EVENODD") ? 2 : 1;
      if (n.paths.some((p) => p.wind === "EVENODD") && n.paths.some((p) => p.wind === "NONZERO")) err(n, "mixed winding rules in one vector aren't supported");
      try { fillGeo = staticGeometry(n, pathShapes(n.paths), rule); } catch (e) { err(n, e.message); return []; }
      strokeGeo = fillGeo;
      if (strokes.length && sa !== "CENTER") {
        if (!n.strokeGeom) { err(n, `${sa.toLowerCase()} stroke without stroke geometry in the scene dump (re-run figma/scene-dump.js v2)`); return []; }
        if (trim || n.dash || tk(n, "STROKE_WEIGHT")) err(n, `${sa.toLowerCase()} strokes on paths can't be trimmed, dashed or animated (use Center)`);
        if (fillGeo.static.length !== 1) err(n, `${sa.toLowerCase()} stroke on a path with several contours isn't supported (use Center or flatten)`);
        maskedStroke = { geo: staticGeometry(n, pathShapes(n.strokeGeom), 1), mask: fillGeo.static[0] };
      }
    } else { err(n, `${n.type} has no vector geometry in the scene dump (flatten it in Figma, Ctrl/Cmd+E)`); return []; }
    if (spread && !boxy) err(n, "drop shadow spread is only supported on rectangles, ellipses and frames");

    // Paint stack bottom-up: fills (images break the run into separate layers), then strokes.
    const parts = []; // bottom-up
    let run = [];
    const flush = () => { if (run.length) { const l = shapeRun(n, run, trim); if (l) parts.push(l); run = []; } };
    fills.forEach((p, i) => {
      if (p.type === "IMAGE") { flush(); parts.push(...imageParts(n, p, fillGeo).reverse()); }
      else run.push({ p, i, kind: "fill", geo: fillGeo });
    });
    if (maskedStroke) {
      flush();
      // Figma's stroke outline is the full stroke; keep only the part outside (or inside) the fill shape.
      const asFills = strokes.map((p, i) => ({ p, i, kind: "fill", geo: maskedStroke.geo }));
      const l = shapeRun({ ...n, tracks: remapStrokeTracks(n) }, asFills, null);
      if (l) {
        l.hasMask = true;
        const mask = (mode, nm, shape) => ({ inv: false, mode, nm, pt: st(shape), o: st(100), x: st(0) });
        const pad = 2 * n.sw;
        l.masksProperties = sa === "OUTSIDE"
          ? [mask("a", "All", transformShape(roundRectShape(n.w + 2 * pad, n.h + 2 * pad, [0, 0, 0, 0]), [1, 0, -pad, 0, 1, -pad])), mask("s", "Outside", maskedStroke.mask)]
          : [mask("a", "Inside", maskedStroke.mask)];
        parts.push(l);
      }
    } else {
      strokes.forEach((p, i) => {
        if (p.type === "IMAGE") { err(n, "image strokes aren't supported"); return; }
        run.push({ p, i, kind: "stroke", geo: strokeGeo });
      });
    }
    flush();
    return parts.reverse();
  }
  // Stroke paints drawn as fills of the stroke outline: their colour tracks move from strokes[i] to fills[i].
  function remapStrokeTracks(n) {
    const out = {};
    for (const [f, t] of Object.entries(n.tracks || {})) { if (f.startsWith("fills[")) continue; out[f.replace(/^strokes\[/, "fills[")] = t; }
    return out;
  }

  // ----- images -----
  function imageAsset(n, hash) {
    if (imageAssets.has(hash)) return imageAssets.get(hash);
    const dir = opts.assetsDir;
    let file = null;
    try { file = dir && fs.readdirSync(dir).find((f) => f.startsWith(hash + ".")); } catch { /* missing dir */ }
    if (!file) { err(n, `image ${hash} not found in ${dir || "(no assets folder)"}: run the Figma MCP download_assets on the frame and save it as <stem>.assets/${hash}.<format>`); return null; }
    const buf = fs.readFileSync(path.join(dir, file));
    const size = imageSize(buf);
    if (!size) { err(n, `image ${file}: only PNG, JPEG and GIF are supported`); return null; }
    const a = { id: "image_" + (imageAssets.size + 1), w: size.w, h: size.h, u: "", p: `data:${size.mime};base64,${buf.toString("base64")}`, e: 1 };
    assets.push(a);
    imageAssets.set(hash, a);
    return a;
  }
  // Image paint -> [matte (node shape), precomp of the placed image layer(s)] with the matte applied.
  function imageParts(n, p, geo) {
    if (p.filters) err(n, "image adjustments (exposure, contrast, ...) aren't supported");
    if (tk(n, "WIDTH") || tk(n, "HEIGHT")) err(n, "image fills on a layer whose size is animated aren't supported");
    const a = imageAsset(n, p.hash);
    if (!a) return [];
    const w = n.w, h = n.h, iw = a.w, ih = a.h;
    const places = []; // image px -> node local px
    if (p.scaleMode === "FILL" || p.scaleMode === "FIT") {
      const rot = ((p.rot || 0) % 360 + 360) % 360;
      if (rot % 90) err(n, "image rotation must be a multiple of 90 degrees");
      const [rw, rh] = rot % 180 ? [ih, iw] : [iw, ih];
      const s = p.scaleMode === "FILL" ? Math.max(w / rw, h / rh) : Math.min(w / rw, h / rh);
      const c = Math.cos((rot * Math.PI) / 180), si = Math.sin((rot * Math.PI) / 180);
      // centre, rotate (clockwise on screen), scale, move image centre to origin
      places.push(mulM([c * s, -si * s, w / 2, si * s, c * s, h / 2], [1, 0, -iw / 2, 0, 1, -ih / 2]));
    } else if (p.scaleMode === "CROP") {
      const T = p.tf || [1, 0, 0, 0, 1, 0];
      places.push(mulM([w, 0, 0, 0, h, 0], mulM(invertM(T), [1 / iw, 0, 0, 0, 1 / ih, 0])));
    } else if (p.scaleMode === "TILE") {
      const s = p.sf || 1, tw = iw * s, th = ih * s;
      const cols = Math.ceil(w / tw), rows = Math.ceil(h / th);
      if (cols * rows > 400) { err(n, `tiled image needs ${cols * rows} tiles (limit 400)`); return []; }
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) places.push([s, 0, c * tw, 0, s, r * th]);
    } else { err(n, `image scale mode ${p.scaleMode} isn't supported`); return []; }
    const imgLayers = places.map((q, i) => {
      const M = mulM(n.m, q), d = decompose(M);
      if (Math.abs(M[0] * M[1] + M[3] * M[4]) > 1e-3) err(n, "image placement would need a skew");
      return { ddd: 0, ind: 0, ty: 2, nm: `${n.name} image${places.length > 1 ? " " + (i + 1) : ""}`, refId: a.id, sr: 1, ao: 0, bm: 0, ip: 0, op, st: 0,
        ks: { o: st(100), r: st(r4(d.rot)), p: st([r4(M[2]), r4(M[5]), 0]), a: st([0, 0, 0]), s: st([r4(100 * d.sx), r4(100 * d.sy), 100]) } };
    });
    const matte = shapeLayer(n.name + " image matte", leafKs(n, 1, false), [group("Matte", [...geo.shapes.map((s) => sh(s)), { ty: "fl", nm: "Fill", c: st([1, 1, 1, 1]), o: st(100), r: geo.rule || 1 }])]);
    matte.td = 1;
    const ks = identityKs();
    ks.o = st(r4((p.o === undefined ? 1 : p.o) * 100));
    const content = precomp(n.name + " image", imgLayers.reverse(), ks);
    content.tt = 1;
    return [matte, content];
  }

  // ----- text stagger -----
  function staggerParts(n, lay) {
    const s = n.stagger, p = s.props || {};
    const groups = []; // [{ ci0, ci1 }] character ranges
    const chars = lay.chars;
    const gr = p.textDelayGrouping;
    if (gr === "CHARACTER" || gr === "CHARACTER_NO_WHITESPACE") {
      for (let i = 0; i < chars.length; i++) { if (chars[i] === "\n" || (gr !== "CHARACTER" && /\s/.test(chars[i]))) continue; groups.push([i, i + 1]); }
    } else if (gr === "WORD") { for (const m of chars.matchAll(/\S+/g)) groups.push([m.index, m.index + m[0].length]); }
    else if (gr === "LINE") { for (const l of lay.lines) groups.push([l.start, l.end]); }
    else if (gr === "PARAGRAPH") { let at = 0; for (const para of chars.split("\n")) { groups.push([at, at + para.length]); at += para.length + 1; } }
    else { err(n, `text stagger grouping ${gr} isn't supported`); return []; }
    const N = groups.length;
    const order = p.textDelayOrder;
    let rank;
    if (order === "LEFT_RIGHT") rank = (i) => i;
    else if (order === "RIGHT_LEFT") rank = (i) => N - 1 - i;
    else if (order === "CENTER_OUT") {
      const lv = [...new Set(groups.map((_, i) => Math.abs(i - (N - 1) / 2)))].sort((a, b) => a - b);
      rank = (i) => lv.indexOf(Math.abs(i - (N - 1) / 2));
    } else { err(n, `text stagger order ${order} can't be reproduced (random order)`); return []; }
    const levels = Math.max(1, ...groups.map((_, i) => rank(i) + 1));
    const overlap = (p.presetStaggerOverlap || 0) / 100;
    const g = s.duration / (1 + (levels - 1) * (1 - overlap)), step = g * (1 - overlap);
    const easing = p.easing ? { type: p.easing.type, bezier: p.easing.easingFunctionCubicBezier && Object.values(p.easing.easingFunctionCubicBezier), spring: p.easing.easingFunctionSpring } : null;
    if (easing && isSpring(easing)) delete easing.bezier;
    const inDir = p.animationDirection !== "out";
    const track = (t0, from, to) => (inDir ? [[t0, "FLOAT", from, null], [t0 + g, "FLOAT", to, easing]] : [[t0, "FLOAT", to, null], [t0 + g, "FLOAT", from, easing]]);
    const offs = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] }[p.direction] || [0, -1];
    const cw = p.rotationDirection !== "counterclockwise";
    if (p.clipContent) err(n, "text stagger 'clip content' isn't supported");
    if (p.elementTransformOriginMode && p.elementTransformOriginMode !== "MATCH") notes.push(`${n.name}: stagger transform origin mode ${p.elementTransformOriginMode} treated as MATCH`);
    const { sx, sy, rot } = decompose(n.m);
    const fills = n.fills || [];
    const layers = [];
    groups.forEach(([a, b], gi) => {
      const gl = lay.glyphs.filter((x) => x.ci >= a && x.ci < b && x.cmds.length);
      if (!gl.length) return;
      const t0 = s.offset + rank(gi) * step;
      const x0 = Math.min(...gl.map((x) => x.x0)), x1 = Math.max(...gl.map((x) => x.x1));
      const lines = [...new Set(gl.map((x) => x.line))].map((li) => lay.lines[li]);
      const y0 = Math.min(...lines.map((l) => l.top)), y1 = Math.max(...lines.map((l) => l.bottom));
      const ox = (p.elementTransformOriginX ?? 50) / 100, oy = (p.elementTransformOriginY ?? 50) / 100;
      const A = [x0 + (x1 - x0) * ox, y0 + (y1 - y0) * oy];
      const P = applyM(n.m, A[0], A[1]);
      const pos = p.positionEnabled ? track(t0, 1, 0) : null;
      // The direction names the visible turn: in, the group turns that way into place; out, it turns that way as it leaves.
      const rotT = p.rotationEnabled ? track(t0, (cw === inDir ? -1 : 1) * p.rotationAmount, 0) : null;
      const scT = p.scaleEnabled ? track(t0, p.scaleAmount / 100, 1) : null;
      const opT = p.opacityEnabled ? track(t0, p.opacityAmount / 100, 1) : null;
      const blT = p.blurEnabled ? track(t0, p.blurAmount, 0) : null;
      const d = p.distance || 0;
      const posAxis = (k) => prop([{ track: pos, base: 0 }], (f) => { const [dx, dy] = applyLin(n.m, offs[0] * d * f, offs[1] * d * f); return [r4(P[k] + (k ? dy : dx))]; });
      const geo = textGeometry(n, gl);
      const groupsShapes = [];
      for (const [i, paint] of [...fills.entries()].reverse()) { const pg = paintGroup(n, paint, i, "fill", geo, null); if (pg) groupsShapes.push(pg); }
      const l = shapeLayer(`${n.name} ${chars.slice(a, b).trim() || gi}`, {
        o: prop([{ track: opT, base: 1 }], (v) => [r4(v * 100)]),
        r: prop([{ track: rotT, base: 0 }], (v) => [r4(rot + v)]),
        p: { s: true, x: posAxis(0), y: posAxis(1) },
        a: st([r4(A[0]), r4(A[1]), 0]),
        s: prop([{ track: scT, base: 1 }], (v) => [r4(100 * sx * v), r4(100 * sy * v), 100]),
      }, groupsShapes);
      if (blT) l.ef = [blurEffect(prop([{ track: blT, base: 0 }], (v) => [blurriness(v)]))];
      layers.push(l);
    });
    return layers.reverse();
  }

  // ----- nodes -----
  const isContainer = (n) => CONTAINERS.has(n.type) && (kids.get(n.id) || []).length > 0;
  const hasPaint = (n) => (n.fills && n.fills.length) || (n.strokes && n.strokes.length);
  const visualCount = (n) => (kids.get(n.id) || []).reduce((t, c) => t + (isContainer(c) ? visualCount(c) + (hasPaint(c) ? 1 : 0) : 1), 0);
  const splitTracks = (n) => {
    const xf = {}, rest = {};
    for (const [f, t] of Object.entries(n.tracks || {})) (XFORM_TRACKS.has(f) || f.startsWith("effects[") ? xf : rest)[f] = t;
    return { xf, rest };
  };
  const wrapSingle = (layers, nm) => (layers.length === 1 ? layers[0] : precomp(nm, layers, identityKs()));

  // All layers for one node, top-first. `mult` is the static opacity carried from flattened ancestors.
  function nodeLayers(n0, mult) {
    const n = compileStyles(n0);
    checkNode(n);
    const { xf, rest } = splitTracks(n);
    const content = { ...n, tracks: rest };
    const blurs = (n.effects || []).map((e, i) => [e, i]).filter(([e]) => e.type === "LAYER_BLUR");
    const shadows = (n.effects || []).map((e, i) => [e, i]).filter(([e]) => e.type === "DROP_SHADOW");
    let L, single = false;
    if (isContainer(n) && n.type !== "BOOLEAN_OPERATION") {
      if (tk(n, "WIDTH") || tk(n, "HEIGHT")) err(n, "size keyframes on a frame or group aren't supported");
      L = precomp(n.name, buildComp(n, 1, true), precompKs(n, mult));
      if (n.clip) {
        const geo = boxGeometry({ ...n, tracks: {} });
        L.hasMask = true;
        L.masksProperties = [{ inv: false, mode: "a", nm: "Clip", pt: st(transformShape(geo.static[0], [n.m[0], n.m[1], n.m[2] + PAD, n.m[3], n.m[4], n.m[5] + PAD])), o: st(100), x: st(0) }];
      }
    } else {
      const parts = leafParts(content);
      if (!parts.length) return [];
      if (parts.length === 1 && parts[0].ty === 4 && !parts[0].hasMask && !n.stagger) {
        L = parts[0];
        L.ks = leafKs({ ...n, tracks: xf }, mult, true);
        single = true;
      } else L = precomp(n.name, parts, precompKs({ ...n, tracks: xf }, mult));
    }
    if (n.blend) L.bm = BLEND[n.blend] || 0;
    if (blurs.length > 1) err(n, "more than one layer blur on a layer");
    for (const [e, i] of blurs) L.ef = [...(L.ef || []), blurEffect(prop([{ track: efTrack(n, i, "RADIUS"), base: e.radius }], (v) => [blurriness(v)]))];
    if (!shadows.length) return [L];

    const shadowLayers = [];
    for (const [e, i] of shadows) {
      let S;
      const spreadIn = { track: efTrack(n, i, "SPREAD"), base: e.spread || 0 };
      if ((spreadIn.track || spreadIn.base) && single) {
        const parts = leafParts(content, { spread: spreadIn });
        S = parts[0];
        S.ks = leafKs({ ...n, tracks: xf }, mult, true);
      } else {
        if (spreadIn.track || spreadIn.base) err(n, "drop shadow spread is only supported on rectangles, ellipses and frames without children");
        S = JSON.parse(JSON.stringify(L));
      }
      S.nm = `${n.name} shadow`;
      S.bm = 0;
      S.ks = { ...S.ks, p: positionProp({ ...n, tracks: xf }, nodeCentre(n), [{ track: efTrack(n, i, "OFFSET_X"), base: e.off[0] }, { track: efTrack(n, i, "OFFSET_Y"), base: e.off[1] }]) };
      const col = { track: efTrack(n, i, "COLOR"), base: e.c };
      S.ef = [fillEffect(prop([col], (c) => [r4(c[0]), r4(c[1]), r4(c[2]), 1]), prop([col], (c) => [r4(c[3])])),
        blurEffect(prop([{ track: efTrack(n, i, "RADIUS"), base: e.radius }], (v) => [blurriness(v)]))];
      if (!e.behind && (n.o < 1 || (n.fills || []).some((p) => (p.c ? p.c[3] < 1 : p.o !== undefined && p.o < 1)))) notes.push(`${n.name}: shadow drawn behind a translucent layer (Figma hides it there unless "show behind" is on)`);
      shadowLayers.push(S);
    }
    const all = [L, ...shadowLayers.reverse()];
    const needsGroup = n.o * mult < 0.9999 || tk(n, "OPACITY") || n.blend;
    if (!needsGroup) return all;
    // Node opacity/blend apply to node + shadow together: move them onto a wrapper.
    for (const l of all) { l.ks.o = st(100); l.bm = 0; }
    const ks = identityKs();
    ks.o = opacityProp({ ...n, tracks: xf }, mult);
    const wrap = precomp(n.name + " + shadow", all, ks);
    if (n.blend) wrap.bm = BLEND[n.blend] || 0;
    return [wrap];
  }

  // Layers for a list of sibling nodes (bottom-up input), top-first output; handles masks.
  function siblingsLayers(list, mult) {
    const out = []; // bottom-up
    for (let i = 0; i < list.length; i++) {
      const child = list[i];
      if (child.isMask) {
        const masked = list.slice(i + 1);
        const maskNode = child.maskType === "VECTOR"
          ? { ...child, fills: [{ type: "SOLID", c: [1, 1, 1, 1] }], strokes: [], effects: undefined, o: 1, tracks: Object.fromEntries(Object.entries(child.tracks || {}).filter(([f]) => !/^(fills|strokes)\[|OPACITY/.test(f))) }
          : child;
        const matteLayers = safe(nodeLayers)(maskNode, 1);
        if (!masked.length || !matteLayers.length) break;
        const matte = wrapSingle(matteLayers, child.name + " (mask)");
        matte.td = 1;
        const content = precomp(`Masked by ${child.name}`, siblingsLayers(masked, mult), identityKs());
        content.tt = child.maskType === "LUMINANCE" ? 3 : 1;
        out.push(content, matte);
        break;
      }
      out.push(...childLayers(child, mult).reverse());
    }
    return out.filter(Boolean).reverse();
  }
  const safe = (fn) => (n, mult) => { try { return fn(n, mult); } catch (e) { err(n, e.message); return []; } };
  const childLayers = safe((child, mult) => {
    if (child.type === "BOOLEAN_OPERATION" || !isContainer(child)) return nodeLayers(child, mult);
    const animated = (child.tracks && Object.keys(child.tracks).length) || child.animationStyles;
    const needsPrecomp = child.clip || animated || child.effects || child.blend || (child.o < 1 && visualCount(child) > 1);
    if (needsPrecomp) return nodeLayers(child, mult);
    checkNode(child);
    const own = hasPaint(child) ? leafParts({ ...child, tracks: undefined }) : [];
    for (const l of own) l.ks.o = st(r4(child.o * mult * 100));
    return [...buildComp(child, mult * child.o, false), ...own];
  });
  // Layers for one container's comp, top-first.
  function buildComp(container, mult, ownPaint) {
    const below = [];
    if (ownPaint && hasPaint(container)) {
      // The container's own fill/stroke; its transform/opacity/effects live on its precomp layer.
      const self = { ...container, tracks: Object.fromEntries(Object.entries(container.tracks || {}).filter(([f]) => !XFORM_TRACKS.has(f) && !f.startsWith("effects["))), o: 1, effects: undefined, blend: undefined, animationStyles: undefined };
      below.push(...safe((s) => leafParts(s))(self, 1));
    }
    return [...siblingsLayers(kids.get(container.id) || [], mult), ...below];
  }

  checkNode({ ...root, tracks: undefined, m: [1, 0, 0, 0, 1, 0] });
  if (root.effects) err(root, "effects on the shot frame itself aren't supported");
  if ((root.tracks && Object.keys(root.tracks).length) || root.animationStyles) err(root, "keyframes on the shot frame itself aren't supported (animate its children)");
  const layers = siblingsLayers(kids.get(root.id) || [], 1);
  if (root.fills && root.fills.length) {
    const bg = safe((n) => leafParts(n))({ ...root, m: [1, 0, 0, 0, 1, 0], r: 0, strokes: undefined, tracks: undefined, effects: undefined, name: "Background" }, 1);
    layers.push(...bg);
  }
  if (root.strokes && root.strokes.length) notes.push("shot frame stroke ignored");

  if (errors.length) {
    const e = new Error(`scene2lottie: ${errors.length} unsupported item(s):\n - ` + errors.join("\n - "));
    e.errors = errors;
    throw e;
  }
  const number = (ls) => ls.forEach((l, i) => { l.ind = i + 1; });
  number(layers);
  for (const a of assets) if (a.layers) {
    number(a.layers);
    if (!a.padded) continue;
    delete a.padded;
    const ind = a.layers.length + 1;
    for (const l of a.layers) l.parent = ind;
    a.layers.push({ ddd: 0, ind, ty: 3, nm: "Precomp offset", sr: 1, ao: 0, bm: 0, ip: 0, op, st: 0,
      ks: { o: st(100), r: st(0), p: st([PAD, PAD, 0]), a: st([0, 0, 0]), s: st([100, 100, 100]) } });
  }
  const lottie = {
    v: "5.7.4", fr: fps, ip: 0, op, w: W, h: H, nm: scene.frame.name, ddd: 0,
    meta: { g: VERSION, a: "vividworkspace", d: `figma ${scene.file || "?"} node ${scene.frame.id}` },
    assets, layers, markers: [],
  };
  const comps = new Map(assets.filter((a) => a.layers).map((a) => [a.id, a]));
  const countLayers = (ls) => ls.reduce((t, l) => t + 1 + (l.ty === 0 ? countLayers(comps.get(l.refId).layers) : 0), 0);
  return { lottie, report: { frame: scene.frame.name, fps, durationS: duration, frames: op, layers: countLayers(layers), precomps: comps.size, images: imageAssets.size, notes } };
}

function imageSize(b) {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), mime: "image/png" };
  if (b.length > 10 && b.toString("ascii", 0, 3) === "GIF") return { w: b.readUInt16LE(6), h: b.readUInt16LE(8), mime: "image/gif" };
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const mk = b[i + 1], len = b.readUInt16BE(i + 2);
      if (mk >= 0xc0 && mk <= 0xcf && mk !== 0xc4 && mk !== 0xc8 && mk !== 0xcc) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5), mime: "image/jpeg" };
      i += 2 + len;
    }
  }
  return null;
}

// ---------- CLI ----------
function main(argv) {
  const args = argv.slice(2);
  const get = (flag) => { const i = args.indexOf(flag); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
  const out = get("-o");
  const fps = get("--fps");
  const duration = get("--duration");
  const assetsDir = get("--assets");
  const input = args[0];
  if (!input) { console.error("usage: node scripts/lottie/scene2lottie.mjs <scene.json> [-o out.json] [--fps 30] [--duration s] [--assets dir]"); process.exit(2); }
  const scene = JSON.parse(fs.readFileSync(input, "utf8"));
  const outPath = out || input.replace(/\.scene\.json$/i, ".json");
  if (path.resolve(outPath) === path.resolve(input)) { console.error("output would overwrite the scene file; pass -o"); process.exit(2); }
  try {
    const { lottie, report } = convert(scene, { fps: fps ? +fps : undefined, duration: duration ? +duration : undefined,
      assetsDir: assetsDir || input.replace(/\.scene\.json$/i, ".assets") });
    fs.writeFileSync(outPath, JSON.stringify(lottie));
    console.log(JSON.stringify({ ok: true, out: outPath, bytes: fs.statSync(outPath).size, ...report }, null, 2));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv);
