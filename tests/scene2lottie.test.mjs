// Unit tests for scripts/lottie/scene2lottie.mjs. Usage: node tests/scene2lottie.test.mjs
import assert from "node:assert/strict";
import { convert, parseSvgPath } from "../scripts/lottie/scene2lottie.mjs";

const frame = { id: "1:1", name: "[B] S99_Test", type: "FRAME", depth: 0, parent: null, m: [1, 0, 0, 0, 1, 0], w: 1920, h: 1080, o: 1, clip: true,
  fills: [{ type: "SOLID", c: [0, 0, 0, 1] }], r: 0 };
const scene = (nodes, extra = {}) => ({ format: "vivid-scene", version: 1, file: "x", frame: { id: "1:1", name: frame.name, w: 1920, h: 1080 }, duration: 2, nodes: [frame, ...nodes], ...extra });
const ease = (type, bezier) => (bezier ? { type, bezier } : { type });
let n = 0;
const test = (name, fn) => { fn(); n++; console.log("ok -", name); };

test("background, comp size, frames", () => {
  const { lottie } = convert(scene([]));
  assert.equal(lottie.w, 1920); assert.equal(lottie.op, 60); assert.equal(lottie.fr, 30);
  assert.equal(lottie.layers.at(-1).nm, "Background");
});

test("rect: centre anchor, Figma easing moves to the starting keyframe, translation adds to base", () => {
  const rect = { id: "2:1", name: "Box", type: "RECTANGLE", depth: 1, parent: "1:1", m: [1, 0, 100, 0, 1, 200], w: 120, h: 60, o: 1,
    fills: [{ type: "SOLID", c: [1, 0, 0, 0.5] }], r: 16,
    tracks: { TRANSLATION_Y: [[0.5, "FLOAT", -90, ease("CUSTOM_CUBIC_BEZIER", [0.5, 0, 0.5, 1])], [1, "FLOAT", 0, ease("EASE_OUT")]],
      OPACITY: [[0.5, "FLOAT", 0, null], [1, "FLOAT", 1, ease("HOLD")]] } };
  const { lottie } = convert(scene([rect]));
  const l = lottie.layers.find((x) => x.nm === "Box");
  assert.deepEqual(l.ks.a.k, [60, 30, 0]);
  assert.equal(l.ks.p.x.k, 160);
  const ky = l.ks.p.y.k;
  assert.equal(ky[0].t, 15); assert.deepEqual(ky[0].s, [140]); assert.deepEqual(ky[1].s, [230]);
  assert.deepEqual(ky[0].o, { x: [0], y: [0] }); assert.deepEqual(ky[0].i, { x: [0.58], y: [1] }); // EASE_OUT of keyframe 2
  assert.equal(l.ks.o.k[0].h, 1);
  const fl = l.shapes[0].it.find((i) => i.ty === "fl");
  assert.deepEqual(fl.c.k, [1, 0, 0, 1]); assert.equal(fl.o.k, 50);
});

test("rotation sign and scale multiply", () => {
  const c = Math.cos(Math.PI / 6), s = Math.sin(Math.PI / 6);
  const rect = { id: "2:2", name: "Rot", type: "RECTANGLE", depth: 1, parent: "1:1", m: [c, -s, 0, s, c, 0], w: 10, h: 10, o: 1, fills: [], r: 0,
    tracks: { ROTATION: [[0, "FLOAT", 0, null], [1, "FLOAT", 90, ease("LINEAR")]], SCALE: [[0, "VECTOR", { x: 1, y: 1 }, null], [1, "VECTOR", { x: 2, y: 0.5 }, ease("EASE_IN")]] } };
  const l = convert(scene([rect])).lottie.layers.find((x) => x.nm === "Rot");
  assert.ok(Math.abs(l.ks.r.k[0].s[0] - 30) < 1e-3);
  assert.ok(Math.abs(l.ks.r.k[1].s[0] - (30 - 90)) < 1e-3);
  assert.deepEqual(l.ks.s.k[1].s, [200, 50, 100]);
});

test("clipping frame becomes a masked precomp in shot space", () => {
  const row = { id: "3:1", name: "Row", type: "FRAME", depth: 1, parent: "1:1", m: [1, 0, 400, 0, 1, 500], w: 300, h: 100, o: 1, clip: true, fills: [], r: 0 };
  const child = { id: "3:2", name: "Chip", type: "ELLIPSE", depth: 2, parent: "3:1", m: [1, 0, 400, 0, 1, 500], w: 100, h: 100, o: 0.5, fills: [{ type: "SOLID", c: [0, 1, 0, 1] }] };
  const { lottie } = convert(scene([row, child]));
  const pre = lottie.layers.find((x) => x.nm === "Row");
  assert.equal(pre.ty, 0); assert.equal(pre.hasMask, true);
  assert.deepEqual(pre.ks.a.k, [550, 550, 0]); assert.deepEqual(pre.ks.p.x.k, 550);
  const v = pre.masksProperties[0].pt.k.v;
  assert.deepEqual(v[0], [400, 500]); assert.deepEqual(v[4], [700, 600]);
  const inner = lottie.assets.find((a) => a.id === pre.refId).layers;
  assert.equal(inner[0].nm, "Chip"); assert.equal(inner[0].ks.o.k, 50);
});

