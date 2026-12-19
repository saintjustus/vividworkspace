// BFSNE27GS S34 R3Bump1V5_KineticType: round 3, Logo bumper 1 V5 = Bumper 1 V2 + elements of Bumper 5 (S25 KineticType).
// Owner: B. 2D mograph in DOM. Kit: mograph/lib/gs_takeover.jsx.
// From Bumper 5: BUILT / FOR / HOW / YOU / BUILD slam onto the screen pairs (1 + 5 -> 2 + 4 -> centre) on colour cuts
// over Bumper 1's crossing lanes; BUILDERS FIRSTSOURCE races across the crossing Graphite swipe (solid one way, outline
// the other); the hold has giant outline type crawling on 1 + 5 behind colour tabs. Zoom-through and multi-colour
// squares as V2.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT } from "../lib/three.jsx";
import { FontProvider, layoutLine } from "../lib/bfs.jsx";
import { GS, LOOKS, useGsAssets, Seams, PunchStage, rgba, C, abs } from "../lib/gs.jsx";
import { clamp, lerp, segment, BFS_EASE, cubicOut, cubicIn } from "../lib/math.js";
import { W, H, INTRO, LOOP, FPS, per9, punchAt, CrossStreaks, CrossBands, Zoom2, CrossSwipe, MosaicSquares, HoldBack, HoldFront } from "../lib/gs_takeover.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S34", name: "R3Bump1V5_KineticType", owner: "B",
  title: "Round 3 Logo bumper 1 V5: Bumper 1 with Bumper 5's slamming words and racing name, zoom, swipe, squares, logo",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 16, seed: 2734,
  checkpoints: [0.5, 0.8, 1.05, 1.3, 1.6, 2.1, 2.6, 3.0, 3.3, 3.6, 3.9, 4.4, 5.2, 7, 11, 15.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const SCREENS = { p15: [0, 4], p24: [1, 3], p3: [2] };
const BEATS = [
  { t: 0.42, on: "p15", bg: C.builder_blue, word: "BUILT", ink: C.limestone_white, until: 0.98 },
  { t: 0.7, on: "p24", bg: C.accent_blue, word: "FOR", ink: C.limestone_white, until: 1.22 },
  { t: 0.98, on: "p15", bg: C.dark_navy, word: "HOW", ink: C.digital_blue, until: 1.9 },
  { t: 1.22, on: "p24", bg: C.safety_green, word: "YOU", ink: C.dark_navy, until: 1.9 },
  { t: 1.45, on: "p3", bg: C.digital_blue, word: "BUILD", ink: C.dark_navy, until: 1.9 },
];

function Word({ font, text, size: size0, cx, cy, fill, p, stroke, maxW = GS.SW * 0.84 }) {
  const w0 = layoutLine(font, text, { weight: "extrabold", size: size0, tracking: -11 }).width;
  const size = Math.min(size0, (size0 * maxW) / w0);
  const lay = layoutLine(font, text, { weight: "extrabold", size, tracking: -11 }), s = size / 1000, cap = 0.72 * size;
  const e = BFS_EASE.drop(p), sc = 1 + 0.55 * (1 - e);
  const paths = (f, st, sw) => lay.glyphs.map((g, i) => g.d && <path key={i} d={g.d} transform={`translate(${g.x * s} ${cap}) scale(${s} ${-s})`} fill={f} stroke={st || "none"} strokeWidth={st ? sw / s : 0} />);
  return (
    <div style={abs({ left: cx - lay.width / 2, top: cy - cap / 2, width: lay.width, height: cap, transform: `scale(${sc})`, transformOrigin: "50% 50%", opacity: clamp(p * 5) })}>
      <svg style={abs({ left: 0, top: 0, width: lay.width, height: cap, overflow: "visible" })}>
        {stroke && <g transform={`translate(${lay.width / 2} ${cap / 2}) scale(${1 + 0.25 * (1 - e)}) translate(${-lay.width / 2} ${-cap / 2})`} opacity={0.6 * (1 - e)}>{paths("none", stroke, 10)}</g>}
        {paths(fill)}
      </svg>
    </div>
  );
}

// Each word lands on a colour field that cuts across its screen (alternate beats cut from opposite sides).
function Beats({ font, t }) {
  const out = [];
  BEATS.forEach((B, bi) => {
    if (t < B.t || t >= B.until) return;
    SCREENS[B.on].forEach((si) => {
      const x0 = si * GS.SW, k = cubicOut(segment(t, B.t, B.t + 0.16)), w = GS.SW * k;
      const fromLeft = (bi + si) % 2 === 0;
      out.push(<div key={`${bi}${si}`} style={abs({ left: fromLeft ? x0 : x0 + GS.SW - w, top: 0, width: w, height: H, background: B.bg })} />);
      out.push(<div key={`e${bi}${si}`} style={abs({ left: (fromLeft ? x0 + w : x0 + GS.SW - w) - 12, top: 0, width: 24, height: H, background: C.limestone_white, opacity: k < 1 ? 1 : 0 })} />);
      out.push(<Word key={`w${bi}${si}`} font={font} text={B.word} size={B.word.length > 4 ? 1150 : 1350} cx={x0 + GS.SW / 2} cy={H / 2} fill={B.ink} stroke={B.ink} p={segment(t, B.t + 0.04, B.t + 0.34)} />);
    });
  });
  return out;
}

// BUILDERS FIRSTSOURCE racing across the Graphite swipe: solid right to left, outline left to right (2.6-3.7).
function Race({ font, t }) {
  if (t < 2.6 || t > 3.7) return null;
  const size = 1180, text = "BUILDERS FIRSTSOURCE";              // under 16384 px (Chrome layer limit)
  const lay = layoutLine(font, text, { weight: "extrabold", size, tracking: -11 }), s = size / 1000, cap = 0.72 * size;
  const x = (tt) => { const u = segment(tt, 2.6, 3.7); const e = u < 0.5 ? 0.5 * cubicOut(u * 2) : 0.5 + 0.5 * cubicIn((u - 0.5) * 2); return lerp(W + 400, -lay.width - 400, e); };
  const xv = x(t), v = xv - x(t - 1 / FPS), blur = Math.min(60, Math.abs(v) * 0.05);
  return (
    <>
      <svg style={abs({ left: xv, top: H / 2 - cap / 2 - 200, width: lay.width, height: cap, overflow: "visible", filter: blur > 1 ? `blur(${blur}px)` : undefined })}>
        {lay.glyphs.map((g, i) => g.d && <path key={i} d={g.d} transform={`translate(${g.x * s} ${cap}) scale(${s} ${-s})`} fill={C.limestone_white} />)}
      </svg>
      <svg style={abs({ left: W - xv - lay.width * 0.5, top: H / 2 + cap / 2 + 40, width: lay.width * 0.5, height: cap * 0.5, overflow: "visible" })}>
        {lay.glyphs.map((g, i) => g.d && <path key={i} d={g.d} transform={`translate(${g.x * s * 0.5} ${cap * 0.5}) scale(${s * 0.5} ${-s * 0.5})`} fill="none" stroke={C.digital_blue} strokeWidth={9 / (s * 0.5)} />)}
      </svg>
    </>
  );
}

// Hold: outline type crawls on 1 + 5 (opposite ways), colour tabs over it.
function HoldCrawl({ font, t }) {
  const phrase = "BUILT FOR HOW YOU BUILD  ", size = 1600;
  const lay = layoutLine(font, phrase, { weight: "extrabold", size, tracking: -11 }), P = lay.width, s = size / 1000, cap = 0.72 * size;
  const o = ((((t - INTRO) / LOOP) * P) % P + P) % P;
  const crawl = (side) => [0, 1, 2].map((k) => (
    <svg key={k} style={abs({ left: (side < 0 ? -o : o - P) + (k - 1) * P, top: H / 2 - cap / 2, width: P, height: cap, overflow: "visible" })}>
      {lay.glyphs.map((g, i) => g.d && <path key={i} d={g.d} transform={`translate(${g.x * s} ${cap}) scale(${s} ${-s})`} fill="none" stroke={rgba(C.digital_blue, 0.32)} strokeWidth={8 / s} />)}
    </svg>
  ));
  return (
    <>
      <div style={abs({ left: 0, top: 0, width: GS.SW, height: H, overflow: "hidden" })}>{crawl(-1)}</div>
      <div style={abs({ left: W - GS.SW, top: 0, width: GS.SW, height: H, overflow: "hidden" })}><div style={abs({ left: -(W - GS.SW), top: 0, width: W, height: H })}>{crawl(1)}</div></div>
    </>
  );
}
function HoldTabs({ t }) {
  const live = Math.min(1, Math.max(0, (t - 5.4) / 1.6));
  const settle = (1 - BFS_EASE.drop(segment(t, 4.15, 5.3))) * 600;
  const tab = (side, x, y, w, h, c, ph) => <div style={abs({ left: (side < 0 ? x : W - x - w) + side * settle, top: y + live * 16 * per9(t, 1, ph), width: w, height: h, background: c, borderRadius: 26 })} />;
  return [-1, 1].map((side) => (
    <React.Fragment key={side}>
      {tab(side, 240, 200, 1300, 260, C.builder_blue, 0)}
      {tab(side, 240, 1460, 900, 260, C.graphite, 0.3)}
      {tab(side, 1600, 1460, 520, 260, C.safety_green, 0.55)}
      {tab(side, 1600, 200, 380, 260, C.builder_red, 0.15)}
    </React.Fragment>
  ));
}

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = LOOKS.dark;
  if (!a) return null;
  const punch = punchAt(t, [0.42, 0.7, 0.98, 1.22, 1.45, 2.05, 3.45, 4.02, 4.2], 0.018);
  return (
    <AbsoluteFill>
      <PunchStage punch={punch} background={C.dark_navy}>
        <FontProvider font={a.font}>
          <HoldBack />
          <HoldFront t={t} look={look} logo={a.logo.url} panels={false} under={<HoldCrawl font={a.font} t={t} />} over={<HoldTabs t={t} />} />
          {t < 3.55 && <div style={abs({ left: 0, top: 0, width: W, height: H, background: C.dark_navy })} />}
          {t < 3.55 && <CrossBands t={t} />}
          {t < 3.55 && <CrossStreaks t={t} seed={meta.seed} n={56} />}
          {t < 1.9 && <Beats font={a.font} t={t} />}
          {t < 4.2 && <Zoom2 t={t} seed={meta.seed + 3} a0={1.75} a1={2.0} z0={1.8} />}
          <CrossSwipe t={t} seed={meta.seed + 5}><Race font={a.font} t={t} /></CrossSwipe>
          <MosaicSquares t={t} />
        </FontProvider>
      </PunchStage>
      <PunchStage><Seams look={look} /></PunchStage>
    </AbsoluteFill>
  );
}
