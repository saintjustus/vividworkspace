// BFSNE27GS kit: the General Session stage (5 x 3456x1920 joined, 17280x1920) for code-built bumpers and backplates.
// Built 18 Dec 2026 by Agent B for round 1 (brief clients/BFS/NE27_GS_BRIEF.md). Uses the BFS brand kit (bfs.jsx).
//
//   Stage      GS (sizes, screen centres, seams), LOOKS (light = usual, dark = for video segments), Backdrop, Seams.
//   Brand      RoundOutline (offset rounded outline that draws on, client correction 17 Dec), CentreCard (screen 3:
//              Builder Blue rounded card, offset Digital Blue outline, One Dot squircle, accent bar, logo, lockup),
//              NameLockup (screens 2 + 4: name line pair, the slot the Title template will reuse).
//   3D         textGlyphs (Brother 1816 glyphs extruded), svgGeometries (logo SVG extruded per colour),
//              roundedRectShape / roundedFrameShape, GsLights.
//   Time       Bumpers: an intro, then a seamless hold loop that starts at INTRO (hold motion runs from before INTRO
//              and the intro hands over to it, so the last intro frame equals the loop's first frame). Backplates:
//              everything periodic in LOOP. per(t, L, k, ph) = sin(2 pi (k t / L + ph)).
//
// Everything is a pure function of the frame (mograph/README.md).
import React, { useEffect, useState } from "react";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Img, AbsoluteFill, continueRender, delayRender, cancelRender, useVideoConfig } from "remotion";
import { C, rgba, layoutLine, Type, useMeasure, abs } from "./bfs.jsx";
import { clamp, lerp, segment, cubicInOut } from "./math.js";

// ---------------------------------------------------------------- stage
const SW = 3456;
export const GS = { W: SW * 5, H: 1920, SW, seams: [1, 2, 3, 4].map((i) => i * SW), cx: (i) => i * SW + SW / 2, cy: 960 };
export const TAU = Math.PI * 2;
export const per = (t, L, k = 1, ph = 0) => Math.sin(TAU * ((k * t) / L + ph));
export const env = (t, a, b, ease = cubicInOut) => ease(segment(t, a, b));
/** Design px (top-left origin) to world units of a ShotCanvas (centre origin, y up). */
export const wx = (x) => x - GS.W / 2;
export const wy = (y) => GS.H / 2 - y;

export const LOOKS = {
  light: {
    key: "light", bg: C.limestone_white, hi: "#FFFFFF", ink: C.builder_blue, ink1: C.accent_blue, line: C.digital_blue,
    panel: C.builder_blue, panel2: C.accent_blue, deep: C.dark_navy, seam: rgba(C.builder_blue, 0.32), grid: rgba(C.builder_blue, 0.06),
    gridMajor: rgba(C.builder_blue, 0.1), solid: C.builder_blue, solid2: C.accent_blue, edge: C.digital_blue, fogNear: 0.35,
  },
  dark: {
    key: "dark", bg: C.dark_navy, hi: C.builder_blue, ink: C.limestone_white, ink1: C.digital_blue, line: C.digital_blue,
    panel: C.builder_blue, panel2: C.accent_blue, deep: "#08203C", seam: rgba(C.digital_blue, 0.36), grid: rgba(C.digital_blue, 0.06),
    gridMajor: rgba(C.digital_blue, 0.1), solid: "#F4F6FA", solid2: C.accent_blue, edge: C.digital_blue, fogNear: 0.35,
  },
};

