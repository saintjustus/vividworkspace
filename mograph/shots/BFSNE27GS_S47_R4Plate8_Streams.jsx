// BFSNE27GS S47 R4Plate8_Streams: round 4 Sessions backplate example (5 s; designed as a 24 s loop). Owner: B. 2D (DOM).
// Fine particle streams flow along gentle curves from the outer edges in toward the centre card, each square particle
// trailing a short tail; faint guide curves show the flow. Digital Blue with a little Limestone and Safety Green.
import React, { useMemo } from "react";
import { useT } from "../lib/three.jsx";
import { useGsAssets, rgba, C, abs } from "../lib/gs.jsx";
import { rng, bezier3 } from "../lib/math.js";
import { ASSETS, PlateDOM, W, H, CX, CY, frac } from "../lib/gs_plate4.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S47", name: "R4Plate8_Streams", owner: "B",
  title: "Round 4 Sessions backplate example 8 Streams: fine particle streams flow along curves in toward the centre card",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 5, seed: 2747,
  checkpoints: [0, 1.5, 3, 4.966],
  assets: ASSETS,
};

function useCurves() {
  return useMemo(() => {
    const r = rng(meta.seed), out = [];
    for (let i = 0; i < 40; i++) {
      const y0 = -100 + r() * 2120, yd = CY + (r() - 0.5) * 700;
      out.push({ p: [[-300, y0, 0], [1800 + r() * 2200, y0 + (r() - 0.5) * 900, 0], [4600 + r() * 1600, yd + (r() - 0.5) * 1100, 0], [CX - 1550 - r() * 250, yd, 0]],
        n: 4 + Math.floor(r() * 3), P: [12, 8, 24, 12][Math.floor(r() * 4)], ph: r(), col: r() < 0.1 ? C.safety_green : r() < 0.25 ? C.limestone_white : C.digital_blue });
    }
    return out;
  }, []);
}
function Streams({ t, mirror }) {
  const cv = useCurves(), X = (x) => (mirror ? W - x : x), out = [];
  cv.forEach((c, i) => {
    const d = c.p.map((q, j) => `${j ? (j === 1 ? "C" : "") : "M"}${X(q[0]).toFixed(0)} ${q[1].toFixed(0)}`).join(" ");
    out.push(<path key={`c${i}`} d={d} fill="none" stroke={rgba(C.accent_blue, 0.16)} strokeWidth={4} />);
    for (let k = 0; k < c.n; k++) {
      const u0 = frac(t / c.P + k / c.n + c.ph);
      for (let tr = 0; tr < 5; tr++) {
        const u = u0 - tr * 0.012; if (u < 0) continue;
        const [x, y] = bezier3(c.p[0], c.p[1], c.p[2], c.p[3], u), s = 20 - tr * 3, o = Math.sin(Math.PI * u) * (1 - tr * 0.19);
        out.push(<rect key={`p${i}_${k}_${tr}`} x={X(x) - s / 2} y={y - s / 2} width={s} height={s} fill={c.col} opacity={o} />);
      }
    }
  });
  return out;
}

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  if (!a) return null;
  return (
    <PlateDOM t={t} a={a}>
      <div style={abs({ left: 0, top: 0, width: W, height: H, background: `radial-gradient(ellipse 55% 140% at 50% 50%, ${C.builder_blue} 0%, ${C.dark_navy} 75%)` })} />
      <svg width={W} height={H} style={abs({ left: 0, top: 0 })}><Streams t={t} /><Streams t={t} mirror /></svg>
    </PlateDOM>
  );
}
