// BFS brand-system kit for DOM (2.5D) code-built shots: the 2026 brand update (guide BFS-26-68850 p8-9) in motion.
// Built 17 Dec 2026 by Agent A for the brand-update concepts (BFSNE27HALL S80-S84, BFSNE27CYL S85-S89).
//
//   Type        Brother 1816 as outlines from brother1816_glyphs.json (BRAND.md 2). Missing glyphs fall back:
//               Bold digits = Regular digits emboldened with a stroke (stand-ins until BFS sends the OTFs), "+" and
//               "~" drawn, "TM" = Regular superscript.
//   Elements    OneDot, PlanFrame (thin Digital Blue frame with square nodes, draws on), BuilderTab, ScrollBar,
//               ContentBox (white box, "Built for How You Build", CTA pill), ProductChip, PhotoCard (rounded photo
//               with an optional cut-out that may break chosen edges, Y2), SeeCard (see-through tinted card, no
//               background blur: glass isn't in the brand).
//   Motion      Scene/Layer: a parallax camera (layers at depth z, camera pans and dollies). WrapLayer: a layer that
//               scrolls around a wrapping screen and repeats with a period, seamless (N26). MotionBlur: directional
//               blur from the true velocity (sampled from the motion function at t and t - 1 frame), 180-degree
//               shutter, off when still.
//
// Everything is a pure function of the frame (mograph/README.md). Coordinates are design pixels (meta.design).
import React, { createContext, useContext, useEffect, useId, useState } from "react";
import { AbsoluteFill, Img, continueRender, delayRender, cancelRender, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, lerp, segment, cubicInOut, BFS_EASE } from "./math.js";
import tokens from "../../clients/BFS/brand_tokens.json";

export const C = Object.fromEntries(Object.entries(tokens.colors).map(([k, v]) => [k, v.hex]));
export const EASE = { ...BFS_EASE, inOut: cubicInOut };
export const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
const abs = (s) => ({ position: "absolute", ...s });

/** Eased 0..1 progress through [a, b]. */
export const env = (t, a, b, ease = cubicInOut) => ease(segment(t, a, b));
/** In over [a, a + inD], out over [b - outD, b]: 0..1..0. */
export const hold = (t, a, b, inD = 0.8, outD = 0.8, ease = cubicInOut) => Math.min(env(t, a, a + inD, ease), 1 - env(t, b - outD, b, ease));

// ---------------------------------------------------------------- time + JSON assets
export function useClock() {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  return { t: frame / fps, frame, fps, outW: width };
}

