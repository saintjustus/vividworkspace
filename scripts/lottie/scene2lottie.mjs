#!/usr/bin/env node
// scene2lottie v1: converts a vivid scene dump (figma/scene-dump.js) into Lottie JSON (bodymovin 5.7).
//
//   node scripts/lottie/scene2lottie.mjs <JOB_S##_Name_v###.scene.json> [-o out.json] [--fps 30]
//
// Output needs no fonts or images: text becomes vector glyph outlines (Inter 3.19 via fontkit).
// Anything v1 can't reproduce exactly is a hard error, never a silent drop. The V3 checker
// (scripts/lottie/v3check.mjs) then compares the result against Figma's own render frame by frame.
//
// Mapping notes
// - Figma painting order is depth-first, later children on top. Lottie lists the top layer first.
// - Each leaf becomes a shape layer drawn in its own local box, with anchor at the box centre and the
//   static absoluteTransform (relative to the shot frame) as position/rotation/scale.
// - A container (frame/group) becomes a precomp when it clips, is animated, or has group opacity over
//   several layers. The precomp shares the shot's coordinate space; its layer transform is identity at
//   rest (anchor = position = container centre), so container keyframes move the whole group, and its
//   clip is a layer mask. Other containers are flattened and their opacity multiplied into children.
// - Keyframe easing in Figma belongs to the segment that ENDS at that keyframe; in Lottie the curve
//   lives on the keyframe that STARTS the segment (o = out of start, i = into end).
// - Figma TRANSLATION_* and ROTATION add to the base value, SCALE multiplies, OPACITY,
//   CORNER_RADIUS and PATH_TRIM_* replace it. Figma rotation is counter-clockwise, Lottie clockwise.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as fontkitNs from "fontkit";

const fontkit = fontkitNs.default || fontkitNs;
const require = createRequire(import.meta.url);
export const VERSION = "scene2lottie 1.0";

const EASING = {
  LINEAR: [0, 0, 1, 1],
  EASE_IN: [0.42, 0, 1, 1],
  EASE_OUT: [0, 0, 0.58, 1],
  EASE_IN_AND_OUT: [0.42, 0, 0.58, 1],
  EASE_IN_BACK: [0.3, -0.05, 0.7, -0.5],
  EASE_OUT_BACK: [0.45, 1.45, 0.8, 1],
  EASE_IN_AND_OUT_BACK: [0.7, -0.4, 0.4, 1.4],
};
const KAPPA = 0.5522847498;
const CONTAINERS = new Set(["FRAME", "GROUP", "COMPONENT", "COMPONENT_SET", "INSTANCE", "SECTION"]);
const SUPPORTED_TRACKS = new Set([
  "OPACITY", "TRANSLATION_X", "TRANSLATION_Y", "TRANSLATION_XY", "ROTATION", "SCALE",
  "CORNER_RADIUS", "PATH_TRIM_START", "PATH_TRIM_END", "PATH_TRIM_OFFSET",
]);

const r4 = (v) => Math.round(v * 10000) / 10000;
const st = (k) => ({ a: 0, k });

// ---------- fonts ----------
// Figma renders "Inter" with Inter 3.19 (upm 2816). Measured on VALTEST S02: 3.19 matches Figma's text
// extents to the pixel; Inter 4.x (Google Fonts / @fontsource) is 1-2 px off at 80 px and has different
// glyph shapes. So v1 bundles inter-ui@3.19.3. If Figma upgrades its Inter, V3 will flag the text tiles.
const STYLE_FILE = { thin: "Thin", "extra light": "ExtraLight", extralight: "ExtraLight", light: "Light", regular: "Regular",
  medium: "Medium", "semi bold": "SemiBold", semibold: "SemiBold", bold: "Bold", "extra bold": "ExtraBold",
  extrabold: "ExtraBold", black: "Black" };
