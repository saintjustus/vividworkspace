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
  const rect = { id: "2:2", name: "Rot", type: "RECTANGLE", depth: 1, parent: "1:1", m: [c, -s, 0, s, c, 0], w: 10, h: 10, o: 1, fills: [{ type: "SOLID", c: [1, 1, 1, 1] }], r: 0,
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
  // precomps are padded on every side (lottie-web clips a precomp to its size): anchor and mask move by PAD,
  // and the layers inside are parented to an offset null at (PAD, PAD)
  const PAD = (pre.w - lottie.w) / 2;
  assert.ok(PAD > 0); assert.equal(pre.h - lottie.h, 2 * PAD);
  assert.deepEqual(pre.ks.a.k, [550 + PAD, 550 + PAD, 0]); assert.deepEqual(pre.ks.p.x.k, 550);
  const v = pre.masksProperties[0].pt.k.v;
  assert.deepEqual(v[0], [400 + PAD, 500 + PAD]); assert.deepEqual(v[4], [700 + PAD, 600 + PAD]);
  const inner = lottie.assets.find((a) => a.id === pre.refId).layers;
  assert.equal(inner[0].nm, "Chip"); assert.equal(inner[0].ks.o.k, 50);
  const nul = inner[inner.length - 1];
  assert.equal(nul.ty, 3); assert.deepEqual(nul.ks.p.k, [PAD, PAD, 0]);
  assert.ok(inner.slice(0, -1).every((l) => l.parent === nul.ind));
});

test("scaled group with an animated mask: the pivot follows the mask's current centre", () => {
  const lin = ease("LINEAR", [0, 0, 1, 1]);
  const g = { id: "8:1", name: "Card", type: "GROUP", depth: 1, parent: "1:1", m: [1, 0, 100, 0, 1, 0], w: 200, h: 100, o: 1,
    tracks: { SCALE_XY: [[0, "VECTOR", { x: 0.5, y: 0.5 }, lin], [1, "VECTOR", { x: 1, y: 1 }, lin]] } };
  const mk = { id: "8:2", name: "Card_Mask", type: "RECTANGLE", depth: 2, parent: "8:1", m: [1, 0, 100, 0, 1, 0], w: 200, h: 100, o: 1,
    isMask: true, maskType: "ALPHA", fills: [{ type: "SOLID", c: [1, 1, 1, 1] }], r: 0, tracks: { WIDTH: [[0, "FLOAT", 0, lin], [1, "FLOAT", 200, lin]] } };
  const fill = { id: "8:3", name: "Card_Fill", type: "RECTANGLE", depth: 2, parent: "8:1", m: [1, 0, 100, 0, 1, 0], w: 200, h: 100, o: 1,
    fills: [{ type: "SOLID", c: [0, 0, 1, 1] }], r: 0 };
  const { lottie } = convert(scene([g, mk, fill]));
  const pre = lottie.layers.find((x) => x.nm === "Card");
  const at = (prop, f) => prop.k.find((k) => Math.abs(k.t - f) < 1e-6).s[0];
  // t = 0.5 s (frame 15): s = 0.75, mask width 100 -> centre x 150; static centre 200 -> 200 + (150 - 200) * 0.25
  assert.ok(Math.abs(at(pre.ks.p.x, 15) - 187.5) < 1e-3);
  assert.ok(Math.abs(at(pre.ks.p.y, 15) - 50) < 1e-3); // height doesn't move: centre y stays 50
  assert.ok(Math.abs(at(pre.ks.p.x, 30) - 200) < 1e-3); // full size, full scale: back to the static pose
});

test("a one-keyframe track is a constant, not an animated property", () => {
  const r = { id: "9:1", name: "One", type: "RECTANGLE", depth: 1, parent: "1:1", m: [1, 0, 100, 0, 1, 200], w: 40, h: 20, o: 1,
    fills: [{ type: "SOLID", c: [1, 1, 1, 1] }], r: 0, tracks: { TRANSLATION_Y: [[2.75, "FLOAT", 0, { type: "LINEAR", bezier: [0, 0, 1, 1] }]] } };
  const { lottie } = convert(scene([r]));
  const l = lottie.layers.find((x) => x.nm === "One");
  assert.equal(l.ks.p.y.a, 0); assert.equal(l.ks.p.y.k, 210);
});

