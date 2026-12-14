// Remotion entry for the depth renderer (scripts/depth/render.mjs). Plays a Figma shot that was split into one
// Lottie per layer (scripts/depth/split.mjs) with every layer on its own Z plane, a drifting camera and a
// background particle field. The Figma design itself is unchanged; the depth is added here.
//
// Props: { shot: "<JOB>_S##_<Name>", manifest (the split's manifest.json), k: output px per design px }.
// The layer Lotties are served from the bundle's public dir (the split's .layers folder).
//
// Layers stay 2D in DOM order (Figma's stacking), each with its own projected scale and offset, so nothing is
// re-sorted by depth and vectors stay crisp. Projection for a layer at base depth z (design px, + toward viewer):
//   s = (P - z) / P              compensation: with the camera centred the layer sits exactly where Figma has it
//   F = P / (P - z_eff)          z_eff = z (x spread) + float + dolly
//   R = P / (P - dolly)          the reference plane (z = 0) keeps its framing (a dolly zoom)
//   screen = centre + q * s*F/R + d * (1 - F/R)      q = point relative to the centre, d = camera drift
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { registerRoot, Composition, AbsoluteFill, staticFile, delayRender, continueRender, cancelRender, useCurrentFrame, useVideoConfig } from "remotion";
import { Lottie } from "@remotion/lottie";
import * as MissionControl3D from "./depth/BFSNE27CYL_S04_MissionControl3D.js";

const SHOTS = { BFSNE27CYL_S04_MissionControl3D: MissionControl3D };

// ---------------------------------------------------------------- helpers
function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, u) => a.map((v, i) => Math.round(v + (b[i] - v) * u));
const stripTag = (name) => name.replace(/^[A-Z]_/, "");