/** Loads { name: url }: .json parsed, .svg as text, anything else stays a URL. Holds the render until done. */
export function useGsAssets(assets) {
  const [data, setData] = useState(null);
  const [h] = useState(() => delayRender("gs: loading assets", { timeoutInMilliseconds: 180000 }));
  useEffect(() => {
    let live = true;
    Promise.all(Object.entries(assets || {}).map(async ([k, u]) => {
      if (/\.json$/i.test(u)) return [k, await (await fetch(u)).json()];
      if (/\.svg$/i.test(u)) return [k, { url: u, text: await (await fetch(u)).text() }];
      return [k, u];
    })).then((p) => { if (live) { setData(Object.fromEntries(p)); continueRender(h); } }).catch((e) => cancelRender(e));
    return () => { live = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return data;
}

/** Flat look background with a soft glow behind the centre screen (static). */
export function Backdrop({ look, glow = 0.55, grid = false, children }) {
  return (
    <div style={abs({ left: 0, top: 0, width: GS.W, height: GS.H, background: look.bg, overflow: "hidden" })}>
      <div style={abs({ left: GS.W / 2 - 9000, top: GS.H / 2 - 2600, width: 18000, height: 5200, opacity: glow,
        background: `radial-gradient(closest-side, ${rgba(look.hi, 0.9)}, ${rgba(look.hi, 0)})` })} />
      {grid && <div style={abs({ left: 0, top: 0, width: GS.W, height: GS.H,
        backgroundImage: `linear-gradient(${look.gridMajor} 3px, transparent 3px), linear-gradient(90deg, ${look.gridMajor} 3px, transparent 3px), linear-gradient(${look.grid} 2px, transparent 2px), linear-gradient(90deg, ${look.grid} 2px, transparent 2px)`,
        backgroundSize: "480px 480px, 480px 480px, 120px 120px, 120px 120px", backgroundPosition: "0 0" })} />}
      {children}
    </div>
  );
}

/** Thin divider lines on the screen seams (Ian, 17 Dec: one connected piece, line dividers at the seams). */
export function Seams({ look, width = 6, opacity = 1 }) {
  return GS.seams.map((x) => <div key={x} style={abs({ left: x - width / 2, top: 0, width, height: GS.H, background: look.seam, opacity })} />);
}

/**
 * Like bfs Stage, with an optional punch (zoom about the canvas centre) folded into the stage transform, drawn as two
 * halves. Chrome clips a composited layer past 16384 px, and any transformed or filtered child promotes the stage to
 * one, which cut off the right edge of screen 5 (found 18 Dec on round 2). Each half is 8640 px wide and shows its own
 * side of the same children, so no layer is ever wider than the limit. Children render twice: keep them frame-pure.
 */
export function PunchStage({ W = GS.W, H = GS.H, punch = 1, background, children }) {
  const { width, height } = useVideoConfig();
  const s = (width / W) * punch, HW = W / 2, OV = 48;               // halves overlap by OV px so no hairline shows at the join
  const ox = (width - W * s) / 2, oy = (height - H * s) / 2;
  const half = (k) => {
    const x0 = k ? HW - OV : 0;
    return (
      <div key={k} style={abs({ left: ox + x0 * s, top: oy, width: HW + OV, height: H, transform: `scale(${s})`, transformOrigin: "0 0", overflow: "hidden", background })}>
        <div style={abs({ left: -x0, top: 0, width: W, height: H })}>{children}</div>
      </div>
    );
  };
  return <AbsoluteFill style={{ background: background || "transparent", overflow: "hidden" }}>{half(0)}{half(1)}</AbsoluteFill>;
}

// ---------------------------------------------------------------- brand pieces (DOM, design px)
/** Rounded rectangle outline that draws on clockwise from the top-left as p goes 0..1. */
export function RoundOutline({ x, y, w, h, r = 28, p = 1, color = C.digital_blue, width = 8, opacity = 1 }) {
  const k = clamp(p);
  if (k <= 0) return null;
  return (
    <svg style={abs({ left: x - width, top: y - width, width: w + width * 2, height: h + width * 2, overflow: "visible", opacity })}>
      <rect x={width} y={width} width={w} height={h} rx={r} fill="none" stroke={color} strokeWidth={width} pathLength={1}
        strokeDasharray="1 1" strokeDashoffset={1 - k} />
    </svg>
  );
}

/** Point at u (0..1, clockwise from top-left, by length) on a rectangle's edge (corners square: fine for nodes). */
export function rectAt(x, y, w, h, u) {
  const P = 2 * (w + h);
  let d = (((u % 1) + 1) % 1) * P;
  if (d < w) return [x + d, y]; d -= w;
  if (d < h) return [x + w, y + d]; d -= h;
  if (d < w) return [x + w - d, y + h]; d -= w;
  return [x, y + h - d];
}

/**
 * The centre card on screen 3. mode "logo" (bumper hold: big logo) or "plate" (backplate: logo + lockup).
 * reveal 0..1 = the Hulu border reveal (outline draws, box opens from the centre, logo rises, dot + bar pop);
 * t / L drive the always-on subtle motion (outline drift, a node travelling the outline, a slow sheen), periodic in L
 * so a backplate loops and any frame can be frozen.
 */
export function CentreCard({ look, logo, t, L, reveal = 1, mode = "plate", cx = GS.cx(2), cy = GS.cy - 20, live = 1, showLogo = true, scale = 1 }) {
  const measure = useMeasure();
  const W = (mode === "logo" ? 2460 : 2560) * scale, H = (mode === "logo" ? 1060 : 1150) * scale;
  const x = cx - W / 2, y = cy - H / 2, r = 30 * scale;
  const k = clamp(reveal);
  const pOut = env(k, 0, 0.5), pBox = env(k, 0.12, 0.62), pLogo = env(k, 0.42, 0.86), pDot = env(k, 0.62, 0.9), pBar = env(k, 0.7, 1);
  const off = 48 * scale + live * 12 * scale * per(t, L, 1, 0.1);
  const offY = 48 * scale + live * 12 * scale * per(t, L, 1, 0.35);
  const node = rectAt(x + off, y + offY, W, H, t / L + 0.08);
  const nodeS = 44 * scale;
  const sheenX = (((t / L) * 1.0) % 1) * (W + 1600) - 800;
  const barLen = (190 + live * 40 * per(t, L, 2, 0.2)) * scale * pBar;
  // content
  const logoH = (mode === "logo" ? 400 : 250) * scale, logoW = logoH * (160.6 / 40);
  const s1 = 170 * scale, s2 = s1 * 1.4;
  const w1 = measure("BUILT FOR HOW", { weight: "medium", size: s1, tracking: -13 }), w2 = measure("YOU BUILD", { weight: "extrabold", size: s2, tracking: -11 });
  const lockH = s1 * 0.72 + 44 * scale + s2 * 0.72;
  const contentH = mode === "logo" ? logoH : logoH + 150 * scale + lockH;
  const top = cy - contentH / 2;
  const boxClip = `inset(0 ${(W / 2) * (1 - pBox)}px 0 ${(W / 2) * (1 - pBox)}px round ${r}px)`;
  return (
    <>
      <RoundOutline x={x + off} y={y + offY} w={W} h={H} r={r} p={pOut} color={look.line} width={8 * scale} />
      <div style={abs({ left: x, top: y, width: W, height: H, clipPath: boxClip, overflow: "hidden", borderRadius: r, background: C.builder_blue, opacity: pBox > 0 ? 1 : 0 })}>
        <div style={abs({ left: sheenX, top: 0, width: 800, height: H, opacity: 0.1 * live,
          background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,1), rgba(255,255,255,0))" })} />
        {showLogo && logo && <div style={abs({ left: 0, top: 0, width: W, height: H, opacity: pLogo, transform: `translateY(${(1 - pLogo) * 60 * scale}px)` })}>
          <Img src={logo} style={abs({ left: W / 2 - logoW / 2, top: top - y, width: logoW, height: logoH })} />
        </div>}
        {mode === "plate" && <div style={abs({ left: 0, top: 0, width: W, height: H, opacity: pLogo })}>
          <Type text="BUILT FOR HOW" weight="medium" size={s1} tracking={-13} fill={C.digital_blue} x={W / 2 - w1 / 2} y={top - y + logoH + 150 * scale} />
          <Type text="YOU BUILD" weight="extrabold" size={s2} tracking={-11} fill={C.limestone_white} x={W / 2 - w2 / 2} y={top - y + logoH + 150 * scale + s1 * 0.72 + 44 * scale} />
          <Type text="TM" weight="regular" size={s2 * 0.2} fill={C.limestone_white} x={W / 2 + w2 / 2 + s2 * 0.04} y={top - y + logoH + 150 * scale + s1 * 0.72 + 44 * scale} />
        </div>}
      </div>
      {pBar > 0 && <div style={abs({ left: x + off - 13 * scale, top: y + offY + H / 2 - barLen / 2, width: 26 * scale, height: barLen, background: look.line, borderRadius: 8 * scale })} />}
      {pOut > 0.98 && <div style={abs({ left: node[0] - nodeS / 2, top: node[1] - nodeS / 2, width: nodeS, height: nodeS, background: look.line, opacity: live })} />}
      {pDot > 0 && <div style={abs({ left: x - 34 * scale, top: y - 34 * scale, width: 68 * scale, height: 68 * scale, borderRadius: 18 * scale, background: look.line, transform: `scale(${pDot})` })} />}
    </>
  );
}

/**
 * Name lockup for screens 2 and 4 (line 1 Medium, line 2 Extra Bold about 1.4x, BRAND.md 1). line 2 rises out of a
 * mask over a Digital Blue rule, line 1 drops in after it (Y3/Y4); the rule's end nodes breathe in the hold.
 */
export function NameLockup({ look, cx, cy = GS.cy, l1 = "BUILDERS", l2 = "FIRSTSOURCE", size1 = 230, p = 1, t = 0, L = 9, live = 1, align = "center" }) {
  const measure = useMeasure();
  const size2 = size1 * 1.4;
  const w1 = measure(l1, { weight: "medium", size: size1, tracking: -13 }), w2 = measure(l2, { weight: "extrabold", size: size2, tracking: -11 });
  const wMax = Math.max(w1, w2);
  const left = align === "center" ? cx - wMax / 2 : cx;
  const h = size1 * 0.72 + 50 + size2 * 0.72;
  const top = cy - h / 2 - 40;
  const p2 = env(p, 0, 0.6), p1 = env(p, 0.3, 0.85), pr = env(p, 0, 0.7);
  const y2 = top + size1 * 0.72 + 50;
  const ruleY = y2 + size2 * 0.72 + 90;
  const rw = (wMax + 220) * pr, rx = cx - rw / 2;
  const n = 30 + live * 6 * per(t, L, 1);
  const glide = live * 90 * per(t, L, 1, 0.25);
  return (
    <>
      <div style={abs({ left: 0, top: 0, width: GS.W, height: GS.H, opacity: p1, transform: `translateY(${(1 - p1) * -size1 * 0.6}px)` })}>
        <Type text={l1} weight="medium" size={size1} tracking={-13} fill={look.ink1} x={align === "center" ? cx - w1 / 2 : left} y={top} />
      </div>
      <div style={abs({ left: 0, top: 0, width: GS.W, height: GS.H, clipPath: `inset(0 0 ${GS.H - ruleY + 20}px 0)` })}>
        <div style={abs({ left: 0, top: 0, width: GS.W, height: GS.H, transform: `translateY(${(1 - p2) * size2 * 1.3}px)` })}>
          <Type text={l2} weight="extrabold" size={size2} tracking={-11} fill={look.ink} x={align === "center" ? cx - w2 / 2 : left} y={y2} />
        </div>
      </div>
      {pr > 0 && <div style={abs({ left: rx, top: ruleY - 3, width: rw, height: 6, background: look.line })} />}
      {pr > 0.98 && <>
        <div style={abs({ left: rx - n / 2, top: ruleY - n / 2, width: n, height: n, background: look.line })} />
        <div style={abs({ left: rx + rw - n / 2, top: ruleY - n / 2, width: n, height: n, background: look.line })} />
        <div style={abs({ left: cx - 90 + glide, top: ruleY - 9, width: 180, height: 18, background: look.line, borderRadius: 5 })} />
      </>}
    </>
  );
}

// ---------------------------------------------------------------- 3D geometry
const svgLoader = new SVGLoader();
const pathShapes = (d) => svgLoader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap((p) => SVGLoader.createShapes(p));

/** Swaps triangle winding after a mirror (keeps faces front-facing). */
export function flipWinding(geo) {
  if (geo.index) { const a = geo.index.array; for (let i = 0; i < a.length; i += 3) { const s = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = s; } geo.index.needsUpdate = true; return geo; }
  for (const at of Object.values(geo.attributes)) {
    const n = at.itemSize, arr = at.array;
    for (let i = 0; i < at.count; i += 3) for (let k = 0; k < n; k++) { const a1 = (i + 1) * n + k, a2 = (i + 2) * n + k; const s = arr[a1]; arr[a1] = arr[a2]; arr[a2] = s; }
    at.needsUpdate = true;
  }
  return geo;
}

/**
 * Brother 1816 glyphs as extruded geometry (world units = design px, y up, baseline at y 0, extruded toward +z from
 * z 0). Returns { glyphs: [{ geo, x, w }] (each glyph centred on its own x), width, capH }. Material groups:
 * 0 = faces, 1 = sides.
 */
export function textGlyphs(font, text, { weight = "extrabold", size = 300, tracking = 0, depth = 60, bevel = 0, curveSegments = 5 } = {}) {
  const lay = layoutLine(font, text, { weight, size, tracking });
  const s = size / 1000;
  const glyphs = [];
  const chars = [...text];
  lay.glyphs.forEach((g, i) => {
    const adv = (i < chars.length - 1 ? lay.glyphs[i + 1].x : lay.units) - g.x;
    if (!g.d) return;
    const shapes = pathShapes(g.d);
    if (!shapes.length) return;
    const geo = new THREE.ExtrudeGeometry(shapes, { depth: depth / s, bevelEnabled: bevel > 0, bevelThickness: bevel / s, bevelSize: (bevel * 0.7) / s, bevelSegments: 2, curveSegments });
    geo.scale(s, s, s);
    geo.computeBoundingBox();
    const bb = geo.boundingBox, mid = (bb.min.x + bb.max.x) / 2;
    geo.translate(-mid, 0, 0);
    glyphs.push({ geo, x: g.x * s + mid, w: adv * s, ch: chars[i] });
  });
  return { glyphs, width: lay.width, capH: 0.72 * size };
}
export const mergeAll = (geos) => mergeGeometries(geos, true);

/**
 * An SVG (e.g. the BFS logo) extruded per fill colour, centred on the origin, height `height` world units.
 * raise: { "#c8102e": 0.3 } lifts a colour's front face by that fraction of depth (avoids z-fighting with the white).
 * Returns { parts: [{ geo, color }], width, height }.
 */
export function svgGeometries(svgText, { height = 400, depth = 40, raise = {}, curveSegments = 8, recolor = {} } = {}) {
  const data = svgLoader.parse(svgText);
  const vb = (data.xml.getAttribute("viewBox") || "0 0 100 100").split(/[\s,]+/).map(Number);
  const s = height / vb[3];
  const byColor = {};
  for (const p of data.paths) {
    const fill = p.userData && p.userData.style ? p.userData.style.fill : null;
    if (!fill || fill === "none") continue;
    const hex = "#" + p.color.getHexString();
    const shapes = SVGLoader.createShapes(p);
    if (!shapes.length) continue;
    const lift = raise[hex] || 0;
    const geo = new THREE.ExtrudeGeometry(shapes, { depth: (depth * (1 + lift)) / s, bevelEnabled: false, curveSegments });
    geo.scale(s, -s, s);
    flipWinding(geo);
    geo.translate(-(vb[0] + vb[2] / 2) * s, (vb[1] + vb[3] / 2) * s, 0);
    (byColor[hex] = byColor[hex] || []).push(geo);
  }
  const parts = Object.entries(byColor).map(([hex, geos]) => ({ geo: mergeGeometries(geos, true), color: recolor[hex] || hex }));
  return { parts, width: vb[2] * s, height };
}

/** Rounded rectangle shape centred on (0, 0). */
export function roundedRectShape(w, h, r, path = new THREE.Shape()) {
  const x = -w / 2, y = -h / 2;
  r = Math.min(r, w / 2, h / 2);
  path.moveTo(x + r, y); path.lineTo(x + w - r, y); path.quadraticCurveTo(x + w, y, x + w, y + r);
  path.lineTo(x + w, y + h - r); path.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  path.lineTo(x + r, y + h); path.quadraticCurveTo(x, y + h, x, y + h - r);
  path.lineTo(x, y + r); path.quadraticCurveTo(x, y, x + r, y);
  return path;
}
/** Rounded rectangular frame (outline with thickness th) centred on (0, 0). */
export function roundedFrameShape(w, h, r, th) {
  const s = roundedRectShape(w, h, r);
  s.holes.push(roundedRectShape(w - th * 2, h - th * 2, Math.max(1, r - th), new THREE.Path()));
  return s;
}

/** Standard lighting for the GS 3D looks (daylight key from top-left-front, soft fill). */
export function GsLights({ look, key = 2.0, amb = 1.2 }) {
  const dark = look.key === "dark";
  return (
    <>
      <ambientLight intensity={amb} color={dark ? "#9DB4F0" : "#FFFFFF"} />
      <hemisphereLight args={["#FFFFFF", dark ? "#1D3070" : "#AEB9D6", 0.6]} />
      <directionalLight position={[-6000, 9000, 14000]} intensity={key} />
      <directionalLight position={[8000, -2000, 6000]} intensity={0.55} color={"#BFD6FF"} />
    </>
  );
}

export { C, rgba, abs, clamp, lerp, segment };
