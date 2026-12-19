// BFSNE27GS SoftShapes kit, round 3 (Agent B, 18 Dec 2026). Ian picked round 2's SoftShapes backplate (S27) as the
// best; this kit makes its variations (S35-S39). Calm 24 s exact loops, never white, centre card freezable.
//
// SoftField draws a field (CSS background), an optional glow, and layers of large translucent rounded shapes on
// depths. Each layer is drawn per canvas half (8640 px, under Chrome's 16384 px layer limit), mirrored on the right,
// masked to fade before the centre card, and blurred by depth. Motion modes:
//   inward  the layer travels toward the centre, exactly n of its periods P per loop (S27's motion)
//   rise    the layer travels upward, exactly n of its vertical periods P per loop
// Shape: { x, y, w, h, c, a, r (corner radius, default 48), ol (offset Digital Blue outline), line (outline only,
// no fill: colour c, alpha a), bar (Digital Blue accent bar), node (small square on the outline corner) }.
// layer.blur may be a number or a function of t (focus breathing). Everything is periodic in L.
import React from "react";
import { GS, per, RoundOutline, rgba, C, abs } from "./gs.jsx";

const W = GS.W, H = GS.H, HALF = W / 2;

function Shapes({ layer, li, t, L, mirror, P }) {
  return layer.shapes.map((S0, i) => {
    const S = mirror ? { ...S0, x: P - S0.x - S0.w } : S0;
    const r = S.r ?? 48;
    const wob = layer.wob ?? 30;
    const dy = wob * per(t, L, 1, i * 0.3 + li * 0.17), dx = (layer.mode === "rise" ? wob : 0) * per(t, L, 1, i * 0.23 + li * 0.11 + 0.25);
    const ox = (mirror ? -1 : 1) * (40 + 10 * per(t, L, 2, i * 0.2)), oy = 40 + 10 * per(t, L, 2, i * 0.2 + 0.3);
    const X = S.x + dx, Y = S.y + dy;
    const olCol = S.olc || rgba(C.digital_blue, 0.8);
    return (
      <React.Fragment key={i}>
        {S.ol && <RoundOutline x={X + ox} y={Y + oy} w={S.w} h={S.h} r={r * 0.85} color={olCol} width={7} />}
        {S.line
          ? <RoundOutline x={X} y={Y} w={S.w} h={S.h} r={r} color={rgba(S.c, S.a)} width={S.lw || 8} />
          : <div style={abs({ left: X, top: Y, width: S.w, height: S.h, background: rgba(S.c, S.a), borderRadius: r })} />}
        {S.bar && <div style={abs({ left: mirror ? X + S.w + ox - 13 : X + ox - 13, top: Y + oy + S.h / 2 - 100, width: 26, height: 200 + 30 * per(t, L, 2, 0.4), background: C.digital_blue, borderRadius: 8 })} />}
        {S.node && <div style={abs({ left: (mirror ? X + S.w : X) + (S.line ? 0 : ox) - 22, top: Y + (S.line ? 0 : oy) - 22, width: 44, height: 44, background: S.node })} />}
      </React.Fragment>
    );
  });
}

function Layer({ layer, li, t, L, mirror, fadeAt }) {
  const P = layer.P, n = layer.n ?? 1, copies = [];
  const s = (((t / L) * P * n) % P + P) % P;
  if (layer.mode === "rise") {
    const k1 = Math.ceil(H / P) + 1;
    for (let k = -1; k < k1; k++) {
      const top = -s + k * P;
      copies.push(<div key={k} style={abs({ left: 0, top, width: HALF, height: P })}><Shapes layer={layer} li={li} t={t} L={L} mirror={mirror} P={HALF} /></div>);
    }
  } else {
    const k1 = Math.ceil(HALF / P) + 1;
    for (let k = -1; k < k1; k++) {
      const left = s + k * P;
      copies.push(<div key={k} style={abs({ left: mirror ? HALF - left - P : left, top: 0, width: P, height: H })}><Shapes layer={layer} li={li} t={t} L={L} mirror={mirror} P={P} /></div>);
    }
  }
  const mask = `linear-gradient(${mirror ? 270 : 90}deg, #000 0px, #000 ${fadeAt - 1800}px, transparent ${fadeAt}px)`;
  const blur = typeof layer.blur === "function" ? layer.blur(t) : layer.blur;
  return (
    <div style={abs({ left: mirror ? HALF : 0, top: 0, width: HALF, height: H, overflow: "hidden", WebkitMaskImage: mask, maskImage: mask,
      filter: blur > 0.5 ? `blur(${blur}px)` : undefined, opacity: layer.opacity ?? 1 })}>{copies}</div>
  );
}

/** field: CSS background (string or function of t). glow: { c, a, w, h } radial glow behind the centre, or null. */
export function SoftField({ t, L = 24, layers, field, glow = { c: C.accent_blue, a: 0.35 }, fadeAt = 6600 }) {
  const bg = typeof field === "function" ? field(t) : field;
  return (
    <>
      <div style={abs({ left: 0, top: 0, width: W, height: H, background: bg })} />
      {glow && <div style={abs({ left: W / 2 - (glow.w || 14000) / 2, top: H / 2 - (glow.h || 4800) / 2, width: glow.w || 14000, height: glow.h || 4800, opacity: glow.a,
        background: `radial-gradient(closest-side, ${rgba(glow.c, 0.6)}, ${rgba(glow.c, 0)})` })} />}
      {layers.map((ly, i) => <Layer key={i} layer={ly} li={i} t={t} L={L} fadeAt={ly.fadeAt ?? fadeAt} />)}
      {layers.map((ly, i) => <Layer key={`m${i}`} layer={ly} li={i} t={t} L={L} fadeAt={ly.fadeAt ?? fadeAt} mirror />)}
    </>
  );
}
