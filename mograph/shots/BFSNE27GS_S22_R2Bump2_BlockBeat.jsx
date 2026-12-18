// BFSNE27GS S22 R2Bump2_BlockBeat: round 2, Logo bumper direction 2. Owner: B. 2D mograph (DOM).
// Idea: a beat-cut stinger (a nod to the 2023 fast-cut bumpers, in this year's brand). The canvas is a grid of rounded
// blocks; on every beat (0.25 s) a wave of colour cuts runs from the outer edges inward, each block wiping in a new
// brand colour from a different side. Huge Brother 1816 type (outline + solid) races across behind the blocks in both
// directions. On the drop the blocks slam shut toward the centre and open on the hold (centre logo card, name on 2 + 4).
// Hold (7-16 s, exact 9 s loop): settled blocks on 1 + 5 breathe, a slow colour cut passes every 4.5 s, the type crawls
// slowly behind, the card's node, outline and sheen move.
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { useT } from "../lib/three.jsx";
import { FontProvider, layoutLine } from "../lib/bfs.jsx";
import { GS, LOOKS, per, env, useGsAssets, Seams, PunchStage, CentreCard, NameLockup, RoundOutline, rgba, C, abs } from "../lib/gs.jsx";
import { clamp, lerp, segment, hash01, BFS_EASE, cubicOut } from "../lib/math.js";

