// BFSNE27GS S09 Plate4_LayeredPanels: Sessions animated backplate variation 4, light look (round 1 motion test).
// Owner: B. 2.5D (DOM, three parallax layers). Dark look: S19. 24 s seamless loop.
//
// Idea: the client's box system (rounded boxes, offset outlines, accent bars, Limestone label chips on the outline edge)
// as a slow conveyor. Three depth layers of panels drift toward the centre from both outer edges, nearer layers faster
// (each layer travels exactly one of its own periods per loop, so it wraps without a seam) and dissolve before the
// centre card (logo + BUILT FOR HOW YOU BUILD), which moves gently and can be frozen. Chips name BFS product lines.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT } from "../lib/three.jsx";
import { FontProvider, Stage, Chip } from "../lib/bfs.jsx";
import { GS, LOOKS, per, useGsAssets, Seams, CentreCard, RoundOutline, rgba, C, abs } from "../lib/gs.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S09", name: "Plate4_LayeredPanels", owner: "B", look: "light",
  title: "Sessions backplate 4 (light): three depths of brand panels drift inward to the centre card",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 24, seed: 2709,
  checkpoints: [0, 4, 8, 12, 16, 20, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const L = 24, W = GS.W, H = GS.H, HALF = W / 2, FADE_AT = 6500;
// Layers (left half, content laid out in [0, P)); far to near.
const LAYERS = [
  { P: 2160, alpha: 0.5, panels: [{ x: 120, y: 200, w: 760, h: 420, f: "outline" }, { x: 1100, y: 1180, w: 640, h: 380, f: "deep" }, { x: 1300, y: 520, w: 520, h: 300, f: "outline" }] },
  { P: 2880, alpha: 0.85, panels: [{ x: 200, y: 900, w: 1100, h: 560, f: "panel2" }, { x: 1600, y: 260, w: 980, h: 520, f: "outline" }, { x: 1750, y: 1300, w: 700, h: 360, f: "deep" }] },
  { P: 4320, alpha: 1, panels: [{ x: 300, y: 300, w: 1500, h: 820, f: "panel", chip: "TRUSSES" }, { x: 2400, y: 980, w: 1400, h: 640, f: "panel", chip: "MILLWORK" }, { x: 2650, y: 180, w: 900, h: 520, f: "panel2", chip: "DIGITAL TOOLS" }] },
];

function Panels({ layer, look, t, li, mirror }) {
  return layer.panels.map((P0, i) => {
    const P = mirror ? { ...P0, x: layer.P - P0.x - P0.w } : P0;
    const ox0 = 40 + 10 * per(t, L, 2, i * 0.2 + li * 0.1), ox = mirror ? -ox0 : ox0, oy = 40 + 10 * per(t, L, 2, i * 0.2 + li * 0.1 + 0.3);
    const dy = 14 * per(t, L, 1, i * 0.3 + li * 0.15);
    const shadow = li === 2 ? `0 46px 90px rgba(2,20,70,${look.key === "dark" ? 0.5 : 0.22})` : li === 1 ? `0 24px 60px rgba(2,20,70,${look.key === "dark" ? 0.4 : 0.14})` : "none";
    return (
      <React.Fragment key={i}>
        <RoundOutline x={P.x + ox} y={P.y + oy + dy} w={P.w} h={P.h} r={26} color={look.line} width={li === 2 ? 8 : 6} />
        {P.f !== "outline" && <div style={abs({ left: P.x, top: P.y + dy, width: P.w, height: P.h, background: look[P.f], borderRadius: 26, boxShadow: shadow })} />}
        {P.f === "panel" && <div style={abs({ left: P.x + ox - 13, top: P.y + oy + dy + P.h / 2 - 95, width: 26, height: 190, background: look.line, borderRadius: 8 })} />}
        {P.chip && <Chip x={mirror ? P.x + ox + P.w - 120 - chipW(P.chip) : P.x + ox + 120} y={P.y + oy + dy - 59} text={P.chip} size={76} bg={C.limestone_white} fg={C.graphite} weight="bold" />}
      </React.Fragment>
    );
  });
}

const chipW = (text) => text.length * 76 * 0.66 + 114; // close enough for placement (chip pads 0.75 em each side)

/** One layer on one half: copies every P, shifted inward by exactly P per loop; dissolves toward the centre. */
function Conveyor({ layer, li, look, t, mirror }) {
  const s = ((t / L) * layer.P) % layer.P;
  const n = Math.ceil(HALF / layer.P) + 1;
  const copies = [];
  for (let k = -1; k < n; k++) {
    const left = s + k * layer.P;
    copies.push(<div key={k} style={abs({ left: mirror ? HALF - left - layer.P : left, top: 0, width: layer.P, height: H })}><Panels layer={layer} li={li} look={look} t={t} mirror={mirror} /></div>);
  }
  const mask = `linear-gradient(${mirror ? 270 : 90}deg, #000 0px, #000 ${FADE_AT - 1500}px, transparent ${FADE_AT}px)`;
  return (
    <div style={abs({ left: mirror ? HALF : 0, top: 0, width: HALF, height: H, overflow: "hidden", opacity: layer.alpha, WebkitMaskImage: mask, maskImage: mask })}>
      {copies}
    </div>
  );
}

export default function Shot({ meta: m, assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = { ...LOOKS[m.look || "light"] };
  if (!a) return null;
  if (look.key === "dark") look.deep = rgba(C.limestone_white, 0.1);
  return (
    <AbsoluteFill>
      <Stage W={W} H={H} background={look.bg}>
        <div style={abs({ left: W / 2 - 9000, top: H / 2 - 2600, width: 18000, height: 5200, opacity: 0.5, background: `radial-gradient(closest-side, ${rgba(look.hi, 0.9)}, ${rgba(look.hi, 0)})` })} />
        <FontProvider font={a.font}>
          {LAYERS.map((ly, i) => <Conveyor key={i} layer={ly} li={i} look={look} t={t} />)}
          {LAYERS.map((ly, i) => <Conveyor key={`m${i}`} layer={ly} li={i} look={look} t={t} mirror />)}
          <CentreCard look={look} logo={a.logo.url} mode="plate" t={t} L={L} />
        </FontProvider>
        <Seams look={look} />
      </Stage>
    </AbsoluteFill>
  );
}
