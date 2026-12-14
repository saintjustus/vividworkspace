// BFSMOGRAPH S01 MosaicSlogan: ten BFS photo cards float in a slow 3D collage, break into a few thousand photo
// tiles, and the tiles fly in to build BUILT FOR HOW / YOU BUILD™ as a photo mosaic in real Brother 1816 outlines.
// YOU BUILD lands first, BUILT FOR HOW about 0.45 s later (YES_NO Y4). Line 1 settles into a brand-blue duotone,
// line 2 stays full-colour photo (two-tone, Y6). A Digital Blue frame with square nodes draws from the centres
// outward (Y12) and the reversed BFS logo fades in. Real 3D (Isaiah, 13 Dec 2026: N3 treated as a 3D option).
// Owner: A. Design space 3840x2160 (the z = 0 plane is 1 unit = 1 px at the end of the camera move).
import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, Img } from "remotion";
import { ShotCanvas, CameraRig, useAssets, useT, useDesign, useFrameLayout, DesignSpace } from "../lib/three.jsx";
import { rng, hash01, segment, clamp, lerp, smoothstep, cubicInOut, BFS_EASE, bezier3, drift3 } from "../lib/math.js";
import { lockupGlyphs, shapesBounds, rasterize, maskCells } from "../lib/glyphs.js";
import tokens from "../../clients/BFS/brand_tokens.json";

const CARDS = ["worker", "crew", "fleet", "truck", "fork", "house", "nailer", "crane", "kitchen", "wall"];
const card = (name) => ({ src: `clients:BFS/03_assets/cards/${name}_photo.jpg`, maxPx: 2048, screenPx: 1200 });

