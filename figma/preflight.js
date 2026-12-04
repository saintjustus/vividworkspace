// Lottie preflight checker v2 (matches docs/FIGMA_EFFECTS.md and the vivid exporter v2, scripts/lottie/scene2lottie.mjs)
// Run through the Figma MCP `use_figma` tool, with the figma-use and figma-use-motion skills loaded.
// READ-ONLY: it inspects one top-level frame and returns a report. It changes nothing.
// Before running, set FRAME_ID (and MASTER_WIDTH if the job isn't 4K UHD).
// Written as an async function body that ends in `return report`. If use_figma wants a different
// wrapper, adapt it the way the figma-use skill describes and keep the logic the same.

const FRAME_ID = "REPLACE_WITH_NODE_ID"; // e.g. "12:345" (from the frame's link, node-id=12-345)
const MASTER_WIDTH = 3840;
const BRIDGE_MODE = false; // Phase 3: when true, bridge-rebuildable BLOCKs become WARNs

// ---- rule tables (match docs/FIGMA_EFFECTS.md) ----
const EFFECT_RULES = {
  LAYER_BLUR: ["OK"],
  DROP_SHADOW: ["WARN", "Drop shadow (static or animated): check it at V3."],
  INNER_SHADOW: ["BLOCK", "Inner shadow doesn't export to Lottie.", "Rasterize at 2x master res, or tag #bridge.", true],
  BACKGROUND_BLUR: ["BLOCK", "Background blur doesn't export to Lottie.", "Rasterize at 2x if static, or tag #bridge.", true],
  NOISE: ["BLOCK", "Noise effect doesn't export to Lottie.", "Rasterize at 2x, or tag #bridge.", true],
  TEXTURE: ["BLOCK", "Texture effect doesn't export to Lottie.", "Rasterize at 2x, or tag #bridge.", true],
  GLASS: ["BLOCK", "Glass effect doesn't export to Lottie.", "Rasterize at 2x, or tag #bridge.", true],
};
const PAINT_RULES = {
  SOLID: ["OK"],
  GRADIENT_LINEAR: ["OK"],
  GRADIENT_RADIAL: ["OK"],
  GRADIENT_ANGULAR: ["BLOCK", "Angular gradient doesn't export to Lottie.", "Rasterize at 2x, or tag #bridge.", true],
  GRADIENT_DIAMOND: ["BLOCK", "Diamond gradient doesn't export to Lottie.", "Rasterize at 2x, or tag #bridge.", true],
  IMAGE: ["WARN", "Raster image: must be at least master resolution at its largest on-screen size."],
  VIDEO: ["BLOCK", "Video fills don't export to Lottie.", "Remove it and composite the video at render/edit time.", true],
};
// Union/intersect/exclude export as Figma's computed outline; only a LottieFiles-plugin fallback needs them flattened.
const OUTLINE_BOOLEANS = new Set(["UNION", "INTERSECT", "EXCLUDE"]);

// ---- what the vivid exporter v2 refuses on top of the table above (each is a hard error there) ----
const EXPORT_FIX = "The vivid exporter refuses this (scripts/README.md): change it, bake it, or tag #bridge.";
const LOTTIE_BLENDS = new Set(["PASS_THROUGH", "NORMAL", "MULTIPLY", "SCREEN", "OVERLAY", "DARKEN", "LIGHTEN", "COLOR_DODGE", "COLOR_BURN",
  "HARD_LIGHT", "SOFT_LIGHT", "DIFFERENCE", "EXCLUSION", "HUE", "SATURATION", "COLOR", "LUMINOSITY"]);
