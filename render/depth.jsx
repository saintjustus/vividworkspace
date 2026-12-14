// Remotion entry for the depth renderer (scripts/depth/render.mjs). Plays a Figma shot that was split into one
// Lottie per layer (scripts/depth/split.mjs) with every layer on its own Z plane, a drifting camera and a
// world-space particle field in depth bands between the layers, seen through the camera of the Figma zoom. The Figma design itself is unchanged; the depth is added here.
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

// ---------------------------------------------------------------- Figma keyframes -> camera
// Figma easing belongs to the segment that ENDS at a keyframe (as in scripts/lottie/scene2lottie.mjs).
function cubicBezier(x1, y1, x2, y2, x) {
  const bx = (u) => 3 * x1 * u * (1 - u) * (1 - u) + 3 * x2 * u * u * (1 - u) + u * u * u;
  const by = (u) => 3 * y1 * u * (1 - u) * (1 - u) + 3 * y2 * u * u * (1 - u) + u * u * u;
  let lo = 0, hi = 1, u = x;
  for (let i = 0; i < 40; i++) { u = (lo + hi) / 2; if (bx(u) < x) lo = u; else hi = u; }
  return by(u);
}
const num = (v) => (v && typeof v === "object" ? v.x : v);
function evalTrack(frames, t, dflt) {
  if (!frames || !frames.length) return dflt;
  if (t <= frames[0][0]) return num(frames[0][2]);
  for (let i = 0; i < frames.length - 1; i++) {
    const [t0, , v0] = frames[i], [t1, , v1, ease] = frames[i + 1];
    if (t <= t1) {
      let u = (t - t0) / (t1 - t0);
      if (ease && ease.bezier && ease.type !== "LINEAR") u = cubicBezier(...ease.bezier, u);
      else if (ease && ease.type === "HOLD") u = 0;
      return num(v0) + (num(v1) - num(v0)) * u;
    }
  }
  return num(frames[frames.length - 1][2]);
}

/** The Figma camera from the camera layer's keyframes: map point p -> A + S * p (viewport coords). The camera
 *  sits at distance P / S from the map plane, looking at e (viewport coords on the map plane). */
function figmaCamera(base, t, vp, P) {
  const tr = (base && base.tracks) || {};
  const S = evalTrack(tr.SCALE_XY, t, 1);
  const Tx = evalTrack(tr.TRANSLATION_X, t, 0), Ty = evalTrack(tr.TRANSLATION_Y, t, 0);
  const cmx = base ? base.m[2] + base.w / 2 : vp.w / 2, cmy = base ? base.m[5] + base.h / 2 : vp.h / 2;
  const Ax = cmx + Tx - S * cmx, Ay = cmy + Ty - S * cmy;
  return { S, Ax, Ay, ex: (vp.w / 2 - Ax) / S, ey: (vp.h / 2 - Ay) / S, D: P / S };
}

// ---------------------------------------------------------------- particles (world space, in depth bands)
function buildParticles(shot, vp, base) {
  const cfg = shot.PARTICLES, P = shot.P;
  const R = mulberry32(cfg.seed);
  // Where the camera looks over the whole timeline, so every particle can be placed somewhere it will be seen.
  const samples = [];
  for (let t = 0; t <= shot.LOOP_SECONDS; t += 0.2) samples.push(figmaCamera(base, t, vp, P));
  const pickColor = () => { let u = R(), acc = 0; for (const [c, w] of cfg.colors) { acc += w; if (u <= acc) return hex(c); } return hex(cfg.colors[0][0]); };
  const out = {};
  for (const band of cfg.bands) {
    out[band.name] = Array.from({ length: band.count }, () => {
      const z = band.z[0] + (band.z[1] - band.z[0]) * R();
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const c of samples) {
        const dist = c.D - z; if (dist < cfg.nearFade[0]) continue;
        const hw = (vp.w / 2 + 90) * dist / P, hh = (vp.h / 2 + 90) * dist / P;
        x0 = Math.min(x0, c.ex - hw); x1 = Math.max(x1, c.ex + hw); y0 = Math.min(y0, c.ey - hh); y1 = Math.max(y1, c.ey + hh);
      }
      if (!Number.isFinite(x0)) { x0 = 0; x1 = vp.w; y0 = 0; y1 = vp.h; }
      return {
        x: x0 + (x1 - x0) * R(), y: y0 + (y1 - y0) * R(), z,
        s: cfg.size[0] + (cfg.size[1] - cfg.size[0]) * Math.pow(R(), 1.6),
        a: (cfg.alpha[0] + (cfg.alpha[1] - cfg.alpha[0]) * R()) * (band.alpha ?? 1),
        col: pickColor(), rot: R() * Math.PI, spin: (R() < 0.5 ? -1 : 1) * (1 + Math.floor(R() * 2)),
        ph: R() * Math.PI * 2,
      };
    });
  }
  return out;
}