test("flattened group multiplies opacity; inside stroke is inset", () => {
  const g = { id: "4:1", name: "Grp", type: "GROUP", depth: 1, parent: "1:1", m: [1, 0, 0, 0, 1, 0], w: 50, h: 50, o: 0.5 };
  const r = { id: "4:2", name: "Outline", type: "RECTANGLE", depth: 2, parent: "4:1", m: [1, 0, 0, 0, 1, 0], w: 50, h: 50, o: 0.8,
    fills: [{ type: "SOLID", c: [1, 1, 1, 1] }], strokes: [{ type: "SOLID", c: [1, 0, 0, 1] }], sw: 4, sa: "INSIDE", r: 0 };
  const l = convert(scene([g, r])).lottie.layers.find((x) => x.nm === "Outline");
  assert.equal(l.ks.o.k, 40);
  assert.match(l.shapes[0].nm, /^stroke/i);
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

test("centred letter-spaced text: the spacing after the last glyph doesn't shift the line", () => {
  const mk = (pct) => ({ id: "6:2", name: "Tier", type: "TEXT", depth: 1, parent: "1:1", m: [1, 0, 0, 0, 1, 0], w: 300, h: 24, o: 1, fills: [{ type: "SOLID", c: [1, 1, 1, 1] }],
    text: { chars: "II", family: "Inter", style: "Semi Bold", size: 20, alignH: "CENTER", alignV: "TOP", lineHeight: { unit: "AUTO" }, letterSpacing: { unit: "PERCENT", value: pct }, textCase: "ORIGINAL", autoResize: "HEIGHT" } });
  const centre = (pct) => {
    const xs = convert(scene([mk(pct)])).lottie.layers.find((x) => x.nm === "Tier").shapes[0].it.filter((i) => i.ty === "sh").flatMap((g) => g.ks.k.v.map((p) => p[0]));
    return (Math.min(...xs) + Math.max(...xs)) / 2;
  };
  // Two identical glyphs: the ink stays centred on the box whatever the tracking.
  assert.ok(Math.abs(centre(0) - 150) < 0.5 && Math.abs(centre(40) - 150) < 0.5, `${centre(0)} ${centre(40)}`);
});

test("unsupported things are hard errors, all listed", () => {
  const bad = [
    { id: "7:1", name: "Glassy", type: "RECTANGLE", depth: 1, parent: "1:1", m: [1, 0, 0, 0, 1, 0], w: 10, h: 10, o: 1, fills: [{ type: "GRADIENT_ANGULAR", tf: [1, 0, 0, 0, 1, 0], stops: [] }],
      effects: [{ type: "BACKGROUND_BLUR", radius: 4 }], r: 0 },
    { id: "7:2", name: "Counter", type: "RECTANGLE", depth: 1, parent: "1:1", m: [1, 0, 0, 0, 1, 0], w: 10, h: 10, o: 1, fills: [], r: 0, blend: "LINEAR_BURN",
      tracks: { OPACITY: [[0, "FLOAT", 0, null], [1, "FLOAT", 1, { type: "GENTLE" }]], CHARACTERS: [[0, "STRING", "1", null]], FILLS: { indexed: true } } },
  ];
  assert.throws(() => convert(scene(bad)), (e) => e.errors.length === 5 && /GRADIENT_ANGULAR/.test(e.message) && /BACKGROUND_BLUR/.test(e.message)
    && /CHARACTERS/.test(e.message) && /scene-dump.js v2/.test(e.message) && /LINEAR_BURN/.test(e.message) && !/spring|GENTLE/i.test(e.message));
  assert.throws(() => convert(scene([], { duration: null })), /duration/);
});

test("spring easing is sampled every frame and settles on the end value", () => {
  const rect = { id: "8:1", name: "Spring", type: "RECTANGLE", depth: 1, parent: "1:1", m: [1, 0, 0, 0, 1, 0], w: 10, h: 10, o: 1, fills: [{ type: "SOLID", c: [1, 1, 1, 1] }], r: 0,
    tracks: { TRANSLATION_X: [[0, "FLOAT", 0, null], [1, "FLOAT", 100, { type: "BOUNCY" }]] } };
  const k = convert(scene([rect])).lottie.layers.find((x) => x.nm === "Spring").ks.p.x.k;
  assert.ok(k.length >= 30, "one keyframe per frame over the 1 s segment");
  const vals = k.map((x) => x.s[0] - 5);
  assert.ok(Math.max(...vals) > 100, "bouncy spring overshoots");
  assert.ok(Math.abs(vals.at(-1) - 100) < 1e-6);
});

test("linear gradient, layer blur, blend mode and drop shadow", () => {
  const rect = { id: "9:1", name: "Card", type: "RECTANGLE", depth: 1, parent: "1:1", m: [1, 0, 100, 0, 1, 100], w: 200, h: 100, o: 1, r: 0, blend: "SCREEN",
    fills: [{ type: "GRADIENT_LINEAR", tf: [1, 0, 0, 0, 1, 0], stops: [[0, 1, 0, 0, 1], [1, 0, 0, 1, 1]] }],
    effects: [{ type: "LAYER_BLUR", radius: 6 }, { type: "DROP_SHADOW", radius: 8, c: [0, 0, 0, 0.5], off: [0, 4] }] };
  const { lottie } = convert(scene([rect]));
  const group = lottie.layers.find((x) => x.nm === "Card + shadow");
  assert.equal(group.ty, 0); assert.equal(group.bm, 2, "the blend mode applies to the layer and its shadow together");
  const [card, shadow] = lottie.assets.find((a) => a.id === group.refId).layers;
  assert.equal(card.nm, "Card"); assert.deepEqual(card.ef.map((e) => e.ty), [29]);
  assert.ok(/"ty":"gf"/.test(JSON.stringify(card.shapes)), "gradient fill item");
  assert.deepEqual(shadow.ef.map((e) => e.ty), [21, 29], "shadow below the card = fill + blur effects");
});

test("solid colour keyframes on fills[0] animate the fill colour", () => {
  const rect = { id: "10:1", name: "Flash", type: "RECTANGLE", depth: 1, parent: "1:1", m: [1, 0, 0, 0, 1, 0], w: 10, h: 10, o: 1, r: 0,
    fills: [{ type: "SOLID", c: [1, 0, 0, 1] }],
    tracks: { "fills[0]": [[0, "COLOR", [1, 0, 0, 1], null], [1, "COLOR", [0, 0, 1, 1], { type: "LINEAR" }]] } };
  const l = convert(scene([rect])).lottie.layers.find((x) => x.nm === "Flash");
  const fl = JSON.parse(JSON.stringify(l)).shapes.flatMap((g) => g.it || []).find((i) => i.ty === "fl");
  assert.equal(fl.c.a, 1);
  assert.deepEqual(fl.c.k.at(-1).s.slice(0, 3), [0, 0, 1]);
});

test("opacity animation style compiles to keyframes in its window", () => {
  const rect = { id: "11:1", name: "Fade", type: "RECTANGLE", depth: 1, parent: "1:1", m: [1, 0, 0, 0, 1, 0], w: 10, h: 10, o: 1, r: 0, fills: [{ type: "SOLID", c: [1, 1, 1, 1] }],
    animationStyles: [{ name: "motion.preset_name.opacity", type: "FIGMA", duration: 0.5, offset: 0.5, props: { type: "fadeIn", amount: 0, easing: { type: "LINEAR" } } }] };
  const o = convert(scene([rect])).lottie.layers.find((x) => x.nm === "Fade").ks.o.k;
  assert.equal(o[0].t, 15); assert.deepEqual(o[0].s, [0]); assert.deepEqual(o.at(-1).s, [100]); assert.equal(o.at(-1).t, 30);
});

test("alpha mask becomes a track matte", () => {
  const mask = { id: "12:1", name: "Window", type: "ELLIPSE", depth: 1, parent: "1:1", m: [1, 0, 0, 0, 1, 0], w: 100, h: 100, o: 1, isMask: true, maskType: "ALPHA", fills: [{ type: "SOLID", c: [1, 1, 1, 1] }] };
  const img = { id: "12:2", name: "Behind", type: "RECTANGLE", depth: 1, parent: "1:1", m: [1, 0, 0, 0, 1, 0], w: 200, h: 200, o: 1, r: 0, fills: [{ type: "SOLID", c: [0, 1, 0, 1] }] };
  const { lottie } = convert(scene([mask, img]));
  const matte = lottie.layers.find((x) => x.td === 1), content = lottie.layers.find((x) => x.tt === 1);
  assert.ok(matte && content);
  assert.equal(lottie.layers.indexOf(matte) + 1, lottie.layers.indexOf(content), "matte sits directly above its content");
});

test("line stroke sits on the -y side of the node, as Figma draws it", () => {
  const line = { id: "13:1", name: "Rule", type: "LINE", depth: 1, parent: "1:1", m: [1, 0, 0, 0, 1, 500], w: 800, h: 0, o: 1, fills: [],
    strokes: [{ type: "SOLID", c: [0, 0.5, 1, 1] }], sw: 4, sa: "CENTER", cap: "NONE", paths: null };
  const l = convert(scene([line])).lottie.layers.find((x) => x.nm === "Rule");
  const sh = l.shapes[0].it.find((i) => i.ty === "sh");
  assert.deepEqual(sh.ks.k.v, [[0, -2], [800, -2]]);
});

test("size animation that clamps a corner radius is sampled per frame; one that doesn't keeps two keyframes", () => {
  const mk = (id, r) => ({ id, name: "Mask" + id, type: "RECTANGLE", depth: 1, parent: "1:1", m: [1, 0, 0, 0, 1, 0], w: 400, h: 300, o: 1,
    fills: [{ type: "SOLID", c: [1, 1, 1, 1] }], r, tracks: { HEIGHT: [[0, "FLOAT", 2, null], [1, "FLOAT", 300, ease("EASE_OUT")]] } });
  const layers = convert(scene([mk("14:1", [14, 14, 64, 14]), mk("14:2", 0)])).lottie.layers;
  const path = (nm) => layers.find((x) => x.nm === nm).shapes[0].it.find((i) => i.ty === "sh").ks.k;
  assert.ok(path("Mask14:1").length > 20, "clamped radius sampled every frame");
  const mid = path("Mask14:1")[15].s[0].v; // HEIGHT well above 128 by frame 15: the 64 px corner is whole
  assert.ok(Math.abs(mid[3][0] - 400) < 1e-6 && Math.abs(mid[4][0] - 336) < 1e-6, "bottom-right radius stays 64");
  assert.equal(path("Mask14:2").length, 2, "square corners keep keyframe-for-keyframe");
});

test("radii that don't fit a side shrink in proportion; corners on sides that fit keep theirs, as in Figma", () => {
  const r = { id: "15:1", name: "Short", type: "RECTANGLE", depth: 1, parent: "1:1", m: [1, 0, 0, 0, 1, 0], w: 400, h: 39, o: 1,
    fills: [{ type: "SOLID", c: [1, 1, 1, 1] }], r: [14, 14, 64, 14] };
  const v = convert(scene([r])).lottie.layers.find((x) => x.nm === "Short").shapes[0].it.find((i) => i.ty === "sh").ks.k.v;
  // right side: 14 + 64 = 78 > 39, so its corners x0.5 (top-right 7, bottom-right 32); left side 28 fits: 14 stays
  assert.deepEqual(v[2], [400, 7]); assert.deepEqual(v[3], [400, 7]); assert.deepEqual(v[4], [368, 39]);
  assert.deepEqual(v[5], [14, 39]); assert.deepEqual(v[0], [14, 0]);
});

test("svg path parser: relative, H/V, Q", () => {
  const c = parseSvgPath("M10 10 h5 v5 l-5 0 Q 0 0 10 10 Z");
  assert.deepEqual(c.map((x) => x.op), ["M", "L", "L", "L", "Q", "Z"]);
  assert.deepEqual(c[2].pts, [15, 15]);
});

console.log(`\n${n} tests passed`);