const cache = new Map();
function useLayerData(files) {
  const [data, setData] = useState(null);
  const [handle] = useState(() => delayRender("depth: loading layer Lotties", { timeoutInMilliseconds: 120000 }));
  useEffect(() => {
    let live = true;
    Promise.all(files.map((f) => {
      if (!cache.has(f)) cache.set(f, fetch(staticFile(f)).then((r) => { if (!r.ok) throw new Error(`${f}: HTTP ${r.status}`); return r.json(); }));
      return cache.get(f);
    }))
      .then((list) => { if (live) { setData(Object.fromEntries(files.map((f, i) => [f, list[i]]))); continueRender(handle); } })
      .catch((e) => cancelRender(e));
    return () => { live = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return data;
}

// ---------------------------------------------------------------- particles
function buildParticles(cfg, vp) {
  const R = mulberry32(cfg.seed);
  const far = cfg.near - cfg.depth;
  const xr = (vp.w / 2 + 140) * (MissionControl3D.P - far) / MissionControl3D.P;   // covers the view at the far end
  const yr = (vp.h / 2 + 140) * (MissionControl3D.P - far) / MissionControl3D.P;
  const pickColor = () => { let u = R(), acc = 0; for (const [c, w] of cfg.colors) { acc += w; if (u <= acc) return hex(c); } return hex(cfg.colors[0][0]); };
  return Array.from({ length: cfg.count }, () => ({
    x: (R() * 2 - 1) * xr, y: (R() * 2 - 1) * yr, z0: R() * cfg.depth,
    s: cfg.size[0] + (cfg.size[1] - cfg.size[0]) * Math.pow(R(), 1.6),
    a: cfg.alpha[0] + (cfg.alpha[1] - cfg.alpha[0]) * R(),
    col: pickColor(), rot: R() * Math.PI, spin: (R() < 0.5 ? -1 : 1) * (1 + Math.floor(R() * 2)),
    ph: R() * Math.PI * 2, wob: 20 + R() * 50,
  }));
}

function Particles({ shot, vp, k, t, cam }) {
  const ref = useRef(null);
  const cfg = shot.PARTICLES;
  const parts = useMemo(() => buildParticles(cfg, vp), [cfg, vp]);
  const fog = useMemo(() => hex(cfg.fog), [cfg]);
  useLayoutEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    const P = shot.P, far = cfg.near - cfg.depth, tr = shot.travel(t), TAU = Math.PI * 2, L = shot.LOOP_SECONDS;
    const cx = (vp.w / 2) * k, cy = (vp.h / 2) * k;
    for (const p of parts) {
      let z = far + ((((p.z0 + tr) % cfg.depth) + cfg.depth) % cfg.depth);
      const F = P / (P - z);
      const x = p.x + p.wob * Math.sin((TAU * t) / 15 + p.ph);
      const y = p.y + p.wob * 0.6 * Math.cos((TAU * t) / 10 + p.ph);
      const sx = cx + (x * F + cam.dx * (1 - F)) * k, sy = cy + (y * F + cam.dy * (1 - F)) * k;
      const size = p.s * F * k;
      if (sx < -size || sy < -size || sx > cv.width + size || sy > cv.height + size) continue;
      const fade = MissionControl3D.smoothstep(far, far + 600, z) * (1 - MissionControl3D.smoothstep(cfg.near - 450, cfg.near, z));
      const a = p.a * fade; if (a < 0.01) continue;
      const c = mix(p.col, fog, cfg.fogMax * MissionControl3D.smoothstep(-300, far, z));
      ctx.setTransform(1, 0, 0, 1, sx, sy);
      ctx.rotate(p.rot + (TAU * p.spin * t) / L);
      ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
      ctx.fillRect(-size / 2, -size / 2, size, size);
    }
  }, [t, cam.dx, cam.dy, k]);
  return <canvas ref={ref} width={Math.round(vp.w * k)} height={Math.round(vp.h * k)} style={{ position: "absolute", left: 0, top: 0, width: vp.w * k, height: vp.h * k }} />;
}

// ---------------------------------------------------------------- one viewport (a screen half) with its layers
function Viewport({ shot, vp, pad, k, t, data }) {
  const cam = shot.camera(t);
  const P = shot.P;
  const R = P / (P - cam.dolly);
  const cx = (pad + vp.w / 2) * k, cy = (pad + vp.h / 2) * k;
  return (
    <div style={{ position: "absolute", left: vp.x * k, top: vp.y * k, width: vp.w * k, height: vp.h * k, overflow: "hidden", background: shot.BACKGROUND }}>
      <Particles shot={shot} vp={vp} k={k} t={t} cam={cam} />
      {vp.layers.map((L) => {
        const name = stripTag(L.name);
        const conf = shot.LAYERS[name] || { z: 0 };
        const zb = conf.z * (conf.spread === false ? 1 : cam.spread);
        const s = (P - zb) / P;
        const F = P / (P - (zb + shot.floatZ(name, t, cam) + cam.dolly));
        const g = (s * F) / R, off = 1 - F / R;
        return (
          <div key={L.file} style={{
            position: "absolute", left: -pad * k, top: -pad * k, width: L.w * k, height: L.h * k,
            transformOrigin: `${cx}px ${cy}px`,
            transform: `translate(${(cam.dx * off * k).toFixed(3)}px, ${(cam.dy * off * k).toFixed(3)}px) scale(${g.toFixed(6)})`,
          }}>
            <Lottie animationData={data[L.file]} loop={false} renderer="svg"
              style={{ width: L.w * k, height: L.h * k, lineHeight: 0, overflow: "hidden" }} />
          </div>
        );
      })}
    </div>
  );
}

const Depth = ({ shot: id, manifest, k }) => {
  const shot = SHOTS[id];
  if (!shot) throw new Error(`no depth shot '${id}' (have: ${Object.keys(SHOTS).join(", ")})`);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const files = useMemo(() => manifest.viewports.flatMap((v) => v.layers.map((l) => l.file)), [manifest]);
  const data = useLayerData(files);
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: shot.BACKGROUND }}>
      {data ? manifest.viewports.map((vp) => <Viewport key={vp.name} shot={shot} vp={vp} pad={manifest.pad} k={k} t={t} data={data} />) : null}
    </AbsoluteFill>
  );
};

const Root = () => (
  <Composition
    id="Depth"
    component={Depth}
    width={1920}
    height={1080}
    fps={30}
    durationInFrames={1}
    defaultProps={{ shot: Object.keys(SHOTS)[0], manifest: null, k: 1 }}
    calculateMetadata={({ props }) => {
      const m = props.manifest;
      if (!m) return {};
      const even = (v) => Math.round(v / 2) * 2;
      return { width: even(m.frame.w * props.k), height: even(m.frame.h * props.k), fps: m.fps, durationInFrames: Math.round(m.duration * m.fps) };
    }}
  />
);

registerRoot(Root);