/**
 * One band of particles, drawn on its own canvas between two Figma layers. Projection (map plane = z 0):
 *   dist = (P - dolly) / S - z      the Figma camera (distance P / S), pushed by the depth dolly (scaled by 1 / S)
 *   F = P / dist, M = F / (S * R)   M = magnification relative to the map plane (R = the layers' dolly zoom)
 *   screen = centre + (p - e) * F / R + drift * (1 - M)
 * A particle on the map plane moves exactly with the Figma map; deeper ones move less, nearer ones more.
 */
function ParticleBand({ shot, vp, k, t, cam, figCam, parts, keep, overlay }) {
  const ref = useRef(null);
  const cfg = shot.PARTICLES;
  const fog = useMemo(() => hex(cfg.fog), [cfg]);
  useLayoutEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.filter = "none";
    ctx.clearRect(0, 0, cv.width, cv.height);
    const P = shot.P, TAU = Math.PI * 2, L = shot.LOOP_SECONDS, ss = MissionControl3D.smoothstep;
    const { S, ex, ey } = figCam;
    const Rr = P / (P - cam.dolly);
    const D = (P - cam.dolly) / S;
    const cx = vp.w / 2, cy = vp.h / 2;
    const fade = overlay ? keep.fade : 1;
    if (fade < 0.01) return;
    // Keep particles off the main objects: a particle whose centre lands on a keep-off shape (the map's land) or,
    // for the overlay band, inside a visible text box, is not drawn at all (no half-cut squares).
    const onObject = (sx, sy) => {
      if (overlay) for (const [x0, y0, x1, y1] of keep.boxes) if (sx > x0 && sx < x1 && sy > y0 && sy < y1) return true;
      for (const sh of keep.shapes) {
        ctx.setTransform(...sh.mat);
        for (const q of sh.p2d) if (ctx.isPointInPath(q.p, sx, sy, q.rule)) return true;
      }
      return false;
    };
    for (const p of parts) {
      const dist = D - p.z;
      if (dist <= cfg.nearFade[0]) continue;
      const F = P / dist, M = F / (S * Rr);
      const x = p.x + cfg.wobble * Math.sin((TAU * t) / 15 + p.ph);
      const y = p.y + cfg.wobble * 0.7 * Math.cos((TAU * t) / 10 + 1.7 * p.ph);
      const sx = (cx + (x - ex) * F / Rr + cam.dx * (1 - M)) * k;
      const sy = (cy + (y - ey) * F / Rr + cam.dy * (1 - M)) * k;
      const mag = F / Rr;   // on-screen magnification of the particle (design px per world px)
      const size = p.s * (F / Rr) * k;
      const pad = size * 2 + 20;
      if (sx < -pad || sy < -pad || sx > cv.width + pad || sy > cv.height + pad) continue;
      const a = p.a * fade * ss(cfg.nearFade[0], cfg.nearFade[1], dist);
      if (a < 0.01) continue;
      if (onObject(sx, sy)) continue;
      const c = mix(p.col, fog, cfg.fogMax * ss(cfg.fogNear, cfg.fogFar, dist));
      const blur = mag > cfg.blurFrom ? Math.min(14, (mag - cfg.blurFrom) * 2.2) * k : 0;
      ctx.filter = blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : "none";
      ctx.setTransform(1, 0, 0, 1, sx, sy);
      ctx.rotate(p.rot + (TAU * p.spin * t) / L);
      ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
      ctx.fillRect(-size / 2, -size / 2, size, size);
    }
  }, [t, cam.dx, cam.dy, cam.dolly, figCam.S, figCam.ex, figCam.ey, k, keep]);
  return <canvas ref={ref} width={Math.round(vp.w * k)} height={Math.round(vp.h * k)} style={{ position: "absolute", left: 0, top: 0, width: vp.w * k, height: vp.h * k }} />;
}