const fontCache = new Map();
function fontFor(family, style) {
  if (family !== "Inter") throw new Error(`font family '${family}' isn't bundled (v1 ships Inter only)`);
  let s = String(style).toLowerCase();
  const italic = s.includes("italic");
  s = s.replace("italic", "").trim() || "regular";
  const base = STYLE_FILE[s];
  if (!base) throw new Error(`font style '${style}' not recognised`);
  const name = italic ? (base === "Regular" ? "Italic" : base + "Italic") : base;
  const file = path.join(path.dirname(require.resolve("inter-ui/package.json")), "Inter (web)", `Inter-${name}.woff`);
  if (!fontCache.has(file)) fontCache.set(file, fontkit.openSync(file));
  return fontCache.get(file);
}

// ---------- geometry helpers ----------
function contour() { return { c: true, v: [], i: [], o: [] }; }
function applyM(m, x, y) { return [m[0] * x + m[1] * y + m[2], m[3] * x + m[4] * y + m[5]]; }
function applyLin(m, x, y) { return [m[0] * x + m[1] * y, m[3] * x + m[4] * y]; }
function transformShape(shape, m) {
  return { c: shape.c, v: shape.v.map(([x, y]) => applyM(m, x, y).map(r4)),
    i: shape.i.map(([x, y]) => applyLin(m, x, y).map(r4)), o: shape.o.map(([x, y]) => applyLin(m, x, y).map(r4)) };
}
function roundRectShape(w, h, radii, inset = 0) {
  const W = w - 2 * inset, H = h - 2 * inset;
  const cl = (r) => Math.max(0, Math.min(r - inset, W / 2, H / 2));
  const [tl, tr, br, bl] = radii.map(cl);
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

// SVG path data (Figma vectorPaths / fillGeometry) -> commands.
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
    throw new Error(`SVG path command '${op}' not supported in v1`);
  }
  return cmds;
}

// ---------- keyframes ----------
function bezierOf(e, where) {
  if (!e) return EASING.LINEAR;
  if (e.type === "HOLD") return "HOLD";
  if (e.bezier) return e.bezier;
  if (EASING[e.type]) return EASING[e.type];
  throw new Error(`${where}: easing '${e.type}' isn't supported in v1 (springs: change to a bezier/preset curve)`);
}
function animate(track, fps, toArr, where) {
  const k = track.map(([t, , val], j) => {
    const s = toArr(val);
    const kf = { t: r4(t * fps), s };
    if (j < track.length - 1) {
      const b = bezierOf(track[j + 1][3], where);
      if (b === "HOLD") kf.h = 1;
      else { const n = s.length; kf.o = { x: Array(n).fill(b[0]), y: Array(n).fill(b[1]) }; kf.i = { x: Array(n).fill(b[2]), y: Array(n).fill(b[3]) }; }
    }
    return kf;
  });
  return { a: 1, k };
}
const scalarOf = (v, where) => { if (typeof v !== "number") throw new Error(`${where}: expected a number keyframe value`); return v; };
const vecOf = (v, where) => (typeof v === "number" ? { x: v, y: v } : v && typeof v === "object" ? v : (() => { throw new Error(`${where}: bad vector value`); })());