export const meta = {
  job: "BFSNE27GS", shot: "S22", name: "R2Bump2_BlockBeat", owner: "B",
  title: "Round 2 Logo bumper 2: beat-cut block grid in every brand colour with huge type racing across, slams to the logo",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 16, seed: 2722,
  checkpoints: [0.4, 1.0, 1.6, 2.2, 2.8, 3.4, 4.0, 4.5, 5.2, 7, 11, 15.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const INTRO = 7, LOOP = 9, W = GS.W, H = GS.H, HALF = W / 2, BEAT = 0.25;
const per9 = (t, k = 1, ph = 0) => per(t - INTRO, LOOP, k, ph);
const PAL = [C.builder_blue, C.accent_blue, C.digital_blue, C.graphite, C.safety_green, C.dark_navy, C.limestone_white, C.builder_red];
const WEIGHT = [5, 4, 3, 3, 2, 3, 1, 0.6];                       // red rarely, white sparingly
const pick = (h) => { const tot = WEIGHT.reduce((a, b) => a + b, 0); let x = h * tot; for (let i = 0; i < PAL.length; i++) { x -= WEIGHT[i]; if (x <= 0) return i; } return 0; };

// Block grid: per screen 3 columns x 2 rows, 60 px gutters.
const GUT = 60;
function useBlocks() {
  return useMemo(() => {
    const out = [];
    for (let s = 0; s < 5; s++) for (let c = 0; c < 3; c++) for (let r = 0; r < 2; r++) {
      const bw = (GS.SW - GUT * 4) / 3, bh = (H - GUT * 3) / 2;
      const x = s * GS.SW + GUT + c * (bw + GUT), y = GUT + r * (bh + GUT);
      const cx = x + bw / 2, u = Math.abs(cx - HALF) / HALF;       // 1 outer .. 0 centre
      out.push({ x, y, w: bw, h: bh, u, s, c, r, i: out.length });
    }
    return out;
  }, []);
}

// The colour a block shows at beat b, and when its last cut started. Cuts sweep outside-in: block takes part in
// beat b once the sweep (2 columns per beat) has reached it.
function blockState(B, t) {
  const order = Math.round((1 - B.u) * 7);                        // 0 outer column .. 7 centre column
  const beat = Math.floor((t - order * BEAT * 0.5) / BEAT);
  return { beat, start: beat * BEAT + order * BEAT * 0.5 };
}
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function Block({ B, t, live }) {
  if (t < 0.15 + (1 - B.u) * 0.9) return null;
  const { beat, start } = blockState(B, t);
  const colNow = PAL[pick(hash01(B.i, beat, 7))], colPrev = PAL[pick(hash01(B.i, beat - 1, 7))];
  const k = BFS_EASE.drop(segment(t, start, start + BEAT * 0.7));
  const [dx, dy] = DIRS[Math.floor(hash01(B.i, beat, 3) * 4)];
  const ins = { l: 0, r: 0, t: 0, b: 0 };
  if (dx > 0) ins.r = B.w * (1 - k); if (dx < 0) ins.l = B.w * (1 - k); if (dy > 0) ins.b = B.h * (1 - k); if (dy < 0) ins.t = B.h * (1 - k);
  const first = t < 0.15 + (1 - B.u) * 0.9 + BEAT;
  return (
    <div style={abs({ left: B.x, top: B.y, width: B.w, height: B.h, borderRadius: 30, overflow: "hidden", background: first ? "transparent" : colPrev })}>
      <div style={abs({ left: ins.l, top: ins.t, width: B.w - ins.l - ins.r, height: B.h - ins.t - ins.b, background: colNow })} />
    </div>
  );
}

// Outline / solid type line (Brother 1816 outlines as SVG paths).
function BigType({ font, text, size, x, y, stroke, fill, sw = 10, weight = "extrabold", tracking = -11 }) {
  const lay = layoutLine(font, text, { weight, size, tracking }), s = size / 1000, cap = 0.72 * size;
  return (
    <svg style={abs({ left: x, top: y, width: lay.width + 40, height: size * 1.2, overflow: "visible" })}>
      {lay.glyphs.map((g, i) => g.d && <path key={i} d={g.d} transform={`translate(${g.x * s} ${cap}) scale(${s} ${-s})`} fill={fill || "none"} stroke={stroke || "none"} strokeWidth={stroke ? sw / s : 0} />)}
    </svg>
  );
}
function TypeCrawl({ font, t, live }) {
  const phrase = "BUILT FOR HOW YOU BUILD   BUILDERS FIRSTSOURCE   ";
  const size = 1500, lay = layoutLine(font, phrase, { weight: "extrabold", size, tracking: -11 }), P = lay.width;
  // fast in the intro, slow in the hold; the hold speed moves exactly one phrase per 9 s loop
  const holdV = P / LOOP;
  const pos = (tt) => (tt < INTRO ? holdV * (tt - INTRO) + (-1) * 26000 * Math.pow(segment(INTRO - tt, 0, INTRO), 1.3) : holdV * (tt - INTRO));
  const o = ((pos(t) % P) + P) % P, P2 = P * 0.62, o2 = (((pos(t) * 0.62) % P2) + P2) % P2;
  const a = env(t, 0.1, 0.5);
  return [0, 1, 2].map((k) => (
    <React.Fragment key={k}>
      <BigType font={font} text={phrase} size={size} x={-o + (k - 1) * P} y={-120} stroke={rgba(C.digital_blue, 0.55 * a)} sw={9} />
      <BigType font={font} text={phrase} size={size * 0.62} x={o2 - P2 * 0.6 + (k - 1) * P2} y={1080} fill={rgba(C.limestone_white, 0.09 * a)} />
    </React.Fragment>
  ));
}

// The drop: blocks on each half slam toward the centre (3.75-4.15), then open on the hold (4.2-4.9).
function Slam({ t }) {
  if (t < 3.7 || t > 5.0) return null;
  const close = BFS_EASE.drop(segment(t, 3.7, 4.12)), open = BFS_EASE.glide(segment(t, 4.25, 4.95));
  const w = HALF * close * (1 - open);
  return [-1, 1].map((side) => (
    <React.Fragment key={side}>
      <div style={abs({ left: side < 0 ? 0 : W - w, top: 0, width: w, height: H, background: C.builder_blue })} />
      <div style={abs({ left: side < 0 ? 0 : W - w * 0.92, top: H * 0.18, width: w * 0.92, height: H * 0.64, background: C.accent_blue, borderRadius: 30 })} />
      <div style={abs({ left: side < 0 ? 0 : W - w * 0.7, top: H * 0.4, width: w * 0.7, height: H * 0.2, background: C.safety_green, borderRadius: 24 })} />
      <div style={abs({ left: (side < 0 ? w : W - w) - 12, top: 0, width: 24, height: H, background: C.limestone_white, opacity: close < 1 || open > 0 ? 1 : 0 })} />
    </React.Fragment>
  ));
}

// Hold scene: navy, settled blocks on 1 + 5 (outer columns), centre card, names; a slow colour cut every 4.5 s.
function Hold({ t, look, logo, blocks, children }) {
  const th = t - INTRO, live = env(t, 5.4, INTRO);
  const outer = blocks.filter((B) => B.s === 0 || B.s === 4);
  const holdPal = [C.builder_blue, C.graphite, C.accent_blue, C.dark_navy, C.builder_blue, C.graphite];
  return (
    <>
      <div style={abs({ left: 0, top: 0, width: W, height: H, background: C.dark_navy })} />
      <div style={abs({ left: W / 2 - 9000, top: H / 2 - 2600, width: 18000, height: 5200, opacity: 0.55, background: `radial-gradient(closest-side, ${rgba(C.builder_blue, 0.95)}, ${rgba(C.builder_blue, 0)})` })} />
      {children}
      {outer.map((B, i) => {
        const idx = (B.c + B.r * 2 + (B.s ? 1 : 0)) % holdPal.length;
        const u = (((th / (LOOP / 2)) - (B.s === 0 ? B.c : 2 - B.c) * 0.08) % 1 + 1) % 1;
        const cut = u < 0.14 ? Math.sin((u / 0.14) * Math.PI) : 0;
        const dy = live * 14 * per9(t, 1, i * 0.07);
        return (
          <React.Fragment key={i}>
            <div style={abs({ left: B.x, top: B.y + dy, width: B.w, height: B.h, borderRadius: 30, background: holdPal[idx] })} />
            <div style={abs({ left: B.x, top: B.y + dy, width: B.w, height: B.h, borderRadius: 30, background: C.digital_blue, opacity: 0.55 * cut * live })} />
          </React.Fragment>
        );
      })}
      {[-1, 1].map((side) => <div key={side} style={abs({ left: side < 0 ? 3456 - 40 : W - 3456 + 14, top: 380, width: 26, height: 260 + 40 * live * per9(t, 2), background: C.safety_green, borderRadius: 8 })} />)}
      <NameLockup look={look} cx={GS.cx(1)} p={segment(t, 4.5, 6.2)} t={th} L={LOOP} live={live} />
      <NameLockup look={look} cx={GS.cx(3)} p={segment(t, 4.5, 6.2)} t={th} L={LOOP} live={live} />
      <CentreCard look={look} logo={logo} mode="logo" t={th} L={LOOP} reveal={segment(t, 4.3, 5.8)} live={live} />
    </>
  );
}

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const blocks = useBlocks();
  const look = LOOKS.dark;
  if (!a) return null;
  const beatPunch = t < 4.1 ? 1 + 0.012 * Math.exp(-((t % BEAT) / BEAT) * 6) : 1 + 0.02 * (t > 4.12 ? Math.exp(-(t - 4.12) * 8) : 0);
  return (
    <AbsoluteFill>
      <PunchStage punch={beatPunch} background={C.dark_navy}>
        <FontProvider font={a.font}>
          <div style={abs({ left: 0, top: 0, width: W, height: H })}>
            <Hold t={t} look={look} logo={a.logo.url} blocks={blocks}>{t >= 4.25 && <div style={abs({ left: 0, top: 0, width: W, height: H, opacity: 0.6 })}><TypeCrawl font={a.font} t={t} /></div>}</Hold>
            {t < 4.25 && <div style={abs({ left: 0, top: 0, width: W, height: H, background: C.dark_navy })} />}
            {t < 4.25 && blocks.map((B) => <Block key={B.i} B={B} t={t} />)}
            {t < 4.25 && <TypeCrawl font={a.font} t={t} />}
            <Slam t={t} />
          </div>
        </FontProvider>
      </PunchStage>
      <PunchStage><Seams look={look} /></PunchStage>
    </AbsoluteFill>
  );
}