/** Loads the JSON assets ({ name: url } where url ends .json) before the first frame. Images stay URLs (use <Img>). */
export function useJson(assets) {
  const [data, setData] = useState(null);
  const [h] = useState(() => delayRender("bfs: loading json", { timeoutInMilliseconds: 120000 }));
  useEffect(() => {
    let live = true;
    Promise.all(Object.entries(assets).filter(([, u]) => /\.json$/i.test(u)).map(async ([k, u]) => [k, await (await fetch(u)).json()]))
      .then((pairs) => { if (live) { setData(Object.fromEntries(pairs)); continueRender(h); } })
      .catch((e) => cancelRender(e));
    return () => { live = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return data;
}

// ---------------------------------------------------------------- type (Brother 1816 outlines)
const FontCtx = createContext(null);
export const FontProvider = ({ font, children }) => <FontCtx.Provider value={font}>{children}</FontCtx.Provider>;
const CAP = 0.72; // cap height / em

// Drawn stand-ins for glyphs no weight has (units/em 1000, y up). Weight-aware stem.
const drawn = (ch, stem) => {
  const s = stem;
  if (ch === "+") return { d: `M${300 - s / 2} 90H${300 + s / 2}V${330 - s / 2}H540V${330 + s / 2}H${300 + s / 2}V570H${300 - s / 2}V${330 + s / 2}H60V${330 - s / 2}H${300 - s / 2}Z`, w: 600 };
  if (ch === "~") return { d: `M60 300C110 420 200 430 300 360C400 290 490 300 540 420L540 ${420 + s}C490 ${300 + s} 400 ${290 + s} 300 ${360 + s}C200 ${430 + s} 110 ${420 + s} 60 ${300 + s}Z`, w: 600 };
  return null;
};
const STEM = { bold: 130, extrabold: 160, medium: 100, regular: 80, book: 70 };
const FALLBACK = {
  bold: [["bold", 0], ["extrabold", 0], ["regular", 46], ["medium", 26]],
  extrabold: [["extrabold", 0], ["bold", 22], ["regular", 64]],
  medium: [["medium", 0], ["regular", 18], ["bold", -1]],
  regular: [["regular", 0], ["medium", -1], ["book", 8], ["bold", -1]],
  book: [["book", 0], ["regular", 0], ["medium", -1]],
};

/** Lays out one line. Returns { glyphs: [{ d, x, stroke }], width (px), size, capH }. tracking in 1/1000 em. */
export function layoutLine(font, text, { weight = "bold", size = 100, tracking = 0 } = {}) {
  const s = size / 1000;
  let x = 0;
  const glyphs = [];
  const chars = [...text];
  chars.forEach((ch, i) => {
    let g = null, stroke = 0;
    for (const [w, st] of FALLBACK[weight] || FALLBACK.bold) {
      const gg = font[w] && (font[w][ch] || (ch === "'" && font[w]["’"]));
      if (gg) { g = gg; stroke = Math.max(0, st); break; }
    }
    if (!g) { g = drawn(ch, STEM[weight] || 120); stroke = 0; }
    if (!g) g = { d: "", w: 300 };
    glyphs.push({ d: g.d, x: x + stroke / 2, stroke });
    x += g.w + stroke + (i < chars.length - 1 ? tracking : 0);
  });
  return { glyphs, width: x * s, size, capH: CAP * size, units: x };
}

/**
 * One line of type. (x, y) = left (or centre/right per align) of the cap top. Draws in an SVG sized to the line.
 * runs: optional [{ text, weight, fill }] for "Mix" lines (Regular + Bold in one line, guide p2).
 */
export function Type({ text, runs, weight = "bold", size = 100, tracking = 0, fill = C.limestone_white, x = 0, y = 0, align = "left", style, opacity = 1 }) {
  const font = useContext(FontCtx);
  const parts = (runs || [{ text, weight, fill }]).map((r) => ({ ...r, lay: layoutLine(font, r.text, { weight: r.weight || weight, size, tracking }) }));
  const gap = (tracking / 1000) * size;
  const width = parts.reduce((a, p) => a + p.lay.width, 0) + gap * (parts.length - 1);
  const capH = CAP * size, pad = size * 0.3;
  const left = align === "center" ? x - width / 2 : align === "right" ? x - width : x;
  const s = size / 1000;
  let cx = 0;
  return (
    <svg width={width + pad * 2} height={size * 1.25 + pad} viewBox={`${-pad} ${-pad} ${width + pad * 2} ${size * 1.25 + pad}`}
      style={abs({ left: left - pad, top: y - pad, overflow: "visible", opacity, ...style })}>
      {parts.map((p, k) => {
        const ox = cx; cx += p.lay.width + gap;
        return p.lay.glyphs.map((g, i) => (
          <path key={`${k}-${i}`} d={g.d} transform={`translate(${ox + g.x * s} ${capH}) scale(${s} ${-s})`}
            fill={p.fill || fill} stroke={g.stroke ? p.fill || fill : "none"} strokeWidth={g.stroke} strokeLinejoin="round" />
        ));
      })}
    </svg>
  );
}
/** Width of a line in px (for layout). */
export function useMeasure() {
  const font = useContext(FontCtx);
  return (text, o) => layoutLine(font, text, o).width;
}

/** Superscript TM after a Bold line (Regular "TM", about 0.2x the line size, BRAND.md 2). */
export const TM = ({ x, y, size, fill = C.limestone_white }) => <Type text="TM" weight="regular" size={size * 0.2} x={x + size * 0.04} y={y} fill={fill} />;

// ---------------------------------------------------------------- brand elements
/** The One Dot: small square at a headline's top-left (guide p8). (x, y) = the cap-top-left of the headline. */
export function OneDot({ x, y, capH, color = C.digital_blue, p = 1 }) {
  const s = capH * 0.34;
  const k = clamp(p);
  return <div style={abs({ left: x - s * 0.42, top: y - s * 0.42, width: s, height: s, background: color, borderRadius: s * 0.08, transform: `scale(${k})`, opacity: k > 0 ? 1 : 0 })} />;
}

/**
 * A thin plan frame (guide p9: strokes and frames inspired by building drawings). Draws on from `from`
 * ("tl", "tr", "bl", "br" corner) as p goes 0..1. Optional square nodes on corners, and a thick bar (`bar`:
 * { side: "top"|"bottom"|"left"|"right", at: 0..1, len, color, thick }).
 */
export function PlanFrame({ x, y, w, h, p = 1, color = C.digital_blue, width = 3, radius = 10, nodes = false, nodeSize = 16, bar, from = "tl", opacity = 1, nodeP }) {
  const per = 2 * (w + h);
  const k = clamp(p);
  // path starting at the chosen corner, clockwise
  const starts = { tl: [0, 0], tr: [w, 0], br: [w, h], bl: [0, h] };
  const order = ["tl", "tr", "br", "bl"];
  const i0 = order.indexOf(from);
  const pts = [0, 1, 2, 3, 4].map((i) => starts[order[(i0 + i) % 4]]);
  const r = Math.min(radius, w / 2, h / 2);
  const seg = (a, b) => `L${b[0]} ${b[1]}`;
  const d = `M${pts[0][0]} ${pts[0][1]}` + pts.slice(1).map((b, i) => seg(pts[i], b)).join("");
  const np = nodeP === undefined ? clamp((k - 0.6) / 0.4) : clamp(nodeP);
  return (
    <div style={abs({ left: x, top: y, width: w, height: h, opacity })}>
      <svg width={w} height={h} style={abs({ left: 0, top: 0, overflow: "visible" })}>
        <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeDasharray={`${per} ${per}`} strokeDashoffset={per * (1 - k)} rx={r} />
      </svg>
      {nodes && ["tl", "tr", "br", "bl"].map((c) => {
        const [nx, ny] = starts[c];
        const s = nodeSize * np;
        return <div key={c} style={abs({ left: nx - s / 2, top: ny - s / 2, width: s, height: s, background: color })} />;
      })}
      {bar && (() => {
        const t = bar.thick || width * 5, len = (bar.len || 120) * clamp((k - 0.3) / 0.5);
        const horiz = bar.side === "top" || bar.side === "bottom";
        const at = bar.at === undefined ? 0.5 : bar.at;
        const st = horiz
          ? { left: w * at - len / 2, top: (bar.side === "top" ? 0 : h) - t / 2, width: len, height: t }
          : { left: (bar.side === "left" ? 0 : w) - t / 2, top: h * at - len / 2, width: t, height: len };
        return <div style={abs({ ...st, background: bar.color || C.builder_blue, borderRadius: t * 0.15 })} />;
      })()}
    </div>
  );
}

/** A straight plan line from (x1, y1) to (x2, y2) that draws on, with optional square nodes at both ends. */
export function PlanLine({ x1, y1, x2, y2, p = 1, color = C.digital_blue, width = 3, nodes = false, nodeSize = 14 }) {
  const k = clamp(p);
  const ex = lerp(x1, x2, k), ey = lerp(y1, y2, k);
  const s = nodeSize;
  return (
    <>
      <svg style={abs({ left: 0, top: 0, width: 1, height: 1, overflow: "visible" })}>
        <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={width} strokeLinecap="square" />
      </svg>
      {nodes && k > 0 && <div style={abs({ left: x1 - s / 2, top: y1 - s / 2, width: s, height: s, background: color })} />}
      {nodes && k > 0.98 && <div style={abs({ left: x2 - s / 2, top: y2 - s / 2, width: s, height: s, background: color })} />}
    </>
  );
}

/** A polyline (orthogonal plan route) that draws on by length. points: [[x, y], ...]. */
export function PlanRoute({ points, p = 1, color = C.digital_blue, width = 3, nodes = [], nodeSize = 18, nodeColor }) {
  const lens = points.slice(1).map((b, i) => Math.hypot(b[0] - points[i][0], b[1] - points[i][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  const k = clamp(p);
  const d = "M" + points.map((q) => `${q[0]} ${q[1]}`).join("L");
  // node i shows once the route has reached it
  let acc = 0;
  const reach = [0, ...lens.map((l) => (acc += l))].map((v) => v / total);
  return (
    <>
      <svg style={abs({ left: 0, top: 0, width: 1, height: 1, overflow: "visible" })}>
        <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="miter" strokeDasharray={`${total} ${total}`} strokeDashoffset={total * (1 - k)} />
      </svg>
      {nodes.map((ni) => {
        const s = nodeSize * clamp((k - reach[ni]) * 12 + (ni === 0 && k > 0 ? 1 : 0));
        const q = points[ni];
        return s > 0 && <div key={ni} style={abs({ left: q[0] - s / 2, top: q[1] - s / 2, width: s, height: s, background: nodeColor || color })} />;
      })}
    </>
  );
}
/** Point at progress u (0..1, by length) along a route. */
export function routeAt(points, u) {
  const lens = points.slice(1).map((b, i) => Math.hypot(b[0] - points[i][0], b[1] - points[i][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  let d = clamp(u) * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) { const f = lens[i] ? d / lens[i] : 0; return [lerp(points[i][0], points[i + 1][0], f), lerp(points[i][1], points[i + 1][1], f)]; }
    d -= lens[i];
  }
  return points[points.length - 1];
}

/** Scroll Bar: a short thick bar on a box edge (guide p9). Vertical by default; p grows it from its centre. */
export function ScrollBar({ x, y, len = 90, thick = 14, color = C.digital_blue, vertical = true, p = 1 }) {
  const k = clamp(p), L = len * k;
  return vertical
    ? <div style={abs({ left: x - thick / 2, top: y + (len - L) / 2, width: thick, height: L, background: color, borderRadius: thick * 0.2 })} />
    : <div style={abs({ left: x + (len - L) / 2, top: y - thick / 2, width: L, height: thick, background: color, borderRadius: thick * 0.2 })} />;
}

/**
 * Builder Tab (guide p9-11): a vertical label in a thin bracket frame on a card edge, reading bottom to top.
 * (x, y) = top-left of the tab's frame; h = its length; side = which side the bracket opens to.
 */
export function BuilderTab({ x, y, h, text, size = 34, color = C.graphite, line = C.graphite, lineW = 2.5, p = 1, side = "left", textP }) {
  const k = clamp(p), tp = textP === undefined ? clamp((k - 0.4) / 0.6) : clamp(textP);
  const w = size * 1.9;
  const measure = useMeasure();
  const tw = measure(text, { weight: "bold", size, tracking: 0 });
  return (
    <div style={abs({ left: x, top: y, width: w, height: h })}>
      <PlanFrame x={0} y={0} w={w} h={h} p={k} color={line} width={lineW} radius={8} from={side === "left" ? "tr" : "tl"} />
      <div style={abs({ left: w / 2, top: h / 2, width: 0, height: 0, transform: "rotate(-90deg)", opacity: tp })}>
        <Type text={text} weight="bold" size={size} fill={color} x={-tw / 2} y={-size * CAP / 2} />
      </div>
    </div>
  );
}

/** Graphite label chip ("Trusses", guide p10-13) or a light chip ("DIGITAL TOOLS", Capabilities_Motion). */
export function Chip({ x, y, text, size = 30, bg = C.graphite, fg = C.limestone_white, weight = "medium", padX = 0.75, opacity = 1, caps = false }) {
  const measure = useMeasure();
  const tx = caps ? text.toUpperCase() : text;
  const tw = measure(tx, { weight, size });
  const h = size * 1.55, w = tw + size * padX * 2;
  return (
    <div style={abs({ left: x, top: y, width: w, height: h, background: bg, borderRadius: size * 0.16, opacity })}>
      <Type text={tx} weight={weight} size={size} fill={fg} x={size * padX} y={(h - size * CAP) / 2} />
    </div>
  );
}
export function chipWidth(measure, text, { size = 30, weight = "medium", padX = 0.75 } = {}) { return measure(text, { weight, size }) + size * padX * 2; }

/**
 * Photo card: a rounded rectangle cropping a photo (object-fit cover with a focus point), optionally with a cut-out
 * layer (same framing) that may break the card on the edges listed in `pop` (Y2: crop the other edges flush).
 * reveal: 0..1 grows the card's visible area from `revealFrom` ("bottom": the background-extend reveal rises).
 */
export function PhotoCard({ x, y, w, h, src, cut, focus = [0.5, 0.5], radius = 26, zoom = 1, pan = [0, 0], reveal = 1, revealFrom = "bottom",
  pop = [], popPad = 400, shadow = false, opacity = 1, border, children, imgW, imgH }) {
  const r = clamp(reveal);
  // visible window inside the card
  const vis = { left: 0, top: 0, right: 0, bottom: 0 };
  if (revealFrom === "bottom") vis.top = h * (1 - r);
  if (revealFrom === "top") vis.bottom = h * (1 - r);
  if (revealFrom === "left") vis.right = w * (1 - r);
  if (revealFrom === "right") vis.left = w * (1 - r);
  if (revealFrom === "center") { vis.left = vis.right = (w * (1 - r)) / 2; vis.top = vis.bottom = (h * (1 - r)) / 2; }
  const imgStyle = (z) => {
    // cover: scale the image to cover the card, then zoom about the focus point
    const ar = imgW && imgH ? imgW / imgH : null;
    let iw = w, ih = h;
    if (ar) { if (w / h > ar) { iw = w; ih = w / ar; } else { ih = h; iw = h * ar; } }
    iw *= z; ih *= z;
    const left = (w - iw) * focus[0] + pan[0], top = (h - ih) * focus[1] + pan[1];
    return { left, top, width: iw, height: ih };
  };
  const im = imgStyle(zoom);
  const clipCard = `inset(${vis.top}px ${vis.right}px ${vis.bottom}px ${vis.left}px round ${radius}px)`;
  const ext = (side) => (pop.includes(side) ? popPad : 0);
  const clipCut = `inset(${vis.top - ext("top")}px ${vis.right - ext("right")}px ${vis.bottom - ext("bottom")}px ${vis.left - ext("left")}px round ${radius}px)`;
  return (
    <div style={abs({ left: x, top: y, width: w, height: h, opacity })}>
      {shadow && r > 0 && <div style={abs({ left: vis.left, top: vis.top, width: w - vis.left - vis.right, height: h - vis.top - vis.bottom, borderRadius: radius, boxShadow: "0 18px 50px rgba(0,0,0,0.28)" })} />}
      <div style={abs({ left: 0, top: 0, width: w, height: h, clipPath: clipCard, overflow: "hidden", borderRadius: radius })}>
        {src && <Img src={src} style={abs({ ...im, maxWidth: "none" })} />}
        {children}
      </div>
      {border && r > 0 && <div style={abs({ left: vis.left, top: vis.top, width: w - vis.left - vis.right, height: h - vis.top - vis.bottom, borderRadius: radius, border })} />}
      {cut && <div style={abs({ left: 0, top: 0, width: w, height: h, clipPath: clipCut })}><Img src={cut} style={abs({ ...im, maxWidth: "none" })} /></div>}
    </div>
  );
}

/**
 * See-through card (the "transparency card"): a tinted, partly transparent panel with a thin edge, so what is
 * behind it stays visible. No background blur (glass isn't in the brand).
 */
export function SeeCard({ x, y, w, h, tint = C.builder_blue, alpha = 0.72, edge = C.digital_blue, edgeW = 2, radius = 14, opacity = 1, children, style }) {
  return (
    <div style={abs({ left: x, top: y, width: w, height: h, opacity, ...style })}>
      <div style={abs({ left: 0, top: 0, width: w, height: h, background: rgba(tint, alpha), borderRadius: radius, border: edge ? `${edgeW}px solid ${rgba(edge, 0.9)}` : "none", boxSizing: "border-box" })} />
      {children}
    </div>
  );
}

/**
 * Content box (guide p10-15): white rounded box with the sentence-case lockup ("Built for How" Regular +
 * "You Build" Bold), body lines (Regular), a Scroll Bar on the left edge and an optional CTA pill
 * (bldr.com/Builders) hanging off the bottom right, plus the offset plan frame around it.
 */
export function ContentBox({ x, y, w, title = [["Built for How ", "regular"], ["You Build", "bold"]], body = [], size = 40, p = 1, bar = C.safety_green,
  cta = "bldr.com/Builders", ctaColor = C.safety_green, ctaText = C.dark_navy, frame = C.builder_blue, bg = "#FFFFFF", fg = C.builder_blue, bodyFg = C.graphite, alpha = 1 }) {
  const k = clamp(p);
  const pad = size * 0.8, lh = size * 0.62 * 1.42, bodySize = size * 0.62;
  const h = pad * 1.6 + size * CAP + (body.length ? size * 0.5 + body.length * lh : 0) + pad * 0.6;
  const measure = useMeasure();
  const ctaW = measure(cta, { weight: "bold", size: bodySize }) + bodySize * 1.6, ctaH = bodySize * 1.7;
  const reveal = clamp(k * 1.4);
  return (
    <div style={abs({ left: x, top: y, width: w, height: h })}>
      {frame && <PlanFrame x={-size * 0.35} y={size * 0.35} w={w + size * 0.7} h={h + size * 0.35} p={clamp((k - 0.15) / 0.6)} color={frame} width={2.5} radius={10} from="bl" />}
      <div style={abs({ left: 0, top: 0, width: w, height: h, background: bg, opacity: alpha, borderRadius: size * 0.25, clipPath: `inset(0 ${w * (1 - reveal)}px 0 0 round ${size * 0.25}px)` })} />
      <div style={abs({ left: 0, top: 0, width: w, height: h, clipPath: `inset(0 ${w * (1 - reveal)}px 0 0)` })}>
        <Type runs={title.map(([t, wgt]) => ({ text: t, weight: wgt, fill: fg }))} size={size} x={pad} y={pad} tracking={0} />
        {body.map((line, i) => <Type key={i} text={line} weight="regular" size={bodySize} fill={bodyFg} x={pad} y={pad + size * CAP + size * 0.5 + i * lh} opacity={clamp((k - 0.45 - i * 0.06) / 0.25)} />)}
      </div>
      {bar && <ScrollBar x={0} y={pad * 0.9} len={size * 1.6} thick={size * 0.28} color={bar} p={clamp((k - 0.3) / 0.3)} />}
      {cta && (
        <div style={abs({ left: w - ctaW - pad * 0.8, top: h - ctaH * 0.35, width: ctaW, height: ctaH, background: ctaColor, borderRadius: ctaH * 0.16, opacity: clamp((k - 0.7) / 0.2), transform: `translateY(${(1 - clamp((k - 0.7) / 0.3)) * 20}px)` })}>
          <Type text={cta} weight="bold" size={bodySize} fill={ctaText} x={ctaW / 2} y={(ctaH - bodySize * CAP) / 2} align="center" />
        </div>
      )}
    </div>
  );
}
export const contentBoxHeight = (size, lines) => { const pad = size * 0.8, lh = size * 0.62 * 1.42; return pad * 1.6 + size * CAP + (lines ? size * 0.5 + lines * lh : 0) + pad * 0.6; };

/**
 * The two-line headline (BRAND.md 1): line 1 Medium (or Bold), line 2 Bold about 1.4x taller, One Dot at line 1's
 * top-left. p1 / p2 / pd: 0..1 entrances (line 1 drops in, line 2 rises, dot pops). Returns the block.
 */
export function Headline({ x, y, l1, l2, size1 = 90, ratio = 1.4, w1 = "medium", c1 = C.builder_blue, c2 = C.limestone_white, dot = C.digital_blue,
  p1 = 1, p2 = 1, pd = 1, tm = false, gap = 0.1, align = "left", track1 = -13, track2 = -11, clip2, shadow2 = true }) {
  const measure = useMeasure();
  const size2 = size1 * ratio;
  const wl1 = measure(l1, { weight: w1, size: size1, tracking: track1 }), wl2 = measure(l2, { weight: "bold", size: size2, tracking: track2 });
  const xl1 = align === "center" ? x - wl1 / 2 : x, xl2 = align === "center" ? x - wl2 / 2 : x;
  const y2 = y + size1 * CAP + size1 * gap * 2.2;
  const e1 = clamp(p1), e2 = clamp(p2);
  return (
    <>
      {dot && <OneDot x={xl1} y={y} capH={size1 * CAP} color={dot} p={pd} />}
      <div style={abs({ left: 0, top: 0, width: "100%", height: "100%", opacity: e1, transform: `translateY(${(1 - e1) * -size1 * 0.5}px)` })}>
        <Type text={l1} weight={w1} size={size1} tracking={track1} fill={c1} x={xl1} y={y} />
      </div>
      <div style={abs({ left: 0, top: 0, width: "100%", height: "100%", clipPath: clip2, opacity: clamp(e2 * 3) })}>
        <div style={abs({ left: 0, top: 0, transform: `translateY(${(1 - e2) * size2 * 0.6}px)` })}>
          <Type text={l2} weight="bold" size={size2} tracking={track2} fill={c2} x={xl2} y={y2} style={shadow2 ? { filter: `drop-shadow(0 ${size2 * 0.06}px ${size2 * 0.1}px rgba(0,0,0,0.28))` } : undefined} />
          {tm && <TM x={xl2 + wl2} y={y2} size={size2} fill={c2} />}
        </div>
      </div>
    </>
  );
}
export function headlineMetrics(measure, l1, l2, { size1 = 90, ratio = 1.4, w1 = "medium", gap = 0.1, track1 = -13, track2 = -11 } = {}) {
  const size2 = size1 * ratio;
  return { w1: measure(l1, { weight: w1, size: size1, tracking: track1 }), w2: measure(l2, { weight: "bold", size: size2, tracking: track2 }), y2: size1 * CAP + size1 * gap * 2.2, h: size1 * CAP + size1 * gap * 2.2 + size2 * CAP, size2 };
}

/** BFS logo (staged SVG URL). h = height in px; the horizontal logo is about 4.0x wide. */
export const Logo = ({ src, x, y, h, opacity = 1, ar = 160.6 / 40 }) => <Img src={src} style={abs({ left: x, top: y, height: h, width: h * ar, opacity })} />;

// ---------------------------------------------------------------- motion blur
/**
 * Directional motion blur for its children. v = [vx, vy] in screen design px per frame; shutter 0.5 (180 deg).
 * The blur is applied in the element's local space, so pass `scale` when the element sits inside a scaled layer.
 */
export function MotionBlur({ v = [0, 0], shutter = 0.5, scale = 1, children, style, gain = 1 }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const sx = (Math.abs(v[0]) * shutter * 0.35 * gain) / scale, sy = (Math.abs(v[1]) * shutter * 0.35 * gain) / scale;
  const on = sx > 0.25 || sy > 0.25;
  return (
    <div style={abs({ left: 0, top: 0, width: "100%", height: "100%", filter: on ? `url(#mb${id})` : undefined, ...style })}>
      {on && (
        <svg width="0" height="0" style={abs({ left: 0, top: 0 })}>
          <filter id={`mb${id}`} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={`${sx.toFixed(2)} ${sy.toFixed(2)}`} />
          </filter>
        </svg>
      )}
      {children}
    </div>
  );
}

/**
 * Moves its children along pos(t) = [x, y] (design px, an offset) and blurs them by the true velocity.
 * Use for card moves and transitions; extra transforms via `transform(t)` (string) e.g. scale.
 */
export function Move({ pos, t, fps, children, gain = 1, scale = 1, opacity = 1 }) {
  const [x, y] = pos(t), [px, py] = pos(t - 1 / fps);
  return (
    <div style={abs({ left: 0, top: 0, width: "100%", height: "100%", transform: `translate(${x}px, ${y}px)`, opacity })}>
      <MotionBlur v={[x - px, y - py]} gain={gain} scale={scale}>{children}</MotionBlur>
    </div>
  );
}

// ---------------------------------------------------------------- parallax camera
const SceneCtx = createContext(null);
/**
 * A parallax scene. cam(t) -> { x, y, z } : camera pan (design px at the z = 0 plane) and dolly (toward the
 * scene). A Layer at depth z (toward the viewer) scales by f = D / (D - cam.z - z) about the screen centre, so
 * nearer layers move and grow faster (true perspective for flat layers, no fake extrusion).
 */
export function Scene({ W, H, cam, D = 2400, t, fps, children, background }) {
  return (
    <div style={abs({ left: 0, top: 0, width: W, height: H, overflow: "hidden", background })}>
      <SceneCtx.Provider value={{ W, H, cam, D, t, fps }}>{children}</SceneCtx.Provider>
    </div>
  );
}
const layerXform = (s, z, tt) => {
  const c = s.cam(tt);
  const f = s.D / (s.D - (c.z || 0) - z);
  return { f, tx: s.W / 2 - (s.W / 2 + c.x) * f, ty: s.H / 2 - (s.H / 2 + c.y) * f };
};
export function Layer({ z = 0, children, blur = true, gain = 1, opacity = 1 }) {
  const s = useContext(SceneCtx);
  const a = layerXform(s, z, s.t), b = layerXform(s, z, s.t - 1 / s.fps);
  // velocity of the screen centre point
  const cx = s.W / 2, cy = s.H / 2;
  const vx = (cx * a.f + a.tx) - (cx * b.f + b.tx), vy = (cy * a.f + a.ty) - (cy * b.f + b.ty);
  return (
    <div style={abs({ left: 0, top: 0, width: s.W, height: s.H, transformOrigin: "0 0", transform: `translate(${a.tx}px, ${a.ty}px) scale(${a.f})`, opacity })}>
      {blur ? <MotionBlur v={[vx, vy]} scale={a.f} gain={gain}>{children}</MotionBlur> : children}
    </div>
  );
}

/**
 * A layer on a wrapping screen (cylinder): content laid out in [0, period) repeats every `period` px and scrolls
 * by shift(t) px (positive = to the right). Seamless when the shot's width is a multiple of the period. Blurs by
 * the scroll speed.
 */
export function WrapLayer({ W, H, period, shift, t, fps, children, gain = 1, opacity = 1, blur = true }) {
  const s = shift(t), ds = s - shift(t - 1 / fps);
  const o = ((s % period) + period) % period;
  const n = Math.ceil(W / period) + 1;
  const copies = [];
  for (let i = -1; i < n; i++) copies.push(<div key={i} style={abs({ left: o + i * period, top: 0, width: period, height: H })}>{children}</div>);
  return (
    <div style={abs({ left: 0, top: 0, width: W, height: H, opacity })}>
      {blur ? <MotionBlur v={[ds, 0]} gain={gain}>{copies}</MotionBlur> : copies}
    </div>
  );
}

/** A design-space DOM root scaled to the output size (like lib/three.jsx DesignSpace, with clipping). */
export function Stage({ W, H, children, background }) {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: background || "transparent", overflow: "hidden" }}>
      <div style={abs({ left: 0, top: 0, width: W, height: H, transform: `scale(${width / W})`, transformOrigin: "0 0", overflow: "hidden" })}>{children}</div>
    </AbsoluteFill>
  );
}

/** A subtle plan grid (Capabilities_Motion background). */
export function PlanGrid({ W, H, step = 64, color = "rgba(20,192,255,0.07)", major = 4, majorColor = "rgba(20,192,255,0.12)", width = 1.5 }) {
  return (
    <div style={abs({ left: 0, top: 0, width: W, height: H,
      backgroundImage: `linear-gradient(${majorColor} ${width}px, transparent ${width}px), linear-gradient(90deg, ${majorColor} ${width}px, transparent ${width}px), linear-gradient(${color} ${width * 0.7}px, transparent ${width * 0.7}px), linear-gradient(90deg, ${color} ${width * 0.7}px, transparent ${width * 0.7}px)`,
      backgroundSize: `${step * major}px ${step * major}px, ${step * major}px ${step * major}px, ${step}px ${step}px, ${step}px ${step}px` })} />
  );
}

export { abs, lerp, clamp, segment };
