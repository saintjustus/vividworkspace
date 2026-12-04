// Scene dump v2 for the vivid Lottie exporter (scripts/lottie/scene2lottie.mjs).
// Run through the Figma MCP `use_figma` tool with the figma-use and figma-use-motion skills loaded.
// READ-ONLY: it walks one top-level frame and returns a compact JSON scene. It changes nothing.
// Before running, set FRAME_ID. Save the returned JSON as <exports>/<JOB>_S##_<Name>_v###.scene.json.
// If the scene lists `images`, also run the Figma MCP `download_assets` on the frame and save each raw
// image as <exports>/<stem>.assets/<imageHash>.<format> (scripts/README.md).
// Written as an async function body that ends in `return scene`.

const FRAME_ID = "REPLACE_WITH_NODE_ID";

const r3 = (v) => Math.round(v * 1000) / 1000;
const r5 = (v) => Math.round(v * 100000) / 100000;
const col = (c, a) => [r3(c.r), r3(c.g), r3(c.b), r3(a === undefined ? 1 : a)];
const mat = (t) => [r5(t[0][0]), r5(t[0][1]), r5(t[0][2]), r5(t[1][0]), r5(t[1][1]), r5(t[1][2])];
const images = new Set();

function paint(p) {
  const out = { type: p.type };
  if (p.opacity !== undefined && p.opacity !== 1) out.o = r3(p.opacity);
  if (p.blendMode && p.blendMode !== "NORMAL" && p.blendMode !== "PASS_THROUGH") out.blend = p.blendMode;
  if (p.type === "SOLID") { out.c = col(p.color, p.opacity); delete out.o; }
  else if (p.type.startsWith("GRADIENT_")) {
    out.tf = mat(p.gradientTransform);
    out.stops = p.gradientStops.map((s) => [r3(s.position), ...col(s.color, s.color.a)]);
  } else if (p.type === "IMAGE") {
    out.hash = p.imageHash; out.scaleMode = p.scaleMode;
    if (p.imageTransform) out.tf = mat(p.imageTransform);
    if (p.scalingFactor !== undefined) out.sf = r5(p.scalingFactor);
    if (p.rotation) out.rot = p.rotation;
    if (p.filters && Object.values(p.filters).some((v) => v)) out.filters = p.filters;
    if (p.imageHash) images.add(p.imageHash);
  }
  return out;
}
function paints(list) {
  if (!Array.isArray(list)) return list === undefined ? [] : [{ type: "MIXED" }];
  return list.filter((p) => p && p.visible !== false).map(paint);
}

function effect(e) {
  const out = { type: e.type };
  if ("radius" in e) out.radius = r3(e.radius);
  if (e.color) out.c = col(e.color, e.color.a);
  if (e.offset) out.off = [r3(e.offset.x), r3(e.offset.y)];
  if ("spread" in e && e.spread) out.spread = r3(e.spread);
  if (e.blendMode && e.blendMode !== "NORMAL") out.blend = e.blendMode;
  if (e.showShadowBehindNode) out.behind = true;
  if (e.blurType && e.blurType !== "NORMAL") out.blurType = e.blurType;
  return out;
}

function easing(e) {
  if (!e) return null;
  const out = { type: e.type };
  if (e.easingFunctionCubicBezier) {
    const b = e.easingFunctionCubicBezier;
    out.bezier = [r3(b.x1), r3(b.y1), r3(b.x2), r3(b.y2)];
  }
  if (e.easingFunctionSpring) out.spring = e.easingFunctionSpring;
  return out;
}

function value(v) {
  if (!v) return null;
  const x = v.value;
  if (v.type === "COLOR") return col(x, x.a);
  if (x && typeof x === "object") return { x: r3(x.x), y: r3(x.y) };
  return typeof x === "number" ? r3(x) : x;
}
const frames = (track) => track.keyframes.map((k) => [r3(k.timelinePosition), (k.value && k.value.type) || null, value(k.value), easing(k.easing)]);

// Plain property tracks keep their field name; indexed ones become "fills[0]", "strokes[0]",
// "effects[0].RADIUS" and so on.
function tracks(node) {
  let t;
  try { t = node.manualKeyframeTracks; } catch (e) { return { __error: String(e && e.message || e) }; }
  if (!t || typeof t !== "object") return null;
  const out = {};
  for (const [field, track] of Object.entries(t)) {
    if (track && Array.isArray(track.keyframes)) { out[field] = frames(track); continue; }
    for (const [idx, sub] of Object.entries(track || {})) {
      if (sub && Array.isArray(sub.keyframes)) out[`${field}[${idx}]`] = frames(sub);
      else for (const [f, tr] of Object.entries(sub || {})) if (tr && Array.isArray(tr.keyframes)) out[`${field}[${idx}].${f}`] = frames(tr);
    }
  }
  return Object.keys(out).length ? out : null;
}

function geometry(list) { return list ? list.map((p) => ({ wind: p.windingRule, d: p.data })) : null; }

const root = await figma.getNodeByIdAsync(FRAME_ID);
if (!root) return { error: "Node " + FRAME_ID + " not found" };
const ox = root.absoluteTransform[0][2], oy = root.absoluteTransform[1][2];
const timeline = (root.timelines && root.timelines[0]) || null;

