// BFSNE27GS S27 R2Plate2_SoftShapes: round 2, Sessions backplate direction 2. Owner: B. 2.5D (DOM, three depth layers).
// 24 s exact loop. Calm, on colour.
// Idea: a field that deepens from Builder Blue at the outer edges to Dark Navy in the middle, with large translucent rounded shapes (Accent, Digital Blue, Builder Blue,
// a breath of Limestone) drifting slowly toward the centre on three depths: far ones softly out of focus, near ones
// crisp with a thin Digital Blue offset outline. Each layer travels exactly one of its own periods per loop and fades
// before the centre card (logo + BUILT FOR HOW YOU BUILD), which moves gently and can be frozen.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT } from "../lib/three.jsx";
import { FontProvider } from "../lib/bfs.jsx";
import { GS, LOOKS, per, useGsAssets, Seams, PunchStage, CentreCard, RoundOutline, rgba, C, abs } from "../lib/gs.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S27", name: "R2Plate2_SoftShapes", owner: "B",
  title: "Round 2 Sessions backplate 2: large translucent brand shapes drift inward on three depths over deep blue",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 24, seed: 2727,
  checkpoints: [0, 4, 8, 12, 16, 20, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const L = 24, W = GS.W, H = GS.H, HALF = W / 2, FADE_AT = 6600;
const LAYERS = [
  { P: 2880, blur: 26, shapes: [{ x: 200, y: -200, w: 1700, h: 1500, c: C.accent_blue, a: 0.22 }, { x: 1500, y: 900, w: 1200, h: 1200, c: C.digital_blue, a: 0.12 }] },
  { P: 4320, blur: 8, shapes: [{ x: 300, y: 700, w: 2000, h: 1400, c: C.builder_blue, a: 0.55 }, { x: 2600, y: -300, w: 1500, h: 1100, c: C.accent_blue, a: 0.3 }, { x: 2900, y: 1250, w: 900, h: 520, c: C.limestone_white, a: 0.07 }] },
  { P: 5760, blur: 0, shapes: [{ x: 600, y: 260, w: 1900, h: 1100, c: C.accent_blue, a: 0.38, ol: true }, { x: 3500, y: 980, w: 1500, h: 760, c: C.builder_blue, a: 0.75, ol: true, bar: true }, { x: 3900, y: 160, w: 700, h: 420, c: C.digital_blue, a: 0.3 }] },
];

function Shapes({ layer, li, t, mirror }) {
  return layer.shapes.map((S0, i) => {
    const S = mirror ? { ...S0, x: layer.P - S0.x - S0.w } : S0;
    const dy = 30 * per(t, L, 1, i * 0.3 + li * 0.17), ox = (mirror ? -1 : 1) * (40 + 10 * per(t, L, 2, i * 0.2)), oy = 40 + 10 * per(t, L, 2, i * 0.2 + 0.3);
    return (
      <React.Fragment key={i}>
        {S.ol && <RoundOutline x={S.x + ox} y={S.y + oy + dy} w={S.w} h={S.h} r={40} color={rgba(C.digital_blue, 0.8)} width={7} />}
        <div style={abs({ left: S.x, top: S.y + dy, width: S.w, height: S.h, background: rgba(S.c, S.a), borderRadius: 48 })} />
        {S.bar && <div style={abs({ left: mirror ? S.x + S.w + ox - 13 : S.x + ox - 13, top: S.y + oy + dy + S.h / 2 - 100, width: 26, height: 200 + 30 * per(t, L, 2, 0.4), background: C.digital_blue, borderRadius: 8 })} />}
      </React.Fragment>
    );
  });
}

function Conveyor({ layer, li, t, mirror }) {
  const s = ((t / L) * layer.P) % layer.P, n = Math.ceil(HALF / layer.P) + 1, copies = [];
  for (let k = -1; k < n; k++) { const left = s + k * layer.P; copies.push(<div key={k} style={abs({ left: mirror ? HALF - left - layer.P : left, top: 0, width: layer.P, height: H })}><Shapes layer={layer} li={li} t={t} mirror={mirror} /></div>); }
  const mask = `linear-gradient(${mirror ? 270 : 90}deg, #000 0px, #000 ${FADE_AT - 1800}px, transparent ${FADE_AT}px)`;
  return (
    <div style={abs({ left: mirror ? HALF : 0, top: 0, width: HALF, height: H, overflow: "hidden", WebkitMaskImage: mask, maskImage: mask, filter: layer.blur ? `blur(${layer.blur}px)` : undefined })}>{copies}</div>
  );
}

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = LOOKS.dark;
  if (!a) return null;
  return (
    <AbsoluteFill>
      <PunchStage background={C.dark_navy}>
        <div style={abs({ left: 0, top: 0, width: W, height: H, background: `linear-gradient(90deg, ${C.builder_blue} 0%, ${C.dark_navy} 40%, ${C.dark_navy} 60%, ${C.builder_blue} 100%)` })} />
        <div style={abs({ left: W / 2 - 7000, top: H / 2 - 2400, width: 14000, height: 4800, opacity: 0.35, background: `radial-gradient(closest-side, ${rgba(C.accent_blue, 0.6)}, ${rgba(C.accent_blue, 0)})` })} />
        {LAYERS.map((ly, i) => <Conveyor key={i} layer={ly} li={i} t={t} />)}
        {LAYERS.map((ly, i) => <Conveyor key={`m${i}`} layer={ly} li={i} t={t} mirror />)}
        <FontProvider font={a.font}><CentreCard look={look} logo={a.logo.url} mode="plate" t={t} L={L} /></FontProvider>
        <Seams look={look} />
      </PunchStage>
    </AbsoluteFill>
  );
}
