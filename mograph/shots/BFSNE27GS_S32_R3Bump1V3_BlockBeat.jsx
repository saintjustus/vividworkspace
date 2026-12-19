// BFSNE27GS S32 R3Bump1V3_BlockBeat: round 3, Logo bumper 1 V3 = Bumper 1 V2 + elements of Bumper 2 (S22 BlockBeat).
// Owner: B. 2D mograph in DOM. Kit: mograph/lib/gs_takeover.jsx (crossing streaks, zoom, crossing swipe, squares, hold).
// From Bumper 2: the beat-cut block grid (every 0.25 s colour cuts; here the cut sweeps cross: the top row runs left to
// right, the bottom row right to left) and the huge Brother 1816 type racing both ways over it. The grid then flies
// past the camera into Bumper 1's zoom-through. Hold: S22's settled blocks on 1 + 5 with a slow colour cut every 4.5 s,
// the type crawling behind them, the crossing rails, the name on 2 + 4 and the centre card.
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { useT } from "../lib/three.jsx";
import { FontProvider, layoutLine } from "../lib/bfs.jsx";
import { GS, LOOKS, useGsAssets, Seams, PunchStage, env, rgba, C, abs } from "../lib/gs.jsx";
import { clamp, segment, hash01, BFS_EASE, cubicIn } from "../lib/math.js";
import { W, H, HALF, INTRO, LOOP, per9, punchAt, CrossStreaks, Zoom2, CrossSwipe, MosaicSquares, HoldBack, HoldFront } from "../lib/gs_takeover.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S32", name: "R3Bump1V3_BlockBeat", owner: "B",
  title: "Round 3 Logo bumper 1 V3: Bumper 1 with Bumper 2's beat-cut block grid and racing type, zoom, swipe, squares, logo",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 16, seed: 2732,
  checkpoints: [0.4, 0.8, 1.2, 1.6, 1.9, 2.3, 2.9, 3.3, 3.6, 3.9, 4.4, 5.2, 7, 11, 15.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const BEAT = 0.25, GUT = 60;
const PAL = [C.builder_blue, C.accent_blue, C.digital_blue, C.safety_green, C.dark_navy, C.limestone_white, C.builder_red];
const WEIGHT = [5, 4, 3, 2, 3, 0.8, 0.5];                        // no Graphite before the swipe
const pick = (h) => { const tot = WEIGHT.reduce((a, b) => a + b, 0); let x = h * tot; for (let i = 0; i < PAL.length; i++) { x -= WEIGHT[i]; if (x <= 0) return i; } return 0; };

function useBlocks() {
  return useMemo(() => {
    const out = [];
    for (let s = 0; s < 5; s++) for (let c = 0; c < 3; c++) for (let r = 0; r < 2; r++) {
      const bw = (GS.SW - GUT * 4) / 3, bh = (H - GUT * 3) / 2;
      const x = s * GS.SW + GUT + c * (bw + GUT), y = GUT + r * (bh + GUT);
      const col = s * 3 + c;                                         // 0..14 left to right
      out.push({ x, y, w: bw, h: bh, s, c, r, i: out.length, order: r === 0 ? col : 14 - col });
    }
    return out;
  }, []);
}

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const IN0 = 0.25, STEP = 0.055;                                    // sweep: one column every 55 ms, crossing
function Block({ B, t }) {
  const appear = IN0 + B.order * STEP;
  if (t < appear) return null;
  const beat = Math.floor((t - B.order * STEP) / BEAT), start = beat * BEAT + B.order * STEP;
  const colNow = PAL[pick(hash01(B.i, beat, 7))], colPrev = PAL[pick(hash01(B.i, beat - 1, 7))];
  const k = BFS_EASE.drop(segment(t, start, start + BEAT * 0.7));
  const [dx, dy] = DIRS[Math.floor(hash01(B.i, beat, 3) * 4)];
  const ins = { l: 0, r: 0, t: 0, b: 0 };
  if (dx > 0) ins.r = B.w * (1 - k); if (dx < 0) ins.l = B.w * (1 - k); if (dy > 0) ins.b = B.h * (1 - k); if (dy < 0) ins.t = B.h * (1 - k);
  const first = t < appear + BEAT;
  // fly past the camera (1.6-2.05): positions scale about the centre, then fade
  const f = 1 + 7 * cubicIn(segment(t, 1.6, 2.05)), o = 1 - segment(t, 1.82, 2.05);
  const X = HALF + (B.x - HALF) * f, Y = H / 2 + (B.y - H / 2) * f, BW = B.w * f, BH = B.h * f;
  const sx = BW / B.w, sy = BH / B.h;
  return (
    <div style={abs({ left: X, top: Y, width: BW, height: BH, borderRadius: 30 * f, overflow: "hidden", background: first ? "transparent" : colPrev, opacity: o })}>
      <div style={abs({ left: ins.l * sx, top: ins.t * sy, width: (B.w - ins.l - ins.r) * sx, height: (B.h - ins.t - ins.b) * sy, background: colNow })} />
    </div>
  );
}

function BigType({ font, text, size, x, y, stroke, fill, sw = 10 }) {
  const lay = layoutLine(font, text, { weight: "extrabold", size, tracking: -11 }), s = size / 1000, cap = 0.72 * size;
  return (
    <svg style={abs({ left: x, top: y, width: lay.width + 40, height: size * 1.2, overflow: "visible" })}>
      {lay.glyphs.map((g, i) => g.d && <path key={i} d={g.d} transform={`translate(${g.x * s} ${cap}) scale(${s} ${-s})`} fill={fill || "none"} stroke={stroke || "none"} strokeWidth={stroke ? sw / s : 0} />)}
    </svg>
  );
}
// Two rows racing opposite ways: fast in the intro, slow in the hold (exactly one phrase per 9 s loop).
function TypeCrawl({ font, t, alpha = 1 }) {
  const phrase = "BUILT FOR HOW YOU BUILD   BUILDERS FIRSTSOURCE   ";
  const size = 1500, P = layoutLine(font, phrase, { weight: "extrabold", size, tracking: -11 }).width;
  const holdV = P / LOOP;
  const pos = (tt) => (tt < INTRO ? holdV * (tt - INTRO) - 26000 * Math.pow(segment(INTRO - tt, 0, INTRO), 1.3) : holdV * (tt - INTRO));
  const o = ((pos(t) % P) + P) % P, P2 = P * 0.62, o2 = (((pos(t) * 0.62) % P2) + P2) % P2;
  const a = alpha * env(t, 0.1, 0.5);
  return [0, 1, 2].map((k) => (
    <React.Fragment key={k}>
      <BigType font={font} text={phrase} size={size} x={-o + (k - 1) * P} y={-120} stroke={rgba(C.digital_blue, 0.6 * a)} sw={9} />
      <BigType font={font} text={phrase} size={size * 0.62} x={o2 - P2 * 0.6 + (k - 1) * P2} y={1080} fill={rgba(C.limestone_white, 0.14 * a)} />
    </React.Fragment>
  ));
}

// Hold: S22's settled blocks on 1 + 5 with a slow Digital Blue cut every 4.5 s, settling in after the squares break.
function HoldBlocks({ t, blocks }) {
  const th = t - INTRO, live = env(t, 5.4, INTRO);
  const outer = blocks.filter((B) => B.s === 0 || B.s === 4);
  const holdPal = [C.builder_blue, C.graphite, C.accent_blue, C.dark_navy, C.builder_blue, C.graphite];
  return outer.map((B, i) => {
    const idx = (B.c + B.r * 2 + (B.s ? 1 : 0)) % holdPal.length;
    const u = (((th / (LOOP / 2)) - (B.s === 0 ? B.c : 2 - B.c) * 0.08) % 1 + 1) % 1;
    const cut = u < 0.14 ? Math.sin((u / 0.14) * Math.PI) : 0;
    const dy = live * 14 * per9(t, 1, i * 0.07);
    const grow = BFS_EASE.drop(segment(t, 4.2 + (B.s ? 2 - B.c : B.c) * 0.08, 4.75 + (B.s ? 2 - B.c : B.c) * 0.08));
    const ih = B.h * (1 - grow) / 2;
    return (
      <React.Fragment key={i}>
        <div style={abs({ left: B.x, top: B.y + dy + ih, width: B.w, height: B.h - ih * 2, borderRadius: 30, background: holdPal[idx] })} />
        <div style={abs({ left: B.x, top: B.y + dy + ih, width: B.w, height: B.h - ih * 2, borderRadius: 30, background: C.digital_blue, opacity: 0.55 * cut * live })} />
      </React.Fragment>
    );
  });
}

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const blocks = useBlocks();
  const look = LOOKS.dark;
  if (!a) return null;
  const beatPunch = t > 0.25 && t < 1.6 ? 0.012 * Math.exp(-((t % BEAT) / BEAT) * 6) : 0;
  const punch = punchAt(t, [2.05, 3.45, 4.02, 4.2]) + beatPunch;
  return (
    <AbsoluteFill>
      <PunchStage punch={punch} background={C.dark_navy}>
        <FontProvider font={a.font}>
          <HoldBack />
          <HoldFront t={t} look={look} logo={a.logo.url} panels={false}
            under={t >= 4.15 && <div style={abs({ left: 0, top: 0, width: W, height: H, opacity: 0.55 })}><TypeCrawl font={a.font} t={t} /></div>}
            over={<HoldBlocks t={t} blocks={blocks} />} />
          {t < 3.55 && <div style={abs({ left: 0, top: 0, width: W, height: H, background: C.dark_navy })} />}
          {t < 2.1 && blocks.map((B) => <Block key={B.i} B={B} t={t} />)}
          {t < 2.1 && <TypeCrawl font={a.font} t={t} alpha={1 - segment(t, 1.7, 2.0)} />}
          {t < 3.55 && <CrossStreaks t={t} seed={meta.seed} n={54} spread={1.2} />}
          {t < 4.2 && <Zoom2 t={t} seed={meta.seed + 3} a0={1.75} a1={2.05} z0={1.85} />}
          <CrossSwipe t={t} seed={meta.seed + 5} />
          <MosaicSquares t={t} />
        </FontProvider>
      </PunchStage>
      <PunchStage><Seams look={look} /></PunchStage>
    </AbsoluteFill>
  );
}