const XFORM_TRACKS = ["OPACITY", "TRANSLATION_X", "TRANSLATION_Y", "TRANSLATION_XY", "ROTATION", "SCALE", "SCALE_X", "SCALE_Y", "SCALE_XY"];
const CONTENT_TRACKS = ["WIDTH", "HEIGHT", "CORNER_RADIUS", "RECTANGLE_TOP_LEFT_CORNER_RADIUS", "RECTANGLE_TOP_RIGHT_CORNER_RADIUS",
  "RECTANGLE_BOTTOM_RIGHT_CORNER_RADIUS", "RECTANGLE_BOTTOM_LEFT_CORNER_RADIUS", "STROKE_WEIGHT", "PATH_TRIM_START", "PATH_TRIM_END", "PATH_TRIM_OFFSET"];
const PLAIN_TRACKS = new Set([...XFORM_TRACKS, ...CONTENT_TRACKS]);
const EFFECT_TRACK_FIELDS = new Set(["RADIUS", "OFFSET_X", "OFFSET_Y", "SPREAD", "COLOR"]);
const STAGGER_GROUPINGS = new Set(["CHARACTER", "CHARACTER_NO_WHITESPACE", "WORD", "LINE", "PARAGRAPH"]);
const SPRING_EASING = /^(GENTLE|QUICK|BOUNCY|SLOW|CUSTOM_SPRING)$/;
const PATH_TYPES = new Set(["VECTOR", "LINE", "STAR", "POLYGON", "BOOLEAN_OPERATION"]);
const DEFAULT_NAME = /^(Rectangle|Ellipse|Frame|Group|Vector|Line|Polygon|Star|Text|Union|Subtract|Intersect|Exclude|Image|Component|Instance|Arrow|Shape)( \d+)?$/;

// ---- helpers ----
const issues = [];
let motionApi = "unknown";
let rootNode = null;

function pathOf(node) {
  const parts = [];
  let n = node;
  while (n && n !== rootNode && n.type !== "PAGE") { parts.unshift(n.name); n = n.parent; }
  return parts.join(" / ") || node.name;
}
function add(level, node, rule, detail, fix, bridgeable) {
  if (level === "BLOCK" && BRIDGE_MODE && bridgeable) level = "WARN";
  issues.push({ level, id: node.id, layer: pathOf(node), rule, detail, fix: fix || "" });
}
// Keyframe tracks as { key: track } with indexed ones flattened the way figma/scene-dump.js does it:
// "OPACITY", "fills[0]", "effects[1].RADIUS". A track is { keyframes: [...] }.
function keyframeTracks(node) {
  const out = {};
  let t;
  try { t = node.manualKeyframeTracks; } catch (e) {
    if (motionApi === "unknown" || motionApi === "available") motionApi = "unavailable: " + String(e && e.message || e).slice(0, 120);
    return out;
  }
  if (!t || typeof t !== "object") return out;
  if (Array.isArray(t)) { for (const x of t) out[String(x && (x.field || x.property || x.name || x.type) || "track")] = x; return out; }
  for (const [field, track] of Object.entries(t)) {
    if (!track || typeof track !== "object" || Array.isArray(track.keyframes) || Array.isArray(track)) { out[field] = track; continue; }
    for (const [idx, sub] of Object.entries(track)) {
      if (sub && Array.isArray(sub.keyframes)) out[field + "[" + idx + "]"] = sub;
      else for (const [k, tr] of Object.entries(sub || {})) out[field + "[" + idx + "]." + k] = tr;
    }
  }
  return out;
}
function animationStylesOf(node) {
  try { return Array.isArray(node.animationStyles) ? node.animationStyles : []; } catch (e) { return []; }
}
const isMixed = (v) => typeof v === "symbol";
const isBoxy = (node) => node.type === "RECTANGLE" || node.type === "ELLIPSE" || (node.type === "FRAME" && !(node.children && node.children.length));
function paintsOf(node, prop) {
  try {
    const p = node[prop];
    if (Array.isArray(p)) return p;
    if (p !== undefined && p !== null && typeof p !== "string") return "MIXED";
  } catch (e) { /* ignore */ }
  return [];
}