// ---------- converter ----------
export function convert(scene, opts = {}) {
  if (!scene || scene.format !== "vivid-scene" || scene.version !== 1) throw new Error("not a vivid-scene v1 file");
  const fps = opts.fps || 30;
  const W = scene.frame.w, H = scene.frame.h;
  const duration = opts.duration || scene.duration;
  if (!duration) throw new Error("scene has no timeline duration (set one in Figma or pass --duration)");
  const op = Math.round(duration * fps);
  const errors = [], notes = [];
  const byId = new Map(scene.nodes.map((n) => [n.id, n]));
  const kids = new Map();
  for (const n of scene.nodes) if (n.parent) { if (!kids.has(n.parent)) kids.set(n.parent, []); kids.get(n.parent).push(n); }
  const root = byId.get(scene.frame.id);
  const assets = [];
  let compCounter = 0;
  const err = (n, msg) => errors.push(`${n.name} (${n.id}): ${msg}`);

  const isContainer = (n) => CONTAINERS.has(n.type) && (kids.get(n.id) || []).length > 0;
  const visualCount = (n) => (kids.get(n.id) || []).reduce((t, c) => t + (isContainer(c) ? visualCount(c) + (hasPaint(c) ? 1 : 0) : 1), 0);
  const hasPaint = (n) => (n.fills && n.fills.length) || (n.strokes && n.strokes.length);

  function checkCommon(n) {
    if (n.effects) err(n, `effects (${n.effects.join(", ")}) aren't supported by exporter v1`);
    if (n.blend) err(n, `blend mode ${n.blend} isn't supported by exporter v1`);
    if (n.isMask) err(n, "mask layers aren't supported by exporter v1");
    if (n.animationStyles) err(n, "animation styles aren't supported by exporter v1 (use manual keyframes)");
    for (const f of Object.keys(n.tracks || {})) {
      const t = n.tracks[f];
      if (f === "__error") err(n, "couldn't read keyframes: " + t);
      else if (!Array.isArray(t)) err(n, `keyframe track ${f} (indexed paint/effect track) isn't supported by exporter v1`);
      else if (!SUPPORTED_TRACKS.has(f)) err(n, `keyframe track ${f} isn't supported by exporter v1`);
    }
    const [a, c, , b, d] = n.m;
    if (Math.abs(a * c + b * d) > 1e-3) err(n, "skewed transform isn't supported");
  }

  function paintItems(n, list, kind) {
    const out = [];
    for (const p of [...(list || [])].reverse()) { // first item in a Lottie group draws on top
      if (p.type !== "SOLID") { err(n, `${kind} paint ${p.type} isn't supported by exporter v1 (solid only)`); continue; }
      const [r, g, b, a] = p.c;
      if (kind === "fill") out.push({ ty: "fl", nm: "Fill", c: st([r, g, b, 1]), o: st(r4(a * 100)), r: 1 });
      else {
        const cap = { NONE: 1, ROUND: 2, SQUARE: 3 }[n.cap || "NONE"];
        const join = { MITER: 1, ROUND: 2, BEVEL: 3 }[n.join || "MITER"];
        if (!cap) err(n, `stroke cap ${n.cap} isn't supported`);
        if (!join) err(n, `stroke join ${n.join} isn't supported`);
        if (n.sw === "MIXED") err(n, "mixed stroke weights aren't supported");
        const s = { ty: "st", nm: "Stroke", c: st([r, g, b, 1]), o: st(r4(a * 100)), w: st(n.sw), lc: cap || 1, lj: join || 1, ml: 4 };
        if (n.dash) s.d = n.dash.flatMap((v, i) => [{ n: i % 2 ? "g" : "d", nm: i % 2 ? "gap" : "dash", v: st(v) }]).concat([{ n: "o", nm: "offset", v: st(0) }]);
        out.push(s);
      }
    }
    return out;
  }
  const groupTr = () => ({ ty: "tr", p: st([0, 0]), a: st([0, 0]), s: st([100, 100]), r: st(0), o: st(100), sk: st(0), sa: st(0) });
  const group = (nm, items) => ({ ty: "gr", nm, it: [...items, groupTr()] });
  const sh = (shape, nm = "Path") => ({ ty: "sh", nm, ks: st(shape) });

  function trimItem(n) {
    const t = n.tracks || {};
    if (!t.PATH_TRIM_START && !t.PATH_TRIM_END && !t.PATH_TRIM_OFFSET) return null;
    const pct = (f, dflt) => (t[f] ? animate(t[f], fps, (v) => [r4(scalarOf(v, n.name) * 100)], n.name) : st(dflt));
    const off = t.PATH_TRIM_OFFSET ? animate(t.PATH_TRIM_OFFSET, fps, (v) => [r4(scalarOf(v, n.name) * 360)], n.name) : st(0);
    return { ty: "tm", nm: "Trim", s: pct("PATH_TRIM_START", 0), e: pct("PATH_TRIM_END", 100), o: off, m: 1 };
  }

  function textShapes(n) {
    const t = n.text;
    for (const k of ["family", "style", "size", "lineHeight", "letterSpacing", "textCase"]) if (t[k] === "MIXED") { err(n, `mixed ${k} in one text layer isn't supported (split it into layers)`); return []; }
    let font;
    try { font = fontFor(t.family, t.style); } catch (e) { err(n, e.message); return []; }
    const size = t.size, scale = size / font.unitsPerEm;
    const natural = (font.ascent - font.descent) * scale;
    const lh = t.lineHeight.unit === "PIXELS" ? t.lineHeight.value : t.lineHeight.unit === "PERCENT" ? (t.lineHeight.value / 100) * size : natural;
    const ls = t.letterSpacing.unit === "PIXELS" ? t.letterSpacing.value : (t.letterSpacing.value / 100) * size;
    let chars = t.chars;
    if (t.textCase === "UPPER") chars = chars.toUpperCase();
    else if (t.textCase === "LOWER") chars = chars.toLowerCase();
    else if (t.textCase !== "ORIGINAL" && t.textCase) err(n, `text case ${t.textCase} isn't supported`);
    const measure = (s) => { const r = font.layout(s); return { r, w: r.positions.reduce((a, p) => a + p.xAdvance * scale + ls, 0) }; };
    const lines = [];
    for (const para of chars.split("\n")) {
      if (t.autoResize === "WIDTH_AND_HEIGHT") { lines.push(para); continue; }
      let line = "";
      for (const word of para.split(/(\s+)/)) {
        const tryLine = line + word;
        if (line && measure(tryLine.trimEnd()).w > n.w + 0.5) { lines.push(line.trimEnd()); line = word.trimStart(); }
        else line = tryLine;
      }
      lines.push(line);
    }
    const blockH = lines.length * lh;
    let top = 0;
    if (t.autoResize === "HEIGHT" || t.autoResize === "WIDTH_AND_HEIGHT" || t.alignV === "CENTER") top = (n.h - blockH) / 2;
    else if (t.alignV === "BOTTOM") top = n.h - blockH;
    const cmds = [];
    lines.forEach((line, li) => {
      const { r, w } = measure(line);
      let x = t.alignH === "CENTER" ? (n.w - w) / 2 : t.alignH === "RIGHT" ? n.w - w : 0;
      if (t.alignH === "JUSTIFIED" && lines.length > 1) notes.push(`${n.name}: justified text drawn left-aligned`);
      const base = top + li * lh + (lh - natural) / 2 + font.ascent * scale;
      r.glyphs.forEach((g, gi) => {
        const pos = r.positions[gi];
        if (g.id === 0 && line[gi] && !/\s/.test(line[gi])) err(n, `glyph for '${line[gi]}' is missing from the bundled font subset`);
        const gx = x + pos.xOffset * scale, gy = base - pos.yOffset * scale;
        for (const c of g.path.commands) {
          const a = c.args, P = (i) => [gx + a[i] * scale, gy - a[i + 1] * scale];
          if (c.command === "moveTo") cmds.push({ op: "M", pts: P(0) });
          else if (c.command === "lineTo") cmds.push({ op: "L", pts: P(0) });
          else if (c.command === "bezierCurveTo") cmds.push({ op: "C", pts: [...P(0), ...P(2), ...P(4)] });
          else if (c.command === "quadraticCurveTo") cmds.push({ op: "Q", pts: [...P(0), ...P(2)] });
          else if (c.command === "closePath") cmds.push({ op: "Z", pts: [] });
        }
        x += pos.xAdvance * scale + ls;
      });
    });
    if (n.strokes && n.strokes.length) err(n, "text strokes aren't supported by exporter v1");
    const shapes = commandsToShapes(cmds).map((s, i) => sh(s, "Glyph " + (i + 1)));
    return [group("Text", [...shapes, ...paintItems(n, n.fills, "fill")])];
  }

  function leafShapes(n, { local = true } = {}) {
    const fills = paintItems(n, n.fills, "fill"), strokes = paintItems(n, n.strokes, "stroke");
    const trim = trimItem(n);
    const radii = n.r === undefined ? [0, 0, 0, 0] : Array.isArray(n.r) ? n.r : [n.r, n.r, n.r, n.r];
    const sa = n.sa || "CENTER";
    const inset = !strokes.length ? 0 : sa === "INSIDE" ? n.sw / 2 : sa === "OUTSIDE" ? -n.sw / 2 : 0;
    const geomFor = (ins) => {
      if (n.type === "ELLIPSE") {
        return { ty: "el", nm: "Ellipse", p: st([n.w / 2, n.h / 2]), s: st([n.w - 2 * ins, n.h - 2 * ins]), d: 1 };
      }
      if (n.tracks && n.tracks.CORNER_RADIUS) {
        if (Array.isArray(n.r)) err(n, "animated corner radius with mixed corners isn't supported");
        return { ty: "rc", nm: "Rect", d: 1, p: st([n.w / 2, n.h / 2]), s: st([n.w - 2 * ins, n.h - 2 * ins]),
          r: animate(n.tracks.CORNER_RADIUS, fps, (v) => [Math.max(0, scalarOf(v, n.name) - ins)], n.name) };
      }
      return sh(roundRectShape(n.w, n.h, radii, ins), "Rect");
    };
    if (n.type === "TEXT") return textShapes(n);
    if (n.type === "RECTANGLE" || n.type === "ELLIPSE" || CONTAINERS.has(n.type)) {
      if (n.type === "ELLIPSE" && n.arc) err(n, "partial ellipse arcs aren't supported");
      if (!inset) return [group(n.name, [geomFor(0), ...(trim ? [trim] : []), ...strokes, ...fills])];
      const out = [];
      if (strokes.length) out.push(group("Stroke", [geomFor(inset), ...(trim ? [trim] : []), ...strokes]));
      if (fills.length) out.push(group("Fill", [geomFor(0), ...fills]));
      return out;
    }
    if (n.type === "LINE") {
      const s = { c: false, v: [[0, 0], [r4(n.w), 0]], i: [[0, 0], [0, 0]], o: [[0, 0], [0, 0]] };
      return [group(n.name, [sh(s, "Line"), ...(trim ? [trim] : []), ...strokes])];
    }
    if (n.paths && n.paths.length) {
      if (strokes.length && sa !== "CENTER") err(n, `vector stroke align ${sa} isn't supported (use Center)`);
      const out = [];
      for (const p of n.paths) {
        let shapes;
        try { shapes = commandsToShapes(parseSvgPath(p.d)); } catch (e) { err(n, e.message); continue; }
        const rule = p.wind === "EVENODD" ? 2 : 1;
        out.push(group(n.name, [...shapes.map((s) => sh(s)), ...(trim ? [trim] : []), ...strokes, ...fills.map((f) => ({ ...f, r: rule }))]));
      }
      return out.reverse();
    }
    err(n, `${n.type} has no vector geometry in the scene dump (flatten it in Figma, Ctrl/Cmd+E)`);
    return [];
  }

  function opacityProp(n, mult) {
    const t = n.tracks || {};
    if (t.OPACITY) return animate(t.OPACITY, fps, (v) => [r4(scalarOf(v, n.name) * 100 * mult)], n.name);
    return st(r4(n.o * 100 * mult));
  }
  function positionProp(n, P) {
    const t = n.tracks || {};
    if (t.TRANSLATION_XY && (t.TRANSLATION_X || t.TRANSLATION_Y)) err(n, "TRANSLATION_XY combined with X/Y tracks");
    const axis = (k, f) => {
      if (t.TRANSLATION_XY) return animate(t.TRANSLATION_XY, fps, (v) => [r4(P[k] + vecOf(v, n.name)[k === 0 ? "x" : "y"])], n.name);
      if (t[f]) return animate(t[f], fps, (v) => [r4(P[k] + scalarOf(v, n.name))], n.name);
      return st(r4(P[k]));
    };
    return { s: true, x: axis(0, "TRANSLATION_X"), y: axis(1, "TRANSLATION_Y") };
  }
  function scaleProp(n, sx, sy) {
    const t = n.tracks || {};
    if (t.SCALE) return animate(t.SCALE, fps, (v) => { const s = vecOf(v, n.name); return [r4(100 * sx * s.x), r4(100 * sy * s.y), 100]; }, n.name);
    return st([r4(100 * sx), r4(100 * sy), 100]);
  }
  function rotationProp(n, base) {
    const t = n.tracks || {};
    if (t.ROTATION) return animate(t.ROTATION, fps, (v) => [r4(base - scalarOf(v, n.name))], n.name);
    return st(r4(base));
  }

  let ind = 0;
  // A layer that can't be built records an error (all errors are reported together) and is left out.
  const safe = (build) => (n, mult) => { try { return build(n, mult); } catch (e) { err(n, e.message); return null; } };
  const shapeLayer = safe(shapeLayerRaw);
  const precompLayer = safe(precompLayerRaw);
  function shapeLayerRaw(n, mult) {
    checkCommon(n);
    const [a, c, e, b, d, f] = n.m;
    const P = [a * n.w / 2 + c * n.h / 2 + e, b * n.w / 2 + d * n.h / 2 + f];
    const sx = Math.hypot(a, b) || 1, sy = (a * d - b * c) / sx, rot = (Math.atan2(b, a) * 180) / Math.PI;
    return {
      ddd: 0, ind: ++ind, ty: 4, nm: n.name, sr: 1, ao: 0, bm: 0, ip: 0, op, st: 0,
      ks: { o: opacityProp(n, mult), r: rotationProp(n, rot), p: positionProp(n, P), a: st([r4(n.w / 2), r4(n.h / 2), 0]), s: scaleProp(n, sx, sy) },
      shapes: leafShapes(n),
    };
  }

  function precompLayerRaw(n, mult) {
    checkCommon(n);
    const [a, c, e, b, d, f] = n.m;
    const P = [a * n.w / 2 + c * n.h / 2 + e, b * n.w / 2 + d * n.h / 2 + f].map(r4);
    if (n.tracks && n.tracks.SCALE && Math.abs(b) > 1e-6) err(n, "SCALE keyframes on a rotated container aren't supported");
    const id = "comp_" + ++compCounter;
    const saveInd = ind; ind = 0;
    const layers = buildComp(n, 1, true);
    ind = saveInd;
    assets.push({ id, nm: n.name, fr: fps, layers });
    const layer = {
      ddd: 0, ind: ++ind, ty: 0, nm: n.name, refId: id, sr: 1, ao: 0, bm: 0, ip: 0, op, st: 0, w: W, h: H,
      ks: { o: opacityProp(n, mult), r: rotationProp(n, 0), p: positionProp(n, P), a: st([P[0], P[1], 0]), s: scaleProp(n, 1, 1) },
    };
    if (n.clip) {
      const radii = n.r === undefined ? [0, 0, 0, 0] : Array.isArray(n.r) ? n.r : [n.r, n.r, n.r, n.r];
      layer.hasMask = true;
      layer.masksProperties = [{ inv: false, mode: "a", nm: "Clip", pt: st(transformShape(roundRectShape(n.w, n.h, radii), n.m)), o: st(100), x: st(0) }];
    }
    return layer;
  }

  // Returns layers top-first for one comp. `mult` is the static opacity carried from flattened ancestors.
  function buildComp(container, mult, ownPaint) {
    const bottomUp = [];
    if (ownPaint && hasPaint(container)) {
      const self = { ...container, tracks: undefined, o: 1 }; // the container's transform/opacity live on its precomp layer
      bottomUp.push(shapeLayer(self, mult * (container === root ? container.o : 1)));
    }
    for (const child of kids.get(container.id) || []) {
      if (child.type === "BOOLEAN_OPERATION" || !isContainer(child)) { bottomUp.push(shapeLayer(child, mult)); continue; }
      const animated = child.tracks && Object.keys(child.tracks).length;
      if (child.clip || animated || (child.o < 1 && visualCount(child) > 1)) bottomUp.push(precompLayer(child, mult));
      else {
        checkCommon(child);
        if (hasPaint(child)) bottomUp.push(shapeLayer({ ...child, tracks: undefined }, mult));
        bottomUp.push(...buildComp(child, mult * child.o, false).reverse());
      }
    }
    return bottomUp.filter(Boolean).reverse();
  }

  checkCommon({ ...root, tracks: undefined, m: [1, 0, 0, 0, 1, 0] });
  if (root.tracks && Object.keys(root.tracks).length) err(root, "keyframes on the shot frame itself aren't supported (animate its children)");
  const rootForPaint = { ...root, m: [1, 0, 0, 0, 1, 0], r: 0, strokes: undefined };
  // The shot frame's own fill is the background; its clip is the comp bounds.
  const layers = [];
  ind = 0;
  const childLayers = buildComp({ ...root, fills: [] }, 1, false);
  layers.push(...childLayers);
  if (rootForPaint.fills && rootForPaint.fills.length) {
    const bg = shapeLayer({ ...rootForPaint, tracks: undefined, name: "Background" }, 1);
    layers.push(bg);
  }
  if (root.strokes && root.strokes.length) notes.push("shot frame stroke ignored");

  if (errors.length) {
    const e = new Error(`scene2lottie: ${errors.length} unsupported item(s):\n - ` + errors.join("\n - "));
    e.errors = errors;
    throw e;
  }
  const lottie = {
    v: "5.7.4", fr: fps, ip: 0, op, w: W, h: H, nm: scene.frame.name, ddd: 0,
    meta: { g: VERSION, a: "vividworkspace", d: `figma ${scene.file || "?"} node ${scene.frame.id}` },
    assets, layers, markers: [],
  };
  const countLayers = (ls) => ls.reduce((t, l) => t + 1 + (l.ty === 0 ? countLayers(assets.find((a) => a.id === l.refId).layers) : 0), 0);
  return { lottie, report: { frame: scene.frame.name, fps, durationS: duration, frames: op, layers: countLayers(layers), precomps: assets.length, notes } };
}

// ---------- CLI ----------
function main(argv) {
  const args = argv.slice(2);
  const get = (flag) => { const i = args.indexOf(flag); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
  const out = get("-o");
  const fps = get("--fps");
  const duration = get("--duration");
  const input = args[0];
  if (!input) { console.error("usage: node scripts/lottie/scene2lottie.mjs <scene.json> [-o out.json] [--fps 30] [--duration s]"); process.exit(2); }
  const scene = JSON.parse(fs.readFileSync(input, "utf8"));
  const outPath = out || input.replace(/\.scene\.json$/i, ".json");
  if (path.resolve(outPath) === path.resolve(input)) { console.error("output would overwrite the scene file; pass -o"); process.exit(2); }
  try {
    const { lottie, report } = convert(scene, { fps: fps ? +fps : undefined, duration: duration ? +duration : undefined });
    fs.writeFileSync(outPath, JSON.stringify(lottie));
    console.log(JSON.stringify({ ok: true, out: outPath, bytes: fs.statSync(outPath).size, ...report }, null, 2));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv);
