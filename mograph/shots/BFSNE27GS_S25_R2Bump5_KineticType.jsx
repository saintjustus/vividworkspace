// BFSNE27GS S25 R2Bump5_KineticType: round 2, Logo bumper direction 5. Owner: B. 2D kinetic type (DOM).
// Idea: a type-led stinger. On the beat, colour fields cut in from the outer edges and one huge Brother 1816 word slams
// onto each screen pair, BUILT / FOR / HOW / YOU / BUILD, walking 1 + 5 -> 2 + 4 -> centre; then BUILDERS FIRSTSOURCE
// races across all five screens over strobing colour cuts, everything whips into the centre and opens on the hold.
// Hold (7-16 s, exact 9 s loop): giant outline type crawls slowly on 1 + 5 behind colour tabs, the name sits on 2 + 4,
// the centre card's node, outline and sheen move.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT } from "../lib/three.jsx";
import { FontProvider, layoutLine } from "../lib/bfs.jsx";
import { GS, LOOKS, per, env, useGsAssets, Seams, PunchStage, CentreCard, NameLockup, rgba, C, abs } from "../lib/gs.jsx";
import { clamp, lerp, segment, BFS_EASE, cubicOut, cubicIn } from "../lib/math.js";

export const meta = {
  job: "BFSNE27GS", shot: "S25", name: "R2Bump5_KineticType", owner: "B",
  title: "Round 2 Logo bumper 5: kinetic type stinger, words slam in on colour cuts, name races across, whips to the logo",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 16, seed: 2725,
  checkpoints: [0.3, 0.6, 1.0, 1.3, 1.6, 2.2, 2.8, 3.3, 3.8, 4.4, 5.4, 7, 11, 15.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const INTRO = 7, LOOP = 9, W = GS.W, H = GS.H, HALF = W / 2, FPS = 30;
const per9 = (t, k = 1, ph = 0) => per(t - INTRO, LOOP, k, ph);
const SCREENS = { p15: [0, 4], p24: [1, 3], p3: [2] };
const BEATS = [
  { t: 0.1, on: "p15", bg: C.builder_blue, word: "BUILT", ink: C.limestone_white },
  { t: 0.45, on: "p24", bg: C.accent_blue, word: "FOR", ink: C.limestone_white },
  { t: 0.8, on: "p15", bg: C.graphite, word: "HOW", ink: C.digital_blue },
  { t: 1.1, on: "p24", bg: C.safety_green, word: "YOU", ink: C.dark_navy },
  { t: 1.4, on: "p3", bg: C.digital_blue, word: "BUILD", ink: C.dark_navy },
  { t: 1.62, on: "p15", bg: C.builder_red, word: "", ink: C.limestone_white },
  { t: 1.62, on: "p24", bg: C.dark_navy, word: "", ink: C.limestone_white },
];
// Strobing colour cuts behind the racing name (2.0-3.5), per screen, 0.22 s apart, outside-in offset.
const CUT_PAL = [C.builder_blue, C.graphite, C.accent_blue, C.dark_navy, C.builder_blue, C.safety_green, C.graphite, C.digital_blue];

function Word({ font, text, size: size0, cx, cy, fill, p, stroke, maxW = GS.SW * 0.84 }) {
  const w0 = layoutLine(font, text, { weight: "extrabold", size: size0, tracking: -11 }).width;
  const size = Math.min(size0, (size0 * maxW) / w0);               // fit the word inside its screen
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

function Beats({ font, t }) {
  const out = [];
  BEATS.forEach((B, bi) => {
    if (t < B.t) return;
    SCREENS[B.on].forEach((si) => {
      const side = si < 2 ? -1 : si > 2 ? 1 : 0;
      const x0 = si * GS.SW, k = cubicOut(segment(t, B.t, B.t + 0.16));
      const w = GS.SW * k;
      const left = side < 0 ? x0 : side > 0 ? x0 + GS.SW - w : x0 + (GS.SW - w) / 2;
      out.push(<div key={`${bi}${si}`} style={abs({ left, top: 0, width: w, height: H, background: B.bg })} />);
      if (B.word) out.push(<Word key={`w${bi}${si}`} font={font} text={B.word} size={B.word.length > 4 ? 1150 : 1350} cx={x0 + GS.SW / 2} cy={H / 2} fill={B.ink} stroke={B.ink} p={segment(t, B.t + 0.04, B.t + 0.34)} />);
    });
  });
  return out;
}

function Cuts({ t }) {
  if (t < 1.95 || t > 3.75) return null;
  return [0, 1, 2, 3, 4].map((si) => {
    const order = Math.abs(si - 2);                                  // 2 outer, 0 centre
    const n = Math.floor((t - 1.95 - (2 - order) * 0.07) / 0.22);
    const c = CUT_PAL[(((n + si * 3) % CUT_PAL.length) + CUT_PAL.length) % CUT_PAL.length];
    return <div key={si} style={abs({ left: si * GS.SW, top: 0, width: GS.SW, height: H, background: c })} />;
  });
}

// BUILDERS FIRSTSOURCE racing across all five screens: fast in, slow through the middle, fast out (2.0-3.6).
function Race({ font, t }) {
  if (t < 1.95 || t > 3.65) return null;
  const size = 1180, text = "BUILDERS FIRSTSOURCE";   // keep the line under 16384 px (Chrome layer limit)
  const lay = layoutLine(font, text, { weight: "extrabold", size, tracking: -11 }), s = size / 1000, cap = 0.72 * size;
  const x = (tt) => { const u = segment(tt, 1.95, 3.65); const e = u < 0.5 ? 0.5 * cubicOut(u * 2) : 0.5 + 0.5 * cubicIn((u - 0.5) * 2); return lerp(W + 400, -lay.width - 400, e); };
  const xv = x(t), v = xv - x(t - 1 / FPS);
  const blur = Math.min(60, Math.abs(v) * 0.05);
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

// The whip: two navy shutters slam from the outer edges to the centre (3.55-3.85) and open (3.95-4.5) on the hold.
function Whip({ t }) {
  if (t < 3.5 || t > 4.55) return null;
  const close = cubicIn(segment(t, 3.5, 3.82)), open = cubicOut(segment(t, 3.95, 4.5));
  const w = HALF * close * (1 - open);
  return [-1, 1].map((side) => (
    <React.Fragment key={side}>
      <div style={abs({ left: side < 0 ? 0 : W - w, top: 0, width: w, height: H, background: C.dark_navy })} />
      <div style={abs({ left: (side < 0 ? w : W - w) - 14, top: 0, width: 28, height: H, background: C.safety_green, opacity: w > 10 ? 1 : 0 })} />
      <div style={abs({ left: (side < 0 ? w - 140 : W - w + 112), top: 0, width: 28, height: H, background: C.digital_blue, opacity: w > 200 ? 1 : 0 })} />
    </React.Fragment>
  ));
}

function Hold({ font, t, look, logo }) {
  const th = t - INTRO, live = env(t, 5.4, INTRO);
  const phrase = "BUILT FOR HOW YOU BUILD  ", size = 1600;
  const lay = layoutLine(font, phrase, { weight: "extrabold", size, tracking: -11 }), P = lay.width, s = size / 1000, cap = 0.72 * size;
  const o = ((((t - INTRO) / LOOP) * P) % P + P) % P;
  const crawl = (side) => [0, 1, 2].map((k) => (
    <svg key={k} style={abs({ left: (side < 0 ? -o : o - P) + (k - 1) * P, top: H / 2 - cap / 2, width: P, height: cap, overflow: "visible" })}>
      {lay.glyphs.map((g, i) => g.d && <path key={i} d={g.d} transform={`translate(${g.x * s} ${cap}) scale(${s} ${-s})`} fill="none" stroke={rgba(C.digital_blue, 0.32)} strokeWidth={8 / s} />)}
    </svg>
  ));
  const tab = (side, x, y, w, h, c, ph) => <div style={abs({ left: side < 0 ? x : W - x - w, top: y + live * 16 * per9(t, 1, ph), width: w, height: h, background: c, borderRadius: 26 })} />;
  return (
    <>
      <div style={abs({ left: 0, top: 0, width: W, height: H, background: C.dark_navy })} />
      <div style={abs({ left: W / 2 - 9000, top: H / 2 - 2600, width: 18000, height: 5200, opacity: 0.6, background: `radial-gradient(closest-side, ${rgba(C.builder_blue, 0.95)}, ${rgba(C.builder_blue, 0)})` })} />
      <div style={abs({ left: 0, top: 0, width: 3456, height: H, overflow: "hidden" })}>{crawl(-1)}</div>
      <div style={abs({ left: W - 3456, top: 0, width: 3456, height: H, overflow: "hidden" })}><div style={abs({ left: -(W - 3456), top: 0, width: W, height: H })}>{crawl(1)}</div></div>
      {[-1, 1].map((side) => (
        <React.Fragment key={side}>
          {tab(side, 240, 200, 1300, 260, C.builder_blue, 0)}
          {tab(side, 240, 1460, 900, 260, C.graphite, 0.3)}
          {tab(side, 1600, 1460, 520, 260, C.safety_green, 0.55)}
          {tab(side, 1600, 200, 380, 260, C.builder_red, 0.15)}
        </React.Fragment>
      ))}
      <NameLockup look={look} cx={GS.cx(1)} p={segment(t, 4.3, 6.0)} t={th} L={LOOP} live={live} />
      <NameLockup look={look} cx={GS.cx(3)} p={segment(t, 4.3, 6.0)} t={th} L={LOOP} live={live} />
      <CentreCard look={look} logo={logo} mode="logo" t={th} L={LOOP} reveal={segment(t, 4.05, 5.6)} live={live} />
    </>
  );
}

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = LOOKS.dark;
  if (!a) return null;
  const hits = [0.1, 0.45, 0.8, 1.1, 1.4, 1.62, 3.82];
  const punch = 1 + 0.018 * hits.reduce((acc, h) => acc + (t >= h ? Math.exp(-(t - h) * 10) : 0), 0);
  return (
    <AbsoluteFill>
      <PunchStage punch={punch} background={C.dark_navy}>
        <FontProvider font={a.font}>
          <Hold font={a.font} t={t} look={look} logo={a.logo.url} />
          {t < 3.85 && <div style={abs({ left: 0, top: 0, width: W, height: H, background: C.dark_navy })} />}
          {t < 3.85 && <Beats font={a.font} t={t} />}
          <Cuts t={t} />
          <Race font={a.font} t={t} />
          <Whip t={t} />
        </FontProvider>
      </PunchStage>
      <PunchStage><Seams look={look} /></PunchStage>
    </AbsoluteFill>
  );
}
