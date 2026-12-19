// BFSNE27GS S46 R4Plate7_Framing: round 4 Sessions backplate example (5 s; designed as a 24 s loop). Owner: B. 2D (DOM).
// A blueprint of wall framing (plates, studs, a window and a door with headers, sills and cripples) drawn in fine Digital
// Blue lines on screens 1-2 and 4-5; bright glints travel slowly along the timbers toward the centre card. A building
// theme for a building-supply brand, on a Builder Blue to navy field with a faint drafting grid.
import React, { useMemo } from "react";
import { useT } from "../lib/three.jsx";
import { useGsAssets, rgba, C, abs } from "../lib/gs.jsx";
import { ASSETS, PlateDOM, W, H, HALF, frac } from "../lib/gs_plate4.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S46", name: "R4Plate7_Framing", owner: "B",
  title: "Round 4 Sessions backplate example 7 Framing: blueprint wall framing in fine lines with glints travelling along the timbers",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 5, seed: 2746,
  checkpoints: [0, 1.5, 3, 4.966],
  assets: ASSETS,
};

const TOP = 250, BOT = 1700, END = 6500, SP = 240;
const WIN = { x0: 1250, x1: 2210, head: 640, sill: 1200 }, DOOR = { x0: 4170, x1: 5010, head: 560 };
// line segments [x1, y1, x2, y2, weight] for the left wall, drawn outside-in
function useLines() {
  return useMemo(() => {
    const L = [];
    L.push([0, BOT, END, BOT, 12], [0, BOT - 34, END, BOT - 34, 6], [0, TOP, END, TOP, 12], [0, TOP + 34, END, TOP + 34, 6]);
    for (let x = 120; x <= END; x += SP) {
      const inWin = x > WIN.x0 && x < WIN.x1, inDoor = x > DOOR.x0 && x < DOOR.x1;
      if (inWin) { L.push([x, TOP + 34, x, WIN.head - 40, 6], [x, WIN.sill + 20, x, BOT - 34, 6]); continue; }
      if (inDoor) { L.push([x, TOP + 34, x, DOOR.head - 40, 6]); continue; }
      L.push([x, TOP + 34, x, BOT - 34, 6]);
    }
    for (const O of [WIN, DOOR]) {
      L.push([O.x0 - 30, O.head - 40, O.x1 + 30, O.head - 40, 10], [O.x0 - 30, O.head, O.x1 + 30, O.head, 10]);
      L.push([O.x0 - 30, TOP + 34, O.x0 - 30, BOT - 34, 8], [O.x1 + 30, TOP + 34, O.x1 + 30, BOT - 34, 8]);
      L.push([O.x0, O.head, O.x0, BOT - 34, 6], [O.x1, O.head, O.x1, BOT - 34, 6]);
    }
    L.push([WIN.x0, WIN.sill, WIN.x1, WIN.sill, 10], [WIN.x0, WIN.sill + 20, WIN.x1, WIN.sill + 20, 6]);
    L.push([5400, BOT - 34, 6300, TOP + 34, 6]);                                  // let-in brace
    return L;
  }, []);
}
function Wall({ t, mirror }) {
  const lines = useLines();
  const X = (x) => (mirror ? W - x : x);
  return (
    <>
      {lines.map(([x1, y1, x2, y2, w], i) => <line key={i} x1={X(x1)} y1={y1} x2={X(x2)} y2={y2} stroke={rgba(C.digital_blue, 0.38)} strokeWidth={w} />)}
      {lines.map(([x1, y1, x2, y2, w], i) => {
        const len = Math.hypot(x2 - x1, y2 - y1), period = len + 2600, off = -frac(t / [12, 8, 24][i % 3] + i * 0.137) * period;
        return <line key={`g${i}`} x1={X(x1)} y1={y1} x2={X(x2)} y2={y2} stroke={i % 7 ? C.digital_blue : C.limestone_white} strokeWidth={w + 4} strokeLinecap="round"
          strokeDasharray={`220 ${period - 220}`} strokeDashoffset={off} opacity={0.95} />;
      })}
      {[[WIN.x0 - 30, WIN.head - 40], [WIN.x1 + 30, WIN.head - 40], [DOOR.x0 - 30, DOOR.head - 40], [DOOR.x1 + 30, DOOR.head - 40]].map(([x, y], i) =>
        <rect key={`n${i}`} x={X(x) - 20} y={y - 20} width={40} height={40} fill={C.safety_green} />)}
    </>
  );
}

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  if (!a) return null;
  return (
    <PlateDOM t={t} a={a}>
      <div style={abs({ left: 0, top: 0, width: W, height: H, background: `linear-gradient(90deg, ${C.builder_blue} 0%, ${C.dark_navy} 40%, ${C.dark_navy} 60%, ${C.builder_blue} 100%)` })} />
      <div style={abs({ left: 0, top: 0, width: W, height: H, backgroundImage: `linear-gradient(${rgba(C.digital_blue, 0.07)} 2px, transparent 2px), linear-gradient(90deg, ${rgba(C.digital_blue, 0.07)} 2px, transparent 2px)`, backgroundSize: "120px 120px" })} />
      <svg width={W} height={H} style={abs({ left: 0, top: 0 })}><Wall t={t} /><Wall t={t} mirror /></svg>
    </PlateDOM>
  );
}