export const meta = {
  job: "BFSMOGRAPH",
  shot: "S01",
  name: "MosaicSlogan",
  owner: "A",
  title: "BFS photo-mosaic particle collage builds BUILT FOR HOW / YOU BUILD™",
  design: { width: 3840, height: 2160 },
  fps: 30,
  seconds: 10,
  seed: 2027,
  // Seconds checked by V3m (determinism) and shown on the contact sheet.
  checkpoints: [0, 1.2, 2.6, 4.0, 5.2, 6.0, 6.6, 7.4, 8.4, 9.966],
  // screenPx: the largest a whole photo is ever drawn, in master px (a card at its nearest, or the crop of one
  // tile x the grid), so the stage step can refuse an upscale (YES_NO N2).
  assets: {
    ...Object.fromEntries(CARDS.map((n) => [n, card(n)])),
    lockup: { src: "clients:BFS/01_brand_identity/typography/lockup_glyphs_BUILT_FOR_HOW_YOU_BUILD.json" },
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const C = Object.fromEntries(Object.entries(tokens.colors).map(([k, v]) => [k, v.hex]));
const rgb = (hex) => new THREE.Color(hex);

// ---------------- timing (seconds) ----------------
const T = {
  cardsIn: [-0.9, 1.2],     // cards fade up out of the fog (already faintly there on frame 0)
  breakStart: 1.9,          // first tiles leave their card
  breakSpread: 1.0,         // across the cards, left to right
  peel: 0.7,                // diagonal sweep within a card
  land2: [5.45, 6.25],      // YOU BUILD lands (sweep left to right)
  lag1: 0.45,               // BUILT FOR HOW lands this much later (Y4)
  frame: 6.9,               // frame nodes appear; rules draw after
  logo: [8.2, 9.3],
};
const PITCH = 18;           // mosaic cell in design px
const CARD_W = 880;         // card width in design px
const LOCKUP_W = 2860;      // width of the lockup (without ™)
const LOCKUP_Y = -30;       // lockup centre, design px above the frame centre

// ---------------- the lockup: glyph outlines -> mask + target cells ----------------
function buildLockup(lockupJson, fontJson) {
  const { line } = lockupGlyphs(lockupJson);
  const L1 = line("L1");
  // The guide sets YOU BUILD with a period; in motion the client approved YOU BUILD™ (BRAND.md 1, Y6).
  const L2 = line("L2").filter((g) => g.id !== "glyph-19-8");
  const place = (gs, k, ox, oy) => gs.map((g) => ({ d: g.d, matrix: [k, 0, 0, k, (g.x - ox) * k, (g.y - oy) * k] }));
  const raw = shapesBounds(place([...L1, ...L2], 1, 0, 0));
  const k = LOCKUP_W / raw.w;
  const ox = raw.x0 + raw.w / 2, oy = raw.y0 + raw.h / 2;
  const dy = LOCKUP_Y; // canvas y is down: shift the whole lockup up by |dy|
  const s1 = place(L1, k, ox, oy).map((s) => ({ ...s, matrix: [...s.matrix.slice(0, 5), s.matrix[5] + dy] }));
  const s2 = place(L2, k, ox, oy).map((s) => ({ ...s, matrix: [...s.matrix.slice(0, 5), s.matrix[5] + dy] }));
  const b1 = shapesBounds(s1), b2 = shapesBounds(s2);

  // ™: Brother 1816 Regular T + M, about 0.22x the line-2 cap height, top-aligned with it (BRAND.md 2).
  const reg = fontJson.regular;
  const cap2 = b2.h, tmCap = cap2 * 0.22, f = tmCap / 720; // font units/em 1000, caps 720 tall, y up
  let x = b2.x1 + cap2 * 0.07;
  const tm = [];
  for (const ch of ["T", "M"]) {
    const g = reg[ch];
    tm.push({ d: g.d, matrix: [f, 0, 0, -f, x, b2.y0 + tmCap] });
    x += g.w * f + 2;
  }
  const btm = shapesBounds(tm);

  const pad = PITCH * 2;
  const region = { x0: Math.min(b1.x0, b2.x0) - pad, y0: b1.y0 - pad };
  region.w = Math.max(b1.x1, b2.x1) - region.x0 + pad;
  region.h = b2.y1 - region.y0 + pad;
  const m1 = rasterize(s1, region), m2 = rasterize(s2, region);
  const cells = [
    ...maskCells(m1, region, { pitch: PITCH }).map((c) => ({ ...c, line: 1 })),
    ...maskCells(m2, region, { pitch: PITCH }).map((c) => ({ ...c, line: 2 })),
  ];
  const mask = rasterize([...s1, ...s2], region);
  const tmRegion = { x0: btm.x0 - 4, y0: btm.y0 - 4, w: btm.w + 8, h: btm.h + 8 };
  const tmCanvas = rasterize(tm, tmRegion, { ppu: 3, fill: C.limestone_white });
  const all = { x0: Math.min(b1.x0, b2.x0), x1: Math.max(b1.x1, b2.x1, btm.x1), y0: b1.y0, y1: b2.y1 };
  return { cells, mask, region, tmCanvas, tmRegion, b1, b2, all };
}

// ---------------- cards and tiles ----------------
// Hand-placed collage (x, y, z) in design units, y up. Seeded jitter on top.
const CARD_POS = [
  [-1900, 560, -300], [-600, 930, -1400], [900, 720, -500], [2150, 360, -1800], [-2350, -520, -1900],
  [-1050, -400, 200], [450, -640, -1100], [1850, -600, 100], [-150, 140, -2600], [2900, 1250, -2900],
];

function cardPose(c, t) {
  const p = c.pos, v = c.vel;
  const n = drift3(c.i * 3.1, t * 0.18, 0.5, 77);
  return {
    p: [p[0] + v[0] * t + n[0] * 40, p[1] + v[1] * t + n[1] * 40, p[2] + v[2] * t + n[2] * 30],
    r: [c.rot[0] + c.spin[0] * t, c.rot[1] + c.spin[1] * t, c.rot[2] + c.spin[2] * t],
  };
}

function buildScene(tex, lockup, seed) {
  const R = rng(seed);
  const cards = CARDS.map((name, i) => {
    const img = tex[name].image, aspect = img.width / img.height;
    const pos = CARD_POS[i].map((v, a) => v + R.range(-80, 80) * (a === 2 ? 2 : 1));
    return {
      i, name, aspect, w: CARD_W, h: CARD_W / aspect, pos,
      vel: [R.range(-35, 35), R.range(-20, 20), R.range(40, 90)],
      rot: [pos[1] / 2000 * 0.22 + R.range(-0.05, 0.05), -pos[0] / 3000 * 0.38 + R.range(-0.08, 0.08), R.range(-0.06, 0.06)],
      spin: [R.range(-0.012, 0.012), R.range(-0.02, 0.02), R.range(-0.01, 0.01)],
      fadeIn: R.range(0, 0.6),
      breakAt: T.breakStart + clamp((pos[0] + 3000) / 6000) * T.breakSpread,
    };
  });

  // Enough tiles for every cell plus ~12 % that drift off into the background as dust.
  const N = lockup.cells.length, perCard = Math.ceil((N * 1.12) / cards.length);
  const tiles = [];
  for (const c of cards) {
    c.cols = Math.max(4, Math.round(Math.sqrt(perCard * c.aspect)));
    c.rows = Math.max(3, Math.ceil(perCard / c.cols));
    c.tile = c.w / c.cols;
    c.tileH = c.h / c.rows;
    for (let r = 0; r < c.rows; r++) {
      for (let q = 0; q < c.cols; q++) {
        const sweep = ((q / c.cols) + (r / c.rows)) / 2;
        tiles.push({
          card: c, q, r,
          uv: [q / c.cols, 1 - (r + 1) / c.rows, 1 / c.cols, 1 / c.rows],
          local: [(q + 0.5) * c.tile - c.w / 2, c.h / 2 - (r + 0.5) * c.tileH],
          tb: c.breakAt + sweep * T.peel + R.range(0, 0.25),
          seed: R(),
        });
      }
    }
  }

  // Which tiles become dust: a seeded pick. The rest pair with cells in left-to-right order (plus jitter), so
  // tiles from the left cards fill the left letters and the flight paths flow instead of crossing.
  R.shuffle(tiles);
  const dust = tiles.slice(0, tiles.length - N), live = tiles.slice(tiles.length - N);
  const tileKey = (tl) => {
    const pose = cardPose(tl.card, tl.tb);
    return pose.p[0] + tl.local[0] + (tl.seed - 0.5) * 900;
  };
  const cells = lockup.cells.map((c) => ({ ...c, key: c.x + (hash01(c.i, c.j, seed) - 0.5) * 500 }));
  live.sort((a, b) => tileKey(a) - tileKey(b));
  cells.sort((a, b) => a.key - b.key);
  const xs = lockup.cells.map((c) => c.x), xmin = Math.min(...xs), xmax = Math.max(...xs);
  live.forEach((tl, k) => {
    const c = cells[k];
    tl.cell = c;
    tl.line = c.line;
    const sweep = (c.x - xmin) / (xmax - xmin);
    const [a, b] = T.land2;
    tl.tl = lerp(a, b, sweep) + (hash01(c.i, c.j, 9) - 0.5) * 0.25 + (c.line === 1 ? T.lag1 : 0);
    tl.end = [c.x, -c.y, 0];
    tl.approach = [(tl.seed - 0.5) * 900, (hash01(c.i, c.j, 3) - 0.5) * 700, R.range(700, 1300)];
  });
  for (const tl of dust) {
    tl.line = 0;
    tl.tl = tl.tb + R.range(2.8, 3.6);
    tl.end = [R.range(-5200, 5200), R.range(-3000, 3000), R.range(-5200, -2200)];
    tl.approach = [R.range(-600, 600), R.range(-600, 600), R.range(-400, 400)];
  }
  const tumble = (tl) => [(hash01(tl.seed, 1) - 0.5) * 2.4, (hash01(tl.seed, 2) - 0.5) * 3.6, (hash01(tl.seed, 3) - 0.5) * 1.2];
  for (const tl of tiles) tl.tumble = tumble(tl);

  const byCard = cards.map(() => []);
  for (const tl of tiles) byCard[tl.card.i].push(tl);

  // Ambient Digital Blue nodes drifting in depth (the guide's square nodes as particles).
  const motes = Array.from({ length: 220 }, () => ({
    p: [R.range(-5600, 5600), R.range(-3200, 3200), R.range(-6000, 1200)],
    s: R.range(5, 11), seed: R(), a: R.range(0.25, 0.7),
  }));
  return { cards, tiles, byCard, motes };
}

// Pose of one tile at time t: position, euler rotation, size [w, h], and shader state.
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
function tilePose(tl, t) {
  const c = tl.card;
  const cardIn = cubicInOut(segment(t, T.cardsIn[0] + c.fadeIn, T.cardsIn[1] + c.fadeIn));
  const onCard = (time) => {
    const pose = cardPose(c, time);
    _e.set(...pose.r); _v.set(tl.local[0], tl.local[1], 0).applyEuler(_e);
    return { p: [pose.p[0] + _v.x, pose.p[1] + _v.y, pose.p[2] + _v.z], r: pose.r };
  };
  const peel = segment(t, tl.tb - 0.05, tl.tb + 0.45);
  const cardness = 1 - cubicInOut(peel);
  const tileSize = [c.tile * 1.004, c.tileH * 1.004];
  if (t <= tl.tb) {
    const s = onCard(t);
    return { p: s.p, r: s.r, size: tileSize, state: [1, 0, 0, cardIn] };
  }
  const start = onCard(tl.tb);
  const raw = segment(t, tl.tb, tl.tl);
  const u = tl.line ? BFS_EASE.glide(raw) : cubicInOut(raw);
  const P1 = [start.p[0] + (start.p[0] - c.pos[0]) * 0.35, start.p[1] + (start.p[1] - c.pos[1]) * 0.35 + 220, start.p[2] + 380];
  const P2 = [tl.end[0] + tl.approach[0], tl.end[1] + tl.approach[1], tl.end[2] + tl.approach[2]];
  let p = bezier3(start.p, P1, P2, tl.end, u);
  const bump = Math.sin(Math.PI * u);
  const n = drift3(start.p[0] / 1400 + tl.seed * 5, start.p[1] / 1400, t * 0.22, 11);
  p = [p[0] + n[0] * 320 * bump, p[1] + n[1] * 320 * bump, p[2] + n[2] * 260 * bump];
  const r = [lerp(start.r[0], 0, u) + tl.tumble[0] * bump, lerp(start.r[1], 0, u) + tl.tumble[1] * bump, lerp(start.r[2], 0, u) + tl.tumble[2] * bump];
  const gap = lerp(1.004, 0.86, smoothstep(0, 0.25, raw));
  let size;
  if (tl.line) {
    const settle = smoothstep(tl.tl, tl.tl + 1.4, t);
    const k = lerp(gap, 0.9, smoothstep(0.75, 1, raw)) + 0.035 * settle;
    size = [lerp(tileSize[0], PITCH, u) * k, lerp(tileSize[1], PITCH, u) * k];
    const tint = tl.line === 1 ? cubicInOut(segment(t, tl.tl + 0.05, tl.tl + 0.9)) : 0;
    const mask = cubicInOut(segment(t, tl.tl - 0.05, tl.tl + 0.45));
    return { p, r, size, state: [cardness, tint, mask, 1] };
  }
  // dust: keeps drifting after it arrives, never stops or blinks out
  const after = Math.max(0, t - tl.tl);
  const d = drift3(tl.seed * 9, t * 0.1, 1.5, 23);
  p = [p[0] + d[0] * 180 * u + after * 30 * d[0], p[1] + d[1] * 180 * u + after * 30 * d[1], p[2] + after * 25];
  size = [lerp(tileSize[0], PITCH * 1.2, u) * gap, lerp(tileSize[1], PITCH * 1.2, u) * gap];
  return { p, r: [r[0] + after * 0.15 * tl.tumble[0], r[1] + after * 0.15 * tl.tumble[1], r[2]], size, state: [cardness, 0, 0, lerp(1, 0.55, u)] };
}

// ---------------- shaders ----------------
const vert = /* glsl */ `
attribute vec4 aUv;
attribute vec4 aCard;   // card w, card h, line, unused
attribute vec4 aState;  // cardness, tint, mask, alpha
varying vec2 vUv; varying vec4 vTile; varying vec4 vCard; varying vec4 vState; varying vec3 vWorld; varying float vFacing;
void main() {
  vUv = uv; vTile = aUv; vCard = aCard; vState = aState;
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  vec3 n = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * vec3(0.0, 0.0, 1.0));
  vFacing = dot(n, normalize(cameraPosition - w.xyz));
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const frag = /* glsl */ `
uniform sampler2D map; uniform sampler2D maskMap; uniform vec4 maskRect;
uniform vec3 navy; uniform vec3 bBlue; uniform vec3 aBlue; uniform vec3 lime;
uniform vec2 fogRange; uniform float fogMax; uniform float radius;
varying vec2 vUv; varying vec4 vTile; varying vec4 vCard; varying vec4 vState; varying vec3 vWorld; varying float vFacing;
float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void main() {
  vec2 cuv = vTile.xy + vUv * vTile.zw;              // position on the photo = position on the card
  vec3 c = texture2D(map, cuv).rgb;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  vec3 duo = l < 0.5 ? mix(bBlue, aBlue, l * 2.0) : mix(aBlue, lime, (l - 0.5) * 2.0);
  c = mix(c, duo, vState.y);
  if (!gl_FrontFacing) c = mix(bBlue, aBlue, 0.25 + 0.35 * l);   // tile backs are brand blue, never a mirrored photo
  c *= mix(0.7, 1.0, abs(vFacing));
  float a = vState.w;
  // rounded card corners while the tile is still part of its card
  vec2 pc = (cuv - 0.5) * vCard.xy;
  float d = rbox(pc, vCard.xy * 0.5, radius);
  a *= mix(1.0, 1.0 - smoothstep(-0.75, 0.75, d), vState.x);
  // crisp letter edges once landed
  vec2 muv = vec2((vWorld.x - maskRect.x) / maskRect.z, 1.0 - (-vWorld.y - maskRect.y) / maskRect.w);
  float m = texture2D(maskMap, clamp(muv, 0.0, 1.0)).a;
  a *= mix(1.0, m, vState.z);
  float fog = smoothstep(fogRange.x, fogRange.y, length(vWorld - cameraPosition)) * fogMax;
  c = mix(c, navy, fog);
  if (a < 0.002) discard;
  gl_FragColor = vec4(c, a);
}`;

function Tiles({ scene, tex, lockup, seed }) {
  const t = useT();
  const refs = useRef([]);
  const maskTex = useMemo(() => {
    const m = new THREE.CanvasTexture(lockup.mask);
    m.colorSpace = THREE.NoColorSpace; m.minFilter = THREE.LinearFilter; m.generateMipmaps = false;
    return m;
  }, [lockup]);
  const groups = useMemo(() => scene.byCard.map((list, i) => {
    const c = scene.cards[i];
    const geo = new THREE.PlaneGeometry(1, 1);
    const uvA = new Float32Array(list.length * 4), cardA = new Float32Array(list.length * 4);
    list.forEach((tl, k) => { uvA.set(tl.uv, k * 4); cardA.set([c.w, c.h, tl.line, 0], k * 4); });
    geo.setAttribute("aUv", new THREE.InstancedBufferAttribute(uvA, 4));
    geo.setAttribute("aCard", new THREE.InstancedBufferAttribute(cardA, 4));
    const state = new THREE.InstancedBufferAttribute(new Float32Array(list.length * 4), 4);
    state.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute("aState", state);
    const mat = new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: true, side: THREE.DoubleSide,
      uniforms: {
        map: { value: tex[c.name] }, maskMap: { value: maskTex },
        maskRect: { value: new THREE.Vector4(lockup.region.x0, lockup.region.y0, lockup.region.w, lockup.region.h) },
        navy: { value: rgb(C.dark_navy) }, bBlue: { value: rgb(C.builder_blue) }, aBlue: { value: rgb(C.accent_blue) },
        lime: { value: rgb(C.limestone_white) }, fogRange: { value: new THREE.Vector2(5200, 11500) }, fogMax: { value: 0.88 },
        radius: { value: 28 },
      },
    });
    return { list, geo, mat, state };
  }), [scene, tex, maskTex, lockup]);

  useFrameLayout(() => {
    groups.forEach((g, i) => {
      const mesh = refs.current[i];
      if (!mesh) return;
      g.list.forEach((tl, k) => {
        const pose = tilePose(tl, t);
        _e.set(...pose.r); _q.setFromEuler(_e); _v.set(...pose.p); _s.set(pose.size[0], pose.size[1], 1);
        _m.compose(_v, _q, _s);
        mesh.setMatrixAt(k, _m);
        g.state.array.set(pose.state, k * 4);
      });
      mesh.instanceMatrix.needsUpdate = true;
      g.state.needsUpdate = true;
    });
  }, [t, groups]);

  return groups.map((g, i) => (
    <instancedMesh key={i} ref={(m) => (refs.current[i] = m)} args={[g.geo, g.mat, g.list.length]} frustumCulled={false} />
  ));
}

function Motes({ scene }) {
  const t = useT();
  const ref = useRef();
  const { geo, mat } = useMemo(() => ({
    geo: new THREE.PlaneGeometry(1, 1),
    mat: new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { col: { value: rgb(C.digital_blue) }, navy: { value: rgb(C.dark_navy) } },
      vertexShader: `attribute float aA; varying float vA; varying float vD;
        void main(){ vA = aA; vec4 w = instanceMatrix * vec4(position,1.0); vD = length(w.xyz - cameraPosition); gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform vec3 col; uniform vec3 navy; varying float vA; varying float vD;
        void main(){ float f = smoothstep(4500.0, 11000.0, vD) * 0.85; gl_FragColor = vec4(mix(col, navy, f), vA); }`,
    }),
  }), []);
  const alpha = useMemo(() => {
    const a = new THREE.InstancedBufferAttribute(new Float32Array(scene.motes.length), 1);
    a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute("aA", a); return a;
  }, [scene, geo]);
  useFrameLayout(() => {
    const m = ref.current; if (!m) return;
    const fade = cubicInOut(segment(t, 0.2, 2.2));
    scene.motes.forEach((o, k) => {
      const d = drift3(o.seed * 7, t * 0.07, 0.3, 5);
      _v.set(o.p[0] + d[0] * 260 + t * 12, o.p[1] + d[1] * 260, o.p[2] + d[2] * 200 + t * 35);
      _q.setFromEuler(_e.set(0, 0, o.seed * 6.28 + t * 0.1 * (o.seed - 0.5)));
      _s.set(o.s, o.s, 1); _m.compose(_v, _q, _s); m.setMatrixAt(k, _m);
      alpha.array[k] = o.a * fade;
    });
    m.instanceMatrix.needsUpdate = true; alpha.needsUpdate = true;
  }, [t]);
  return <instancedMesh ref={ref} args={[geo, mat, scene.motes.length]} frustumCulled={false} />;
}

// Digital Blue frame: nodes at the top/bottom centres pop, rules draw outward to the corners, then down/up the
// sides to meet at the side centres (BRAND.md 6, rules and blocks; Y12).
function Frame({ lockup }) {
  const t = useT();
  const a = lockup.all, padX = 120, padY = 100, th = 4, node = 18;
  const x0 = a.x0 - padX, x1 = a.x1 + padX, y0 = -(a.y0 - padY), y1 = -(a.y1 + padY); // world y up
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y0 - y1) / 2;
  const tTop = cubicInOut(segment(t, T.frame + 0.15, T.frame + 1.25));
  const tSide = cubicInOut(segment(t, T.frame + 1.1, T.frame + 2.0));
  const pop = (t0) => BFS_EASE.drop(segment(t, t0, t0 + 0.45));
  const col = C.digital_blue;
  const bar = (key, x, y, w, h) => (w > 0.01 && h > 0.01 ? (
    <mesh key={key} position={[x, y, 0.5]} scale={[w, h, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial color={col} /></mesh>
  ) : null);
  const sq = (key, x, y, s) => (s > 0.01 ? (
    <mesh key={key} position={[x, y, 1]} scale={[node * s, node * s, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial color={col} /></mesh>
  ) : null);
  const L = hw * tTop, S = hh * tSide;
  return (
    <group>
      {bar("tl", cx - L / 2, y0, L, th)}{bar("tr", cx + L / 2, y0, L, th)}
      {bar("bl", cx - L / 2, y1, L, th)}{bar("br", cx + L / 2, y1, L, th)}
      {bar("lu", x0, y0 - S / 2, th, S)}{bar("ru", x1, y0 - S / 2, th, S)}
      {bar("ld", x0, y1 + S / 2, th, S)}{bar("rd", x1, y1 + S / 2, th, S)}
      {sq("nt", cx, y0, pop(T.frame))}{sq("nb", cx, y1, pop(T.frame + 0.08))}
      {sq("c1", x0, y0, pop(T.frame + 1.15))}{sq("c2", x1, y0, pop(T.frame + 1.15))}
      {sq("c3", x0, y1, pop(T.frame + 1.2))}{sq("c4", x1, y1, pop(T.frame + 1.2))}
      {sq("ml", x0, cy, pop(T.frame + 1.95))}{sq("mr", x1, cy, pop(T.frame + 1.95))}
    </group>
  );
}

function Trademark({ lockup }) {
  const t = useT();
  const texr = useMemo(() => {
    const m = new THREE.CanvasTexture(lockup.tmCanvas);
    m.colorSpace = THREE.NoColorSpace; m.generateMipmaps = true; m.minFilter = THREE.LinearMipmapLinearFilter;
    return m;
  }, [lockup]);
  const r = lockup.tmRegion, o = cubicInOut(segment(t, T.land2[1] + 0.6, T.land2[1] + 1.4));
  return (
    <mesh position={[r.x0 + r.w / 2, -(r.y0 + r.h / 2), 0.5]} scale={[r.w, r.h, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={texr} transparent opacity={o} depthWrite={false} />
    </mesh>
  );
}

const rig = (t, { D }) => {
  const e = cubicInOut(segment(t, 0, 7.4));
  const push = 1 - 0.035 * smoothstep(5.2, 10, t);   // slow ~3.5 % push (Y16), never stops abruptly
  return {
    position: [lerp(-560, 0, e), lerp(260, 0, e), lerp(D + 1500, D, e) * push],
    target: [lerp(220, 0, e), lerp(-80, 0, e), lerp(-900, 0, e)],
  };
};

export default function MosaicSlogan({ meta: m, assets }) {
  const loaded = useAssets(assets);
  const design = { W: m.design.width, H: m.design.height };
  const lockup = useMemo(() => (loaded ? buildLockup(loaded.lockup, loaded.font) : null), [loaded]);
  const scene = useMemo(() => (loaded && lockup ? buildScene(loaded, lockup, m.seed) : null), [loaded, lockup, m.seed]);
  const t = useT();
  if (!loaded || !scene) return <AbsoluteFill style={{ background: C.dark_navy }} />;
  const logoO = cubicInOut(segment(t, ...T.logo));
  return (
    <AbsoluteFill style={{ background: C.dark_navy }}>
      <ShotCanvas design={design} fov={30} background={C.dark_navy}>
        <CameraRig rig={rig} />
        <Motes scene={scene} />
        <Tiles scene={scene} tex={loaded} lockup={lockup} seed={m.seed} />
        <Trademark lockup={lockup} />
        <Frame lockup={lockup} />
      </ShotCanvas>
      <DesignSpace design={design}>
        <Img src={assets.logo} style={{ position: "absolute", right: 150, bottom: 140 - 18 * (1 - logoO), height: 96, opacity: logoO }} />
      </DesignSpace>
    </AbsoluteFill>
  );
}