function checkNode(node) {
  if (node.visible === false) return; // hidden layers are skipped

  // default layer names (the Phase 3 bridge maps layers by name)
  if (node !== rootNode && DEFAULT_NAME.test(node.name)) {
    add("INFO", node, "naming", "Default layer name: give animated layers unique, meaningful names (RULES.md section 2).");
  }

  // effects
  let effects = [];
  try { effects = Array.isArray(node.effects) ? node.effects : []; } catch (e) { effects = []; }
  let layerBlurs = 0;
  for (const fx of effects) {
    if (!fx || fx.visible === false) continue;
    const rule = EFFECT_RULES[fx.type];
    if (!rule) add("BLOCK", node, "effect:" + fx.type, "Unrecognized effect type '" + fx.type + "' (e.g. a shader). Treat it as unsupported until it's verified.", "Rasterize at 2x, or tag #bridge.", true);
    else if (rule[0] !== "OK") add(rule[0], node, "effect:" + fx.type, rule[1], rule[2], rule[3]);
    if (fx.type === "LAYER_BLUR") {
      layerBlurs++;
      if (fx.blurType && fx.blurType !== "NORMAL") add("BLOCK", node, "exporter:blurType", fx.blurType + " layer blur: only normal (uniform) blur exports.", EXPORT_FIX, true);
    }
    if (fx.type === "DROP_SHADOW") {
      if (fx.blendMode && fx.blendMode !== "NORMAL") add("BLOCK", node, "exporter:shadowBlend", "Drop shadow with blend mode " + fx.blendMode + ".", "Set the shadow's blend mode to Normal.", true);
      if (fx.spread && !isBoxy(node)) add("BLOCK", node, "exporter:shadowSpread", "Drop shadow spread only exports on rectangles, ellipses and frames without children.", "Set spread to 0.", true);
    }
  }
  if (layerBlurs > 1) add("BLOCK", node, "exporter:blurCount", "More than one layer blur on one layer.", "Keep one layer blur.", false);
  if ("blendMode" in node && node.blendMode && !LOTTIE_BLENDS.has(node.blendMode)) add("BLOCK", node, "exporter:blend", "Blend mode " + node.blendMode + " has no Lottie equivalent.", "Pick another blend mode, or bake.", true);
  const m = node.absoluteTransform;
  if (m && Math.abs(m[0][0] * m[0][1] + m[1][0] * m[1][1]) > 1e-3) add("BLOCK", node, "exporter:skew", "Skewed transform.", "Remove the skew, or flatten the layer.", false);

  // fills and strokes
  let hasGradient = false;
  for (const prop of ["fills", "strokes"]) {
    const paints = paintsOf(node, prop);
    if (paints === "MIXED") { add("BLOCK", node, prop + ":mixed", "Mixed " + prop + " (styled text ranges) don't export.", "Split the text into one layer per style.", false); continue; }
    for (const p of paints) {
      if (!p || p.visible === false) continue;
      if (String(p.type).startsWith("GRADIENT")) hasGradient = true;
      const rule = PAINT_RULES[p.type];
      if (!rule) add("BLOCK", node, prop + ":" + p.type, "Unrecognized paint type '" + p.type + "'.", "Replace it with a solid or a linear/radial gradient, or rasterize.", true);
      else if (rule[0] !== "OK") add(rule[0], node, prop + ":" + p.type, rule[1], rule[2], rule[3]);
      if (p.blendMode && p.blendMode !== "NORMAL" && p.blendMode !== "PASS_THROUGH") add("BLOCK", node, "exporter:paintBlend", "Blend mode " + p.blendMode + " on a " + prop.slice(0, -1) + " paint.", "Use a layer blend mode instead (a separate layer), or bake.", true);
      if (p.type === "IMAGE") {
        if (prop === "strokes") add("BLOCK", node, "exporter:imageStroke", "Image strokes don't export.", EXPORT_FIX, true);
        if (p.filters && Object.values(p.filters).some((v) => v)) add("BLOCK", node, "exporter:imageFilters", "Image adjustments (exposure, contrast, ...) don't export.", "Bake the adjustments into the image.", true);
        if (p.rotation && p.rotation % 90) add("BLOCK", node, "exporter:imageRotation", "Image rotation must be a multiple of 90 degrees.", "Rotate the image file instead.", false);
        add("INFO", node, "exporter:imageAssets", "Image fill: the render machine needs the Figma MCP download_assets step (scripts/README.md).");
      }
      if (p.type === "GRADIENT_RADIAL" && prop === "strokes") add("BLOCK", node, "exporter:radialStroke", "Radial gradient strokes don't export.", "Use a linear gradient or solid stroke.", true);
    }
  }

  // booleans
  if (node.type === "BOOLEAN_OPERATION" && OUTLINE_BOOLEANS.has(node.booleanOperation)) {
    add("INFO", node, "boolean:" + node.booleanOperation, node.booleanOperation + " boolean: the vivid exporter uses Figma's outline. Flatten it (Ctrl/Cmd+E) only if the shot falls back to the LottieFiles plugin.");
  }

  // shape details the exporter can't reproduce
  if (node.type === "ELLIPSE" && node.arcData) {
    const a = node.arcData;
    if (a.innerRadius || Math.abs(a.endingAngle - a.startingAngle - 2 * Math.PI) > 1e-4) add("BLOCK", node, "exporter:arc", "Partial ellipse arcs and donuts don't export.", "Flatten it (Ctrl/Cmd+E) into a vector.", false);
  }
  const strokes = paintsOf(node, "strokes");
  const stroked = Array.isArray(strokes) && strokes.some((p) => p && p.visible !== false);
  if (stroked) {
    if (isMixed(node.strokeWeight)) add("BLOCK", node, "exporter:strokeWeight", "Mixed stroke weights don't export.", "Use one stroke weight.", false);
    if ("strokeCap" in node && (isMixed(node.strokeCap) || !["NONE", "ROUND", "SQUARE"].includes(node.strokeCap))) add("BLOCK", node, "exporter:strokeCap", "Stroke cap " + String(node.strokeCap) + " doesn't export (none, round and square do).", "Change the cap, or flatten the arrow head into its own vector.", false);
    if ("strokeJoin" in node && isMixed(node.strokeJoin)) add("BLOCK", node, "exporter:strokeJoin", "Mixed stroke joins don't export.", "Use one join.", false);
    if (node.type === "TEXT") add("BLOCK", node, "exporter:textStroke", "Text strokes don't export.", "Remove the stroke, or outline the text.", true);
  }
  if (node.type === "VECTOR" && Array.isArray(node.vectorPaths)) {
    const rules = new Set(node.vectorPaths.map((p) => p.windingRule));
    if (rules.has("EVENODD") && rules.has("NONZERO")) add("BLOCK", node, "exporter:winding", "Mixed winding rules in one vector.", "Split it into two vectors.", false);
  }
  if (node.type === "TEXT") {
    for (const k of ["fontName", "fontSize", "lineHeight", "letterSpacing", "textCase", "textDecoration"]) {
      if (isMixed(node[k])) add("BLOCK", node, "exporter:textMixed", "Mixed " + k + " in one text layer.", "Split the text into one layer per style.", false);
    }
    if (node.textDecoration && !isMixed(node.textDecoration) && node.textDecoration !== "NONE") add("BLOCK", node, "exporter:textDecoration", "Text decoration " + node.textDecoration + " doesn't export.", "Draw the line as its own layer.", false);
    if (node.textCase && !isMixed(node.textCase) && !["ORIGINAL", "UPPER", "LOWER"].includes(node.textCase)) add("BLOCK", node, "exporter:textCase", "Text case " + node.textCase + " doesn't export.", "Type the text in the case you want.", false);
    const fam = node.fontName && !isMixed(node.fontName) ? node.fontName.family : null;
    if (fam && fam !== "Inter") add("INFO", node, "exporter:font", "Font '" + fam + "': the render machine needs it (npm @fontsource package or the fonts folder, scripts/README.md).");
  }

  // animated properties
  const tracks = keyframeTracks(node);
  const keys = Object.keys(tracks);
  const styles = animationStylesOf(node);
  const paintList = (prop) => { const p = paintsOf(node, prop); return Array.isArray(p) ? p.filter((x) => x && x.visible !== false) : []; };
  let flagged = false;
  for (const k of keys) {
    const mi = /^(fills|strokes|effects)\[(\d+)\](?:\.(\w+))?$/.exec(k);
    if (/character|text/i.test(k)) { add("BLOCK", node, "animated:text", "Animated text content doesn't export to Lottie.", "One text layer per state, crossfaded or cut.", true); continue; }
    if (mi && mi[1] !== "effects") {
      const p = paintList(mi[1])[+mi[2]];
      if (p && String(p.type).startsWith("GRADIENT")) add("BLOCK", node, "animated:gradient", "Animated gradient doesn't export to Lottie.", "Crossfade two static-gradient layers, or tag #bridge.", true);
      else if (mi[3] || (p && p.type !== "SOLID")) add("BLOCK", node, "exporter:track", "Keyframes on " + k + " (" + (p ? p.type : "paint") + ") don't export; only solid colours animate.", EXPORT_FIX, true);
      continue;
    }
    if (mi) {
      if (!EFFECT_TRACK_FIELDS.has(mi[3])) add("BLOCK", node, "exporter:track", "Keyframes on " + k + " don't export.", EXPORT_FIX, true);
      else if (!flagged) { flagged = true; add("WARN", node, "animated:effect", "Animated blur or shadow: check it at V3 (FIGMA_EFFECTS.md: keep drop shadows static where you can)."); }
      continue;
    }
    if (/^(fills|strokes)$/i.test(k) && hasGradient) { add("BLOCK", node, "animated:gradient", "Animated gradient doesn't export to Lottie.", "Crossfade two static-gradient layers, or tag #bridge.", true); continue; }
    if (!PLAIN_TRACKS.has(k)) { add("BLOCK", node, "exporter:track", "Keyframes on " + k + " don't export.", EXPORT_FIX, true); continue; }
    if ((k === "WIDTH" || k === "HEIGHT")) {
      if (node.type !== "RECTANGLE" && node.type !== "ELLIPSE") add("BLOCK", node, "exporter:sizeTrack", "Size keyframes only export on rectangles and ellipses (not " + node.type + ").", "Animate scale instead.", false);
      else if (hasGradient || paintList("fills").some((p) => p.type === "IMAGE")) add("BLOCK", node, "exporter:sizeTrack", "Size keyframes on a layer with a gradient or image fill don't export.", "Animate scale instead.", false);
    }
  }
  for (const k of keys) {
    const t = tracks[k];
    const frames = t && Array.isArray(t.keyframes) ? t.keyframes : [];
    if (frames.some((f) => f && f.easing && SPRING_EASING.test(String(f.easing.type)))) {
      add("WARN", node, "animated:spring", "Spring easing comes out as per-frame samples: check the feel at V3.");
      break;
    }
  }
  if (styles.length) {
    let staggers = 0;
    for (const s of styles) {
      const p = s.props || {};
      if (s.type && s.type !== "FIGMA") add("BLOCK", node, "exporter:customStyle", "Custom animation style '" + s.name + "' doesn't export (only Figma's presets).", "Use a preset style or keyframes.", false);
      if (p.easing && SPRING_EASING.test(String(p.easing.type))) add("WARN", node, "animated:spring", "Spring easing comes out as per-frame samples: check the feel at V3.");
      if (!("textDelayOrder" in p)) continue;
      staggers++;
      if (node.type !== "TEXT") add("BLOCK", node, "exporter:stagger", "Text stagger on a non-text layer.", EXPORT_FIX, false);
      if (p.textDelayOrder === "RANDOM") add("BLOCK", node, "exporter:stagger", "Text stagger in random order can't be reproduced.", "Use left-right, right-left or center-out.", false);
      if (p.textDelayGrouping && !STAGGER_GROUPINGS.has(p.textDelayGrouping)) add("BLOCK", node, "exporter:stagger", "Text stagger grouping " + p.textDelayGrouping + " doesn't export.", EXPORT_FIX, false);
      if (p.clipContent) add("BLOCK", node, "exporter:stagger", "Text stagger 'clip content' doesn't export.", "Turn off clip content.", false);
    }
    if (staggers > 1) add("BLOCK", node, "exporter:stagger", "More than one text stagger on one layer.", "Keep one.", false);
    if (node.type === "TEXT") add("WARN", node, "animated:textStyle", "Animation style on text (e.g. text stagger): check it at V3.");
  }
  if (keys.some((k) => /ROTATION|SCALE/.test(k)) || styles.length) add("INFO", node, "animated:pivot", "Rotate/scale animation: check the pivot point matches at V3.");
  if (stroked && node.strokeAlign && node.strokeAlign !== "CENTER" && PATH_TYPES.has(node.type) && (Array.isArray(node.dashPattern) && node.dashPattern.length || keys.some((k) => /PATH_TRIM|STROKE_WEIGHT/.test(k)))) {
    add("BLOCK", node, "exporter:outsideStroke", node.strokeAlign + " strokes on paths can't be dashed, trimmed or animated.", "Use a Center stroke.", false);
  }

  if ("children" in node && node.children) for (const c of node.children) checkNode(c);
}

