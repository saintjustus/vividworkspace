// BFSNE27HALL S84 WayfindingWelcome: brand-update concept 5 of 10 (Isaiah, 17 Dec 2026). Owner: A.
// The NE27 wayfinding signage (61384-26 Wayfinding Cube 3, aisle signs, hat station meterboard) in motion on the
// hallway canvas (West 0-2432 + South 2432-4032, built 4032x1024, rendered natively at 12096x3072).
// Graphite ground; a Safety Green band rises from the bottom (the cube's split) and uncovers ALMOST THERE (Y3) while
// YOU ARE drops in with a Safety Green One Dot; a big Graphite arrow glides in and nudges toward the South face, the
// way guests walk. Plan strips and square nodes flow West -> South on three parallax depths (each wraps seamlessly,
// blurred by its own speed). On the South face: the reversed logo, a NATIONAL EVENT 2027 | LAS VEGAS chip, the hat
// station's HATS / OFF TO YOU, and a see-through Graphite "Pick A Cap" card with a Safety Green Scroll Bar.
// Exit: everything glides on toward the South and fades while the green band lowers, back to Graphite.
// Door zones (W x 1178-1582, S x 3154-3555, y 768-1024) carry only flowing plan strips.
import React from "react";
import {
  C, EASE, env, rgba, abs, clamp, lerp, segment, useClock, useJson, FontProvider, Stage, Scene, Layer, Move, MotionBlur, WrapLayer,
  SeeCard, ScrollBar, Logo, Type, OneDot, useMeasure,
} from "../lib/bfs.jsx";
import { rng } from "../lib/math.js";

