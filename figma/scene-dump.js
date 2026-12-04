// Scene dump v1 for the vivid Lottie exporter (scripts/lottie/scene2lottie.mjs).
// Run through the Figma MCP `use_figma` tool with the figma-use and figma-use-motion skills loaded.
// READ-ONLY: it walks one top-level frame and returns a compact JSON scene. It changes nothing.
// Before running, set FRAME_ID. Save the returned JSON as <exports>/<JOB>_S##_<Name>_v###.scene.json.
// Written as an async function body that ends in `return scene`.

const FRAME_ID = "REPLACE_WITH_NODE_ID";

const r3 = (v) => Math.round(v * 1000) / 1000;
const col = (c, a) => [r3(c.r), r3(c.g), r3(c.b), r3(a === undefined ? 1 : a)];

function paints(list) {
  if (!Array.isArray(list)) return list === undefined ? [] : [{ type: "MIXED" }];
  return list.filter((p) => p && p.visible !== false).map((p) =>
    p.type === "SOLID" ? { type: "SOLID", c: col(p.color, p.opacity) } : { type: p.type });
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

function tracks(node) {
  let t;
  try { t = node.manualKeyframeTracks; } catch (e) { return { __error: String(e && e.message || e) }; }
  if (!t || typeof t !== "object") return null;
  const out = {};
  for (const [field, track] of Object.entries(t)) {
    if (track && Array.isArray(track.keyframes)) {
      out[field] = track.keyframes.map((k) => {
        const v = k.value || {};
        let val = v.value;
        if (val && typeof val === "object") val = { x: r3(val.x), y: r3(val.y) };
        else if (typeof val === "number") val = r3(val);
        return [r3(k.timelinePosition), v.type || null, val, easing(k.easing)];
      });
    } else {
      out[field] = { indexed: true }; // fills / strokes / effects tracks: not supported by v1
    }
  }
  return Object.keys(out).length ? out : null;
}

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
  if ("isMask" in node && node.isMask) n.isMask = true;
  if ("clipsContent" in node && node.clipsContent) n.clip = true;
  if ("effects" in node && Array.isArray(node.effects)) {
    const fx = node.effects.filter((e) => e.visible !== false).map((e) => e.type);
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
    }
  }
  if ("cornerRadius" in node) {
    n.r = typeof node.cornerRadius === "number" ? r3(node.cornerRadius)
      : [node.topLeftRadius, node.topRightRadius, node.bottomRightRadius, node.bottomLeftRadius].map(r3);
  }
  if (node.type === "VECTOR" || node.type === "LINE" || node.type === "STAR" || node.type === "POLYGON" || node.type === "BOOLEAN_OPERATION") {
    // VECTOR has editable vectorPaths; STAR, POLYGON and booleans only have their computed fillGeometry.
    try {
      const src = node.type === "VECTOR" ? node.vectorPaths : node.type === "LINE" ? null : node.fillGeometry;
      n.paths = src ? src.map((p) => ({ wind: p.windingRule, d: p.data })) : null;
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
      autoResize: node.textAutoResize,
    };
  }
  const t = tracks(node);
  if (t) n.tracks = t;
  try { if (node.animationStyles && node.animationStyles.length) n.animationStyles = node.animationStyles.length; } catch (e) {}
  if (ancestorAnimated) n.ancestorAnimated = true;
  nodes.push(n);
  const animatedHere = node !== root && !!(t || n.animationStyles);
  if ("children" in node) for (const c of node.children) walk(c, depth + 1, node.id, ancestorAnimated || animatedHere);
}
walk(root, 0, null, false);

const scene = {
  format: "vivid-scene", version: 1,
  file: figma.fileKey || null,
  frame: { id: root.id, name: root.name, w: r3(root.width), h: r3(root.height) },
  duration: timeline ? timeline.duration : null,
  nodes,
};
return scene;
