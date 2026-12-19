// BFSNE27GS S31 R3Bump1V2_Crossing: round 3, Logo bumper 1 V2 (Bumper 1 with Ian's notes of 18 Dec). Owner: B.
// 2D mograph in DOM with a 2.5D camera zoom-through. Kit: mograph/lib/gs_takeover.jsx.
//   - Lines and movement cross each other instead of stopping in the middle: streaks shoot across the whole canvas both
//     ways (plus vertical streaks), the colour lanes interlock past the middle, the Graphite swipe crosses (top half
//     from the left, bottom half from the right) with lines and bars running both ways, and in the hold the rail bars
//     cross behind the centre card.
//   - No grey before the Graphite swipe (round 2's grey zoom panels at about 1-2 s are gone).
//   - After the green squares, Builder Blue / Accent, Digital Blue and Limestone / Navy / Red squares take over in the
//     same way over part of the cells, so the screen is never a whole green field.
// Beats (16 s: 7 s intro, then an exact 9 s hold loop): 0 streaks, 0.32 lanes, 1.55 navy crossing wipe, 1.7 zoom,
// 2.7 Graphite swipe, 3.22 squares, 4.15 break centre-out to the hold.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT } from "../lib/three.jsx";
import { FontProvider } from "../lib/bfs.jsx";
import { LOOKS, useGsAssets, Seams, PunchStage, C, abs } from "../lib/gs.jsx";
import { W, H, punchAt, CrossStreaks, CrossBands, Zoom2, CrossSwipe, MosaicSquares, HoldBack, HoldFront } from "../lib/gs_takeover.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S31", name: "R3Bump1V2_Crossing", owner: "B",
  title: "Round 3 Logo bumper 1 V2: crossing lines and lanes, zoom-through, crossing Graphite swipe, multi-colour squares, logo",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 16, seed: 2731,
  checkpoints: [0.4, 0.8, 1.1, 1.5, 2.0, 2.5, 2.9, 3.3, 3.6, 3.9, 4.4, 5.2, 7, 11, 15.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = LOOKS.dark;
  if (!a) return null;
  const punch = punchAt(t, [0.92, 2.05, 3.45, 4.02, 4.2]);
  return (
    <AbsoluteFill>
      <PunchStage punch={punch} background={C.dark_navy}>
        <FontProvider font={a.font}>
          <HoldBack />
          <HoldFront t={t} look={look} logo={a.logo.url} />
          {t < 3.55 && <div style={abs({ left: 0, top: 0, width: W, height: H, background: C.dark_navy })} />}
          {t < 3.55 && <CrossBands t={t} />}
          {t < 3.55 && <CrossStreaks t={t} seed={meta.seed} />}
          {t < 4.2 && <Zoom2 t={t} seed={meta.seed + 3} />}
          <CrossSwipe t={t} seed={meta.seed + 5} />
          <MosaicSquares t={t} />
        </FontProvider>
      </PunchStage>
      <PunchStage><Seams look={look} /></PunchStage>
    </AbsoluteFill>
  );
}