// ---- run ----
try { motionApi = figma.motion ? "available" : "unavailable: figma.motion is missing"; }
catch (e) { motionApi = "unavailable: " + String(e && e.message || e).slice(0, 120); }
rootNode = await figma.getNodeByIdAsync(FRAME_ID);
if (!rootNode) return { checker: "lottie-preflight", version: 2, error: "Node " + FRAME_ID + " not found. Check FRAME_ID (use '12:345', not '12-345')." };

if (!rootNode.parent || rootNode.parent.type !== "PAGE") {
  add("BLOCK", rootNode, "structure", "Not a top-level frame. Only top-level frames export.", "Move it to the top level of the page, or run on its parent shot frame.", false);
}
const ownerMatch = /^\[(A|B|--)\]/.exec(rootNode.name);
if (!ownerMatch) add("WARN", rootNode, "ownership", "Frame name has no owner tag ([A], [B] or [--]).", "Rename it to '[TAG] S##_Name' (RULES.md section 1).");
if (/#bridge/i.test(rootNode.name) && !BRIDGE_MODE) add("INFO", rootNode, "bridge-tag", "Frame is tagged #bridge: it's waiting on the Phase 3 bridge, so BLOCKs are expected.");

checkNode(rootNode);

const counts = { BLOCK: 0, WARN: 0, INFO: 0 };
for (const i of issues) counts[i.level]++;
const order = { BLOCK: 0, WARN: 1, INFO: 2 };
issues.sort((a, b) => order[a.level] - order[b.level]);

const report = {
  checker: "lottie-preflight",
  version: 2,
  frame: { id: rootNode.id, name: rootNode.name, owner: ownerMatch ? ownerMatch[1] : null, width: rootNode.width, height: rootNode.height },
  verdict: counts.BLOCK === 0 ? "READY" : "NOT READY",
  counts,
  motionApi,
  bridgeMode: BRIDGE_MODE,
  masterScaleHint: rootNode.width ? +(MASTER_WIDTH / rootNode.width).toFixed(2) : null,
  issues: issues.slice(0, 200),
  truncated: issues.length > 200,
};
return report;