// ---------------------------------------------------------------- one viewport (a screen half) with its layers
function Viewport({ shot, vp, pad, k, t, data, flat }) {
  // flat: no depth, no camera move, no particles. The layers must then match Figma's own render (layer check).
  const cam = flat ? { dolly: 0, spread: 1, dx: 0, dy: 0 } : shot.camera(t);
  const P = shot.P;
  const R = P / (P - cam.dolly);
  const cx = (pad + vp.w / 2) * k, cy = (pad + vp.h / 2) * k;
  // A layer's depth transform: screen = centre + (q - centre) * g + (ox, oy), q = the point as Figma places it.
  const xform = (name) => {
    const conf = shot.LAYERS[name] || { z: 0 };
    const zb = conf.z * (conf.spread === false ? 1 : cam.spread);
    const s = (P - zb) / P;
    const F = P / (P - (zb + (flat ? 0 : shot.floatZ(name, t, cam)) + cam.dolly));
    return { g: (s * F) / R, ox: cam.dx * (1 - F / R), oy: cam.dy * (1 - F / R) };
  };
  const camBase = useMemo(() => (vp.layers.find((L) => stripTag(L.name) === shot.CAMERA_LAYER) || {}).base || null, [vp, shot]);
  const parts = useMemo(() => buildParticles(shot, vp, camBase), [shot, vp, camBase]);
  const shapes = useMemo(() => (vp.shapes || []).map((sh) => ({ ...sh, p2d: sh.paths.map((q) => ({ p: new Path2D(q.d), rule: /EVEN/i.test(q.wind) ? "evenodd" : "nonzero" })) })), [vp]);
  const figCam = figmaCamera(camBase, t, vp, P);
  const keep = useMemo(() => {
    const ko = shot.PARTICLES.keepOff || {};
    const Cx = vp.w / 2, Cy = vp.h / 2;
    const out = { shapes: [], boxes: [], fade: 1 };
    if (flat) return out;
    for (const sh of shapes) {
      // Shapes inside the camera layer move with the Figma zoom (q = A + S * p); then the layer's depth transform.
      const onCam = sh.layer === shot.CAMERA_LAYER;
      const S = onCam ? figCam.S : 1, Ax = onCam ? figCam.Ax : 0, Ay = onCam ? figCam.Ay : 0;
      const { g, ox, oy } = xform(sh.layer);
      const [m0, m1, m2, m3, m4, m5] = sh.m, gs = k * g * S;
      sh.mat = [gs * m0, gs * m3, gs * m1, gs * m4, k * (Cx * (1 - g) + g * (Ax + S * m2) + ox), k * (Cy * (1 - g) + g * (Ay + S * m5) + oy)];
      out.shapes.push(sh);
    }
    for (const name of ko.boxes || []) {
      const L = vp.layers.find((x) => stripTag(x.name) === name); if (!L) continue;
      const tr = L.base.tracks || {};
      if (evalTrack(tr.OPACITY, t, 1) < 0.05) continue;
      const { g, ox, oy } = xform(name), b = ko.boxPad || 0;
      const x0 = L.base.m[2] + evalTrack(tr.TRANSLATION_X, t, 0) - b, y0 = L.base.m[5] + evalTrack(tr.TRANSLATION_Y, t, 0) - b;
      const X = (x) => k * (Cx + (x - Cx) * g + ox), Y = (y) => k * (Cy + (y - Cy) * g + oy);
      out.boxes.push([X(x0), Y(y0), X(x0 + L.base.w + 2 * b), Y(y0 + L.base.h + 2 * b)]);
    }
    for (const name of ko.fadeWith || []) {
      const L = vp.layers.find((x) => stripTag(x.name) === name); if (!L) continue;
      out.fade *= 1 - evalTrack((L.base.tracks || {}).OPACITY, t, 0);
    }
    return out;
  }, [t, k, flat, shapes, vp]); // eslint-disable-line react-hooks/exhaustive-deps
  const band = (b) => <ParticleBand key={`band_${b.name}`} shot={shot} vp={vp} k={k} t={t} cam={cam} figCam={figCam} parts={parts[b.name]} keep={keep} overlay={!!b.overlay} />;
  const bandsBefore = (name) => flat ? [] : shot.PARTICLES.bands.filter((b) => b.before === name && b.count > 0).map(band);
  return (
    <div style={{ position: "absolute", left: vp.x * k, top: vp.y * k, width: vp.w * k, height: vp.h * k, overflow: "hidden", background: shot.BACKGROUND }}>
      {vp.layers.map((L) => {
        const name = stripTag(L.name);
        const { g, ox, oy } = xform(name);
        return (
          <React.Fragment key={L.file}>
            {bandsBefore(name)}
            <div style={{
              position: "absolute", left: -pad * k, top: -pad * k, width: L.w * k, height: L.h * k,
              transformOrigin: `${cx}px ${cy}px`,
              transform: `translate(${(ox * k).toFixed(3)}px, ${(oy * k).toFixed(3)}px) scale(${g.toFixed(6)})`,
            }}>
              <Lottie animationData={data[L.file]} loop={false} renderer="svg"
                style={{ width: L.w * k, height: L.h * k, lineHeight: 0, overflow: "hidden" }} />
            </div>
          </React.Fragment>
        );
      })}
      {bandsBefore(null)}
    </div>
  );
}

const Depth = ({ shot: id, manifest, k, flat = false }) => {
  const shot = SHOTS[id];
  if (!shot) throw new Error(`no depth shot '${id}' (have: ${Object.keys(SHOTS).join(", ")})`);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const files = useMemo(() => manifest.viewports.flatMap((v) => v.layers.map((l) => l.file)), [manifest]);
  const data = useLayerData(files);
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: shot.BACKGROUND }}>
      {data ? manifest.viewports.map((vp) => <Viewport key={vp.name} shot={shot} vp={vp} pad={manifest.pad} k={k} t={t} data={data} flat={flat} />) : null}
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
    defaultProps={{ shot: Object.keys(SHOTS)[0], manifest: null, k: 1, flat: false }}
    calculateMetadata={({ props }) => {
      const m = props.manifest;
      if (!m) return {};
      const even = (v) => Math.round(v / 2) * 2;
      return { width: even(m.frame.w * props.k), height: even(m.frame.h * props.k), fps: m.fps, durationInFrames: Math.round(m.duration * m.fps) };
    }}
  />
);

registerRoot(Root);