const nodes = [];
function walk(node, depth, parentId, ancestorAnimated) {
  if (node.visible === false) return;
  const m = node.absoluteTransform;
  const n = {
    id: node.id, name: node.name, type: node.type, depth, parent: parentId,
    m: [r3(m[0][0]), r3(m[0][1]), r3(m[0][2] - ox), r3(m[1][0]), r3(m[1][1]), r3(m[1][2] - oy)],
    w: r3(node.width), h: r3(node.height),
    o: r3(node.opacity === undefined ? 1 : node.opacity),
  };
  if ("blendMode" in node && node.blendMode !== "PASS_THROUGH" && node.blendMode !== "NORMAL") n.blend = node.blendMode;
  if ("isMask" in node && node.isMask) { n.isMask = true; n.maskType = node.maskType || "ALPHA"; }
  if ("clipsContent" in node && node.clipsContent) n.clip = true;
  if ("effects" in node && Array.isArray(node.effects)) {
    const fx = node.effects.filter((e) => e.visible !== false).map(effect);
    if (fx.length) n.effects = fx;
  }
  if ("fills" in node && node.type !== "GROUP") n.fills = paints(node.fills);
  if ("strokes" in node) {
    const s = paints(node.strokes);
    if (s.length) {
      n.strokes = s;
      n.sw = typeof node.strokeWeight === "number" ? r3(node.strokeWeight) : "MIXED";
      n.sa = node.strokeAlign;
      if ("strokeCap" in node) n.cap = typeof node.strokeCap === "string" ? node.strokeCap : "MIXED";
      if ("strokeJoin" in node) n.join = typeof node.strokeJoin === "string" ? node.strokeJoin : "MIXED";
      if ("dashPattern" in node && node.dashPattern && node.dashPattern.length) n.dash = node.dashPattern;
      // Outside/inside strokes on free-form paths: Figma's own outline of the stroke, drawn as a fill.
      if (n.sa !== "CENTER" && node.type !== "RECTANGLE" && node.type !== "ELLIPSE" && node.type !== "TEXT" && !("children" in node && node.type !== "BOOLEAN_OPERATION")) {
        try { n.strokeGeom = geometry(node.strokeGeometry); } catch (e) {}
      }
    }
  }
  if ("cornerRadius" in node) {
    n.r = typeof node.cornerRadius === "number" ? r3(node.cornerRadius)
      : [node.topLeftRadius, node.topRightRadius, node.bottomRightRadius, node.bottomLeftRadius].map(r3);
  }
  if (node.type === "ELLIPSE" && node.arcData) {
    const a = node.arcData;
    if (a.innerRadius || Math.abs(a.endingAngle - a.startingAngle - 2 * Math.PI) > 1e-4) n.arc = a;
  }
  if (node.type === "VECTOR" || node.type === "LINE" || node.type === "STAR" || node.type === "POLYGON" || node.type === "BOOLEAN_OPERATION") {
    // VECTOR has editable vectorPaths; STAR, POLYGON and booleans only have their computed fillGeometry.
    try {
      n.paths = geometry(node.type === "VECTOR" ? node.vectorPaths : node.type === "LINE" ? null : node.fillGeometry);
    } catch (e) { n.paths = null; }
    if (node.type === "BOOLEAN_OPERATION") n.boolOp = node.booleanOperation;
  }
  if (node.type === "TEXT") {
    const mixed = (v) => typeof v === "symbol";
    n.text = {
      chars: node.characters,
      family: mixed(node.fontName) ? "MIXED" : node.fontName.family,
      style: mixed(node.fontName) ? "MIXED" : node.fontName.style,
      size: mixed(node.fontSize) ? "MIXED" : node.fontSize,
      alignH: node.textAlignHorizontal, alignV: node.textAlignVertical,
      lineHeight: mixed(node.lineHeight) ? "MIXED" : node.lineHeight,
      letterSpacing: mixed(node.letterSpacing) ? "MIXED" : node.letterSpacing,
      textCase: mixed(node.textCase) ? "MIXED" : node.textCase,
      decoration: mixed(node.textDecoration) ? "MIXED" : node.textDecoration,
      autoResize: node.textAutoResize,
    };
  }
  const t = tracks(node);
  if (t) n.tracks = t;
  try {
    if (node.animationStyles && node.animationStyles.length) {
      n.animationStyles = node.animationStyles.map((s) => ({ name: s.name, type: s.type, duration: r3(s.duration), offset: r3(s.timelineOffset || 0), props: s.props }));
    }
  } catch (e) { n.animationStyles = [{ name: "__error", error: String(e && e.message || e) }]; }
  if (ancestorAnimated) n.ancestorAnimated = true;
  nodes.push(n);
  const animatedHere = node !== root && !!(t || n.animationStyles);
  if ("children" in node) for (const c of node.children) walk(c, depth + 1, node.id, ancestorAnimated || animatedHere);
}
walk(root, 0, null, false);

const scene = {
  format: "vivid-scene", version: 2,
  file: figma.fileKey || null,
  frame: { id: root.id, name: root.name, w: r3(root.width), h: r3(root.height) },
  duration: timeline ? timeline.duration : null,
  images: [...images],
  nodes,
};
return scene;