export const meta = {
  job: "BFSNE27HALL",
  shot: "S84",
  name: "WayfindingWelcome",
  owner: "A",
  title: "Brand update concept 5: event wayfinding (Graphite / Safety Green split, arrow, hat station card) with flowing plan strips",
  design: { width: 4032, height: 1024 },
  fps: 30,
  seconds: 20,
  seed: 1784,
  checkpoints: [0.5, 1.6, 2.6, 4, 6, 8.5, 11, 13.5, 16, 17.6, 18.6, 19.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const W = 4032, H = 1024, SPLIT = 590, CAP = 0.72;
const cam = (tt) => ({ x: lerp(-30, 30, EASE.glide(segment(tt, 0, 17))), y: 0, z: lerp(0, 50, EASE.glide(segment(tt, 0, 17))) });

// plan strips per depth: [period-local x, y, length, thickness, node?]
const PERIOD = 2016; // W / 2: each strip layer repeats twice across the wall
const STRIPS = (() => {
  const r = rng(meta.seed);
  const mk = (n, thick, lenR, yBands) => Array.from({ length: n }, () => {
    const band = r.pick(yBands);
    return { x: r.range(0, PERIOD), y: Math.round(r.range(band[0], band[1])), len: r.range(lenR[0], lenR[1]), thick, node: r() < 0.6, block: r() < 0.3 };
  });
  return [
    mk(16, 2, [160, 520], [[40, 560], [620, 1000]]),          // far
    mk(10, 3, [220, 640], [[40, 90], [610, 1000]]),           // mid
    mk(5, 4, [300, 760], [[22, 60], [930, 1006]]),            // near (top and bottom margins only)
  ];
})();
const SPEEDS = [PERIOD / 20, (2 * PERIOD) / 20, (3 * PERIOD) / 20]; // whole periods per 20 s: seamless on the loop

function Strips({ k, t, fps, op }) {
  const list = STRIPS[k];
  const alpha = [0.32, 0.55, 0.85][k];
  const node = [10, 14, 18][k];
  return (
    <WrapLayer W={W} H={H} period={PERIOD} shift={(tt) => SPEEDS[k] * tt} t={t} fps={fps} opacity={op}>
      {list.map((s, i) => {
        const col = s.y < SPLIT ? C.safety_green : C.graphite;
        return (
          <React.Fragment key={i}>
            <div style={abs({ left: s.x, top: s.y - s.thick / 2, width: s.len, height: s.thick, background: rgba(col, alpha) })} />
            {s.node && <div style={abs({ left: s.x + s.len - node / 2, top: s.y - node / 2, width: node, height: node, background: rgba(col, Math.min(1, alpha + 0.15)) })} />}
            {s.block && <div style={abs({ left: s.x + s.len * 0.3, top: s.y - s.thick * 2.5, width: s.len * 0.22, height: s.thick * 5, background: rgba(col, alpha) })} />}
          </React.Fragment>
        );
      })}
    </WrapLayer>
  );
}

// the wayfinding arrow (cube 3): rounded shaft + head, pointing right. (x, y) = left of the shaft centre line
const Arrow = ({ x, y, len = 760, color = C.graphite }) => {
  const sh = 104, hh = 214, hl = 230;
  const d = `M${x} ${y - sh / 2 + 10}Q${x} ${y - sh / 2} ${x + 12} ${y - sh / 2}L${x + len - hl} ${y - sh / 2 - 6}L${x + len - hl} ${y - hh / 2}L${x + len} ${y}L${x + len - hl} ${y + hh / 2}L${x + len - hl} ${y + sh / 2 + 6}L${x + 12} ${y + sh / 2}Q${x} ${y + sh / 2} ${x} ${y + sh / 2 - 10}Z`;
  return <svg style={abs({ left: 0, top: 0, width: 1, height: 1, overflow: "visible" })}><path d={d} fill={color} strokeLinejoin="round" stroke={color} strokeWidth={14} /></svg>;
};

function Shot({ assets }) {
  const { t, fps } = useClock();
  const measure = useMeasure();
  // the green band: rises 0.4-2.4 s, lowers 18.0-19.7 s
  const bandTop = lerp(H, SPLIT, env(t, 0.4, 2.4, EASE.reveal)) + (H - SPLIT) * env(t, 18.0, 19.7, EASE.inOut);
  const stripOp = env(t, 0, 1.6) * (1 - env(t, 18.4, 19.9));
  const on = (delay) => (tt) => [1500 * EASE.inOut(segment(tt, 17.0 + delay, 19.3 + delay * 0.5)), 0];
  const fade = (delay) => 1 - env(t, 18.0 + delay, 19.4 + delay * 0.3);

  // headline
  const s1 = 250, s2 = 226;
  const hx = 250, y1 = 300, y2 = SPLIT - s2 * CAP * 0.1;
  const p1 = env(t, 1.7, 2.9, EASE.drop);
  // arrow: glides in, then nudges toward the South face every 4 s
  const arrowIn = (tt) => lerp(-1500, 0, EASE.drive(segment(tt, 3.0, 5.4)));
  const nudge = (tt) => { const c = ((tt - 6) % 4 + 4) % 4; return tt < 6 ? 0 : 46 * Math.sin(Math.PI * clamp(c / 1.6)) ** 2; };
  // South face
  const hatsW = measure("HATS", { weight: "bold", size: 190, tracking: -11 });
  const offW = measure("OFF TO YOU", { weight: "bold", size: 78, tracking: -6 });
  const chipA = measure("NATIONAL EVENT 2027", { weight: "medium", size: 34 }), chipB = measure("LAS VEGAS", { weight: "medium", size: 34 });

  return (
    <>
      <Strips k={0} t={t} fps={fps} op={stripOp} />
      {/* the Safety Green band (no parallax: it is the wall's split) */}
      <div style={abs({ left: 0, top: bandTop, width: W, height: H - bandTop + 2, background: C.safety_green })} />
      <Strips k={1} t={t} fps={fps} op={stripOp} />
      <Scene W={W} H={H} cam={cam} t={t} fps={fps} D={2400}>
        <Layer z={0}>
          {/* YOU ARE / ALMOST THERE (West) */}
          <Move pos={on(0)} t={t} fps={fps} opacity={fade(0)}>
            <OneDot x={hx + 10} y={y1} capH={s1 * CAP} color={C.safety_green} p={env(t, 1.2, 1.8, EASE.drop)} />
            <div style={abs({ left: 0, top: 0, width: "100%", height: "100%", opacity: p1, transform: `translateY(${(1 - p1) * -80}px)` })}>
              <Type text="YOU ARE" weight="medium" size={s1} tracking={-13} fill={C.safety_green} x={hx + 10} y={y1} />
            </div>
            <div style={abs({ left: 0, top: 0, width: "100%", height: "100%", clipPath: `inset(${Math.max(0, bandTop - s2 * CAP * 0.12)}px 0 0 0)` })}>
              <Type text="ALMOST THERE" weight="bold" size={s2} tracking={-11} fill={C.graphite} x={hx} y={y2} />
            </div>
          </Move>
          <Move pos={(tt) => [arrowIn(tt) + nudge(tt) + on(0.08)(tt)[0], 0]} t={t} fps={fps} opacity={fade(0.08)}>
            <Arrow x={hx + 20} y={888} len={840} />
          </Move>
          {/* South: logo + event chip */}
          <Move pos={(tt) => [on(0.2)(tt)[0], lerp(-260, 0, EASE.drop(segment(tt, 4.6, 6.2)))]} t={t} fps={fps} opacity={env(t, 4.6, 5.2) * fade(0.2)}>
            <Logo src={assets.logo} x={2620} y={110} h={96} />
          </Move>
          <Move pos={(tt) => [on(0.24)(tt)[0] + lerp(-500, 0, EASE.drop(segment(tt, 5.2, 6.8))), 0]} t={t} fps={fps} opacity={env(t, 5.2, 5.8) * fade(0.24)}>
            {(() => {
              const pad = 26, gap = 24, w = chipA + chipB + pad * 2 + gap * 2 + 3, h = 34 * 1.7;
              return (
                <div style={abs({ left: 2620, top: 268, width: w, height: h, background: C.limestone_white, borderRadius: 6 })}>
                  <Type text="NATIONAL EVENT 2027" weight="medium" size={34} fill={C.graphite} x={pad} y={(h - 34 * CAP) / 2} />
                  <div style={abs({ left: pad + chipA + gap, top: h * 0.22, width: 3, height: h * 0.56, background: C.digital_blue })} />
                  <Type text="LAS VEGAS" weight="medium" size={34} fill={C.graphite} x={pad + chipA + gap * 2 + 3} y={(h - 34 * CAP) / 2} />
                </div>
              );
            })()}
          </Move>
          {/* South: HATS / OFF TO YOU */}
          <Move pos={(tt) => [on(0.32)(tt)[0], lerp(-300, 0, EASE.drop(segment(tt, 6.4, 8.0)))]} t={t} fps={fps} opacity={env(t, 6.4, 7.0) * fade(0.32)}>
            <OneDot x={3330} y={110} capH={190 * CAP} color={C.safety_green} p={env(t, 6.2, 6.8, EASE.drop)} />
            <Type text="HATS" weight="bold" size={190} tracking={-11} fill={C.limestone_white} x={3330} y={110} />
            <div style={abs({ left: 3330 + hatsW - offW - 44, top: 268, width: offW + 44, height: 78 * 1.2, background: C.safety_green, borderRadius: 6,
              clipPath: `inset(0 ${(1 - env(t, 7.0, 8.0, EASE.inOut)) * 100}% 0 0)` })}>
              <Type text="OFF TO YOU" weight="bold" size={78} tracking={-6} fill={C.graphite} x={22} y={(78 * 1.2 - 78 * CAP) / 2} />
            </div>
          </Move>
        </Layer>
        {/* see-through Graphite card over the split (nearer, so it slides over the band) */}
        <Layer z={90}>
          <Move pos={(tt) => [on(0.4)(tt)[0], lerp(420, 0, EASE.drop(segment(tt, 8.0, 9.8)))]} t={t} fps={fps} opacity={env(t, 8.0, 8.6) * fade(0.4)}>
            <SeeCard x={2600} y={440} w={540} h={250} tint={C.graphite} alpha={0.8} edge={C.safety_green} edgeW={2.5} radius={12}>
              <ScrollBar x={0} y={50} len={90} thick={14} color={C.safety_green} p={env(t, 8.8, 9.6)} />
              <Type text="Pick A Cap" weight="bold" size={54} fill={C.safety_green} x={42} y={46} opacity={env(t, 8.9, 9.6)} />
              <Type text="Compliments of" weight="regular" size={38} fill={C.limestone_white} x={42} y={118} opacity={env(t, 9.1, 9.8)} />
              <Type text="Builders FirstSource." weight="regular" size={38} fill={C.limestone_white} x={42} y={170} opacity={env(t, 9.2, 9.9)} />
            </SeeCard>
          </Move>
        </Layer>
      </Scene>
      <Strips k={2} t={t} fps={fps} op={stripOp} />
    </>
  );
}

export default function BFSNE27HALL_S84({ assets }) {
  const data = useJson(assets);
  if (!data) return null;
  return (
    <Stage W={W} H={H} background={C.graphite}>
      <FontProvider font={data.font}><Shot assets={assets} /></FontProvider>
    </Stage>
  );
}