test("flattened group multiplies opacity; inside stroke is inset", () => {
  const g = { id: "4:1", name: "Grp", type: "GROUP", depth: 1, parent: "1:1", m: [1, 0, 0, 0, 1, 0], w: 50, h: 50, o: 0.5 };
  const r = { id: "4:2", name: "Outline", type: "RECTANGLE", depth: 2, parent: "4:1", m: [1, 0, 0, 0, 1, 0], w: 50, h: 50, o: 0.8,
    fills: [{ type: "SOLID", c: [1, 1, 1, 1] }], strokes: [{ type: "SOLID", c: [1, 0, 0, 1] }], sw: 4, sa: "INSIDE", r: 0 };
  const l = convert(scene([g, r])).lottie.layers.find((x) => x.nm === "Outline");
  assert.equal(l.ks.o.k, 40);
  assert.equal(l.shapes[0].nm, "Stroke");
  assert.deepEqual(l.shapes[0].it[0].ks.k.v[0], [2, 2]);
});

test("vector path with trim, Figma 0..1 -> Lottie 0..100", () => {
  const v = { id: "5:1", name: "Edge", type: "VECTOR", depth: 1, parent: "1:1", m: [1, 0, 10, 0, 1, 10], w: 100, h: 50, o: 1, fills: [],
    strokes: [{ type: "SOLID", c: [1, 1, 1, 1] }], sw: 6, sa: "CENTER", cap: "ROUND", join: "MITER", paths: [{ wind: "NONZERO", d: "M 100 0 L 0 50" }],
    tracks: { PATH_TRIM_END: [[0, "FLOAT", 0, null], [1, "FLOAT", 1, ease("EASE_OUT")]] } };
  const l = convert(scene([v])).lottie.layers.find((x) => x.nm === "Edge");
  const it = l.shapes[0].it;
  assert.deepEqual(it.map((i) => i.ty), ["sh", "tm", "st", "tr"]);
  assert.equal(it[0].ks.k.c, false);
  assert.deepEqual(it[1].e.k[1].s, [100]); assert.equal(it[2].lc, 2);
});

test("text becomes glyph outlines (no fonts needed)", () => {
  const t = { id: "6:1", name: "Label", type: "TEXT", depth: 1, parent: "1:1", m: [1, 0, 0, 0, 1, 0], w: 120, h: 68, o: 1, fills: [{ type: "SOLID", c: [1, 1, 1, 1] }],
    text: { chars: "AB", family: "Inter", style: "Semi Bold", size: 56, alignH: "CENTER", alignV: "TOP", lineHeight: { unit: "AUTO" }, letterSpacing: { unit: "PERCENT", value: 0 }, textCase: "ORIGINAL", autoResize: "HEIGHT" } };
  const l = convert(scene([t])).lottie.layers.find((x) => x.nm === "Label");
  const glyphs = l.shapes[0].it.filter((i) => i.ty === "sh");
  assert.ok(glyphs.length >= 3); // A (2 contours) + B (3)
  const xs = glyphs.flatMap((g) => g.ks.k.v.map((p) => p[0]));
  assert.ok(Math.min(...xs) > 20 && Math.max(...xs) < 100, "centred in the 120 px box");
});

test("unsupported things are hard errors, all listed", () => {
  const bad = [
    { id: "7:1", name: "Blurry", type: "RECTANGLE", depth: 1, parent: "1:1", m: [1, 0, 0, 0, 1, 0], w: 10, h: 10, o: 1, fills: [{ type: "GRADIENT_ANGULAR" }], effects: ["BACKGROUND_BLUR"], r: 0 },
    { id: "7:2", name: "Springy", type: "RECTANGLE", depth: 1, parent: "1:1", m: [1, 0, 0, 0, 1, 0], w: 10, h: 10, o: 1, fills: [], r: 0,
      tracks: { OPACITY: [[0, "FLOAT", 0, null], [1, "FLOAT", 1, { type: "SPRING", spring: {} }]], FILLS: { indexed: true } } },
  ];
  assert.throws(() => convert(scene(bad)), (e) => e.errors.length === 4 && /spring/i.test(e.message) && /GRADIENT_ANGULAR/.test(e.message));
  assert.throws(() => convert(scene([], { duration: null })), /duration/);
});

test("svg path parser: relative, H/V, Q", () => {
  const c = parseSvgPath("M10 10 h5 v5 l-5 0 Q 0 0 10 10 Z");
  assert.deepEqual(c.map((x) => x.op), ["M", "L", "L", "L", "Q", "Z"]);
  assert.deepEqual(c[2].pts, [15, 15]);
});

console.log(`\n${n} tests passed`);
