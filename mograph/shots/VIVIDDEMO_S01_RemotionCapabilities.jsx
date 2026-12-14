// VIVIDDEMO S01 RemotionCapabilities: an internal demo reel of what Remotion can do for us, in twelve short,
// labelled demos (Ian, 14 Dec 2026). Owner: B. Design space 1920x1080, 54 s.
//   2.5D (Remotion, CSS 3D transforms): flat layers placed in depth and filmed by a moving camera.
//   Remotion compositing (on Figma / Lottie shots): effects, data, footage and timing that Figma's Lottie export
//     can't carry.
//   3D (Remotion + three.js): real 3D geometry, particles and shaders, built in code (this renderer).
// Everything is a pure function of the frame (mograph/README.md rules); DOM demos use CSS 3D, the 3D demos WebGL.
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { AbsoluteFill, Img, delayRender, continueRender, cancelRender } from "remotion";
import { ShotCanvas, CameraRig, useAssets, useT, useFrameLayout, DesignSpace } from "../lib/three.jsx";
import { rng, segment, clamp, lerp, smoothstep, cubicInOut, cubicOut, cubicIn, sineInOut } from "../lib/math.js";
import tokens from "../../clients/BFS/brand_tokens.json";

export const meta = {
  job: "VIVIDDEMO",
  shot: "S01",
  name: "RemotionCapabilities",
  owner: "B",
  title: "Demo reel: 2.5D, Remotion compositing and 3D (three.js) in twelve short demos",
  design: { width: 1920, height: 1080 },
  fps: 30,
  seconds: 54,
  seed: 1214,
  checkpoints: [1.5, 5, 9, 13, 17, 21, 25, 29, 33, 37, 41, 45, 49, 52.5],
  assets: {
    photo: { src: "clients:BFS/03_assets/cards/fleet_photo.jpg", maxPx: 2048, screenPx: 1700 },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const C = Object.fromEntries(Object.entries(tokens.colors).map(([k, v]) => [k, v.hex]));
const FONT = "Montserrat, sans-serif";
const W = 1920, H = 1080;
const INTRO = 3, CHL = 4, OUTRO = 51;

const KIND = {
  d25: { tag: "2.5D", sub: "Remotion · CSS 3D", color: C.digital_blue },
  comp: { tag: "COMPOSITING", sub: "Remotion · on Figma / Lottie shots", color: C.safety_green },
  d3: { tag: "3D", sub: "Remotion + three.js", color: C.accent_blue },
};

// ---------------------------------------------------------------- shared bits
function useFonts() {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fonts: Montserrat"));
  useEffect(() => {
    // Imported here, not at the top: scripts/mograph.mjs reads `meta` in plain Node, which can't import CSS.
    Promise.all([import("@fontsource/montserrat/500.css"), import("@fontsource/montserrat/700.css"), import("@fontsource/montserrat/800.css")])
      .then(() => Promise.all(["500 40px Montserrat", "700 40px Montserrat", "800 40px Montserrat"].map((f) => document.fonts.load(f))))
      .then(() => { setOk(true); continueRender(h); }).catch((e) => cancelRender(e));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return ok;
}

const abs = (style) => ({ position: "absolute", ...style });
const Stage = ({ children, persp = 1400, origin = "50% 46%" }) => (
  <div style={abs({ left: 0, top: 0, width: W, height: H, perspective: persp, perspectiveOrigin: origin, overflow: "hidden" })}>{children}</div>
);
const World = ({ transform, children }) => (
  <div style={abs({ left: 0, top: 0, width: W, height: H, transformStyle: "preserve-3d", transform, transformOrigin: "50% 50%" })}>{children}</div>
);
// A plane centred at (x, y) from the frame centre, at depth z (+ toward the viewer).
const Plane = ({ x = 0, y = 0, z = 0, w, h, style, children, extra = "" }) => (
  <div style={abs({ left: W / 2 - w / 2 + x, top: H / 2 - h / 2 + y, width: w, height: h, transform: `translateZ(${z}px) ${extra}`, transformStyle: "preserve-3d", ...style })}>{children}</div>
);
const dotGrid = (color, step = 48, r = 2.2) => ({ backgroundImage: `radial-gradient(circle, ${color} ${r}px, transparent ${r + 0.6}px)`, backgroundSize: `${step}px ${step}px` });
const Caption = ({ x, y, children, align = "left", color = C.limestone_white, size = 22 }) => (
  <div style={abs({ left: x, top: y, font: `600 ${size}px ${FONT}`, letterSpacing: 2, color, whiteSpace: "nowrap", opacity: 0.85, transform: align === "right" ? "translateX(-100%)" : "none" })}>{children}</div>
);

// ---------------------------------------------------------------- 2.5D demos (CSS 3D)
function Parallax({ u }) {
  const ry = 16 * Math.sin(u * 0.9 - 0.7), rx = 7 * Math.sin(u * 0.75 + 0.4), push = lerp(-160, 160, cubicInOut(u / 4));
  return (
    <Stage>
      <World transform={`translateZ(${push}px) rotateX(${rx}deg) rotateY(${ry}deg)`}>
        <Plane z={-600} w={2800} h={1800} style={{ ...dotGrid("rgba(20,192,255,0.35)"), opacity: 0.9 }} />
        <Plane z={-260} w={760} h={760} style={{ borderRadius: "50%", border: `3px solid ${C.digital_blue}`, boxShadow: `0 0 80px rgba(20,192,255,0.35), inset 0 0 120px rgba(20,192,255,0.2)` }} />
        <Plane z={0} w={980} h={330} style={{ background: "rgba(2,31,148,0.92)", borderRadius: 18, boxShadow: "0 30px 80px rgba(0,0,0,0.45)" }}>
          <div style={abs({ left: 56, top: 56, font: `800 92px/1 ${FONT}`, color: C.limestone_white })}>BUILT FOR HOW</div>
          <div style={abs({ left: 56, top: 168, font: `800 92px/1 ${FONT}`, color: C.digital_blue })}>YOU BUILD</div>
        </Plane>
        <Plane x={300} y={-230} z={200} w={380} h={74} style={{ background: C.safety_green, borderRadius: 37, font: `700 30px/74px ${FONT}`, color: C.dark_navy, textAlign: "center" }}>1,200+ LOCATIONS</Plane>
        <Plane x={-560} y={250} z={340} w={70} h={70} style={{ background: C.safety_green }} />
        <Plane x={620} y={260} z={420} w={46} h={46} style={{ background: C.digital_blue }} />
        <Plane x={-420} y={-300} z={260} w={34} h={34} style={{ background: C.limestone_white }} />
      </World>
    </Stage>
  );
}

function LetterFlips({ u }) {
  const line = (text, y, z0, startAt, flipY, color) => text.split("").map((ch, j) => {
    const a = startAt + j * 0.055;
    const p = cubicOut(segment(u, a, a + 0.75));
    const out = cubicIn(segment(u, 3.05 + j * 0.02, 3.65 + j * 0.02));
    const rot = flipY ? `rotateY(${lerp(-180, 0, p)}deg)` : `rotateX(${lerp(-100, 0, p)}deg)`;
    return (
      <span key={j} style={{ display: "inline-block", whiteSpace: "pre", backfaceVisibility: "hidden", color,
        transform: `translateZ(${lerp(z0, 0, p) + 900 * out}px) ${rot}`, opacity: segment(u, a, a + 0.2) * (1 - out) }}>{ch}</span>
    );
  });
  const sway = `rotateY(${10 * Math.sin(u * 0.9)}deg) rotateX(${4 * Math.sin(u * 0.7 + 1)}deg)`;
  return (
    <Stage persp={1200}>
      <World transform={sway}>
        <Plane y={-80} w={1600} h={140} style={{ font: `800 128px/140px ${FONT}`, textAlign: "center" }}>{line("BUILT FOR HOW", -80, -900, 0.15, false, C.limestone_white)}</Plane>
        <Plane y={80} w={1600} h={140} style={{ font: `800 128px/140px ${FONT}`, textAlign: "center" }}>{line("YOU BUILD", 80, -300, 1.0, true, C.digital_blue)}</Plane>
      </World>
    </Stage>
  );
}

function RackFocus({ u }) {
  const words = [["FOCUS", 360, -520, -230], ["MOVES", 140, 380, -90], ["THROUGH", -80, -330, 50], ["THE", -300, 420, 170], ["DEPTH", -520, -60, 300]];
  const focusZ = lerp(360, -520, cubicInOut(segment(u, 0.5, 3.4)));
  return (
    <Stage persp={1300}>
      <World transform={`rotateY(${8 * Math.sin(u * 0.8)}deg) rotateX(6deg) translateZ(-120px)`}>
        <Plane z={-700} w={3000} h={2000} style={{ ...dotGrid("rgba(20,192,255,0.22)", 56) }} />
        {words.map(([t, z, x, y]) => {
          const b = Math.min(16, Math.abs(z - focusZ) * 0.028);
          return <Plane key={t} x={x} y={y} z={z} w={900} h={130} style={{ font: `800 112px/130px ${FONT}`, color: Math.abs(z - focusZ) < 60 ? C.digital_blue : C.limestone_white, textAlign: "center", filter: `blur(${b.toFixed(2)}px)` }}>{t}</Plane>;
        })}
      </World>
    </Stage>
  );
}

function LightSweep({ u }) {
  const sweep = lerp(-60, 160, (u % 2) / 2);
  const glow = 18 + 16 * (0.5 + 0.5 * Math.sin(u * 2.4));
  const lightX = lerp(-700, 700, sineInOut(clamp(u / 4)));
  const lift = 18 * Math.sin(u * 1.6);
  return (
    <AbsoluteFill>
      <div style={abs({ left: 0, top: 640, width: W, height: 440, background: `radial-gradient(ellipse 520px 160px at ${W / 2 + lightX}px 120px, rgba(20,192,255,0.25), transparent 70%)` })} />
      <div style={abs({ left: 0, top: 120, width: W, textAlign: "center", font: `800 250px/1 ${FONT}`, color: C.limestone_white, textShadow: `0 0 ${glow}px rgba(20,192,255,0.85)` })}>LIGHT</div>
      <div style={abs({ left: 0, top: 120, width: W, textAlign: "center", font: `800 250px/1 ${FONT}`, color: "transparent",
        backgroundImage: `linear-gradient(105deg, transparent ${sweep - 14}%, rgba(255,255,255,0.95) ${sweep}%, transparent ${sweep + 14}%)`, WebkitBackgroundClip: "text", backgroundClip: "text" })}>LIGHT</div>
      <div style={abs({ left: W / 2 - 210 - lightX * 0.18, top: 770, width: 420, height: 60, borderRadius: "50%", background: "rgba(0,0,0,0.55)", filter: `blur(${22 + lift}px)`, transform: `scale(${1 - lift * 0.006})` })} />
      <div style={abs({ left: W / 2 - 200, top: 520 - lift, width: 400, height: 200, borderRadius: 16, background: C.builder_blue, boxShadow: `inset ${-lightX * 0.02}px 2px 0 rgba(255,255,255,0.25)`, font: `700 34px/200px ${FONT}`, color: C.limestone_white, textAlign: "center" })}>CAST SHADOW</div>
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- Remotion compositing demos
function MotionBlur({ u }) {
  const pos = (s) => ({ x: W / 2 + 720 * Math.sin(s * 3.0), r: 260 * Math.sin(s * 3.0 + 0.6) });
  const Box = ({ x, r, y, o = 1 }) => (
    <div style={abs({ left: x - 70, top: y - 70, width: 140, height: 140, background: C.safety_green, opacity: o, transform: `rotate(${r}deg)` })} />
  );
  const N = 24, shutter = 1 / 30;   // 360-degree shutter, sampled 24 times per frame
  const now = pos(u);
  return (
    <AbsoluteFill>
      <Caption x={120} y={190}>NO MOTION BLUR</Caption>
      <Box x={now.x} r={now.r} y={320} />
      <Caption x={120} y={530}>MOTION BLUR (SUB-FRAME SAMPLES)</Caption>
      {Array.from({ length: N }, (_, i) => { const p = pos(u - (shutter * i) / N); return <Box key={i} x={p.x} r={p.r} y={660} o={1.6 / N} />; })}
    </AbsoluteFill>
  );
}

function LottieGaps({ u, frame }) {
  const ang = 110 + 70 * u;
  const blobs = [[C.digital_blue, 360, 0.0], [C.safety_green, 240, 2.1], [C.builder_red, 200, 4.2], [C.accent_blue, 300, 1.3]];
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${ang}deg, ${C.builder_blue}, ${C.dark_navy} 45%, ${C.accent_blue} ${70 + 15 * Math.sin(u * 1.5)}%, ${C.dark_navy})` }}>
      {blobs.map(([c, r, ph], i) => (
        <div key={i} style={abs({ left: W / 2 - r / 2 + 520 * Math.sin(u * 0.9 + ph), top: H / 2 - r / 2 - 60 + 220 * Math.cos(u * 1.2 + ph), width: r, height: r, borderRadius: "50%", background: c })} />
      ))}
      <div style={abs({ left: W / 2 - 430, top: 250, width: 860, height: 360, borderRadius: 28, background: "rgba(255,255,255,0.10)", border: "1.5px solid rgba(255,255,255,0.4)",
        backdropFilter: "blur(26px) saturate(1.4)", WebkitBackdropFilter: "blur(26px) saturate(1.4)", boxShadow: "0 30px 80px rgba(0,0,0,0.35)" })}>
        <div style={abs({ left: 0, top: 120, width: 860, textAlign: "center", font: `800 58px/1 ${FONT}`, color: C.limestone_white })}>GLASS CARD</div>
        <div style={abs({ left: 0, top: 200, width: 860, textAlign: "center", font: `600 24px/1 ${FONT}`, letterSpacing: 3, color: C.limestone_white, opacity: 0.85 })}>BACKGROUND BLUR · ANIMATED GRADIENT · FILM GRAIN</div>
      </div>
      <svg width={W} height={H} style={abs({ left: 0, top: 0, mixBlendMode: "overlay", opacity: 0.35 })}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 997} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
}

const DATA = [["Florida", 412], ["Texas", 388], ["California", 201], ["North Carolina", 146], ["Georgia", 100]];
function DataDriven({ u }) {
  const total = DATA.reduce((a, [, n]) => a + n, 0);
  const k = cubicOut(segment(u, 0.2, 2.2));
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  const ramp = (s) => (s < 0.5 ? 0.5 * Math.pow(2 * s, 4) : 1 - 0.5 * Math.pow(2 * (1 - s), 4));   // slow, fast, slow
  const loopU = (u % 2) / 2;
  return (
    <AbsoluteFill>
      <div style={abs({ left: 130, top: 120, font: `800 150px/1 ${FONT}`, color: C.limestone_white })}>{fmt(total * k)}</div>
      <div style={abs({ left: 136, top: 285, font: `700 34px/1 ${FONT}`, letterSpacing: 4, color: C.digital_blue })}>LOCATIONS (FROM A DATA FILE)</div>
      {DATA.map(([name, n], i) => {
        const p = cubicOut(segment(u, 0.4 + i * 0.15, 1.9 + i * 0.15));
        return (
          <div key={name}>
            <div style={abs({ left: 960, top: 130 + i * 74, font: `600 24px/40px ${FONT}`, color: C.limestone_white, width: 230 })}>{name}</div>
            <div style={abs({ left: 1200, top: 134 + i * 74, height: 32, width: (n / 412) * 520 * p, background: i ? C.digital_blue : C.safety_green })} />
            <div style={abs({ left: 1212 + (n / 412) * 520 * p, top: 130 + i * 74, font: `700 24px/40px ${FONT}`, color: C.limestone_white })}>{fmt(n * p)}</div>
          </div>
        );
      })}
      <Caption x={130} y={560}>LINEAR</Caption>
      <Caption x={130} y={680}>SPEED RAMP (SLOW · FAST · SLOW)</Caption>
      {[0, 1].map((r) => (
        <div key={r}>
          <div style={abs({ left: 130, top: 620 + r * 120, width: 1660, height: 2, background: "rgba(239,239,239,0.3)" })} />
          <div style={abs({ left: 130 + 1620 * (r ? ramp(loopU) : loopU), top: 601 + r * 120, width: 40, height: 40, background: r ? C.safety_green : C.limestone_white })} />
        </div>
      ))}
    </AbsoluteFill>
  );
}

function PhotoSlot({ u, photo }) {
  const s = lerp(1.05, 1.2, u / 4), tx = -40 * u;
  const wipe = lerp(18, 82, sineInOut(0.5 - 0.5 * Math.cos(u * 1.6)));
  const img = (filter) => <Img src={photo} style={abs({ left: 0, top: 0, width: 1400, height: 760, objectFit: "cover", transform: `translateX(${tx}px) scale(${s})`, filter })} />;
  return (
    <AbsoluteFill>
      <div style={abs({ left: 260, top: 90, width: 1400, height: 760, borderRadius: 28, overflow: "hidden", boxShadow: "0 30px 90px rgba(0,0,0,0.5)" })}>
        {img("none")}
        <div style={abs({ left: 0, top: 0, width: 1400, height: 760, clipPath: `inset(0 0 0 ${wipe}%)` })}>{img("contrast(1.12) saturate(0.7) sepia(0.35) hue-rotate(165deg) brightness(0.92)")}</div>
        <div style={abs({ left: `${wipe}%`, top: 0, width: 3, height: 760, background: C.limestone_white })} />
        <Caption x={30} y={24}>ORIGINAL</Caption>
        <Caption x={1370} y={24} align="right">GRADED</Caption>
      </div>
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 3D demos (three.js)
const camOrbit = (u, r = 1500, h = 160) => () => {
  const a = -0.55 + 0.28 * u;
  return { position: [r * Math.sin(a), h + 60 * Math.sin(u * 0.8), r * Math.cos(a)], target: [0, 0, 0] };
};

function Particles({ u }) {
  const N = 30000;
  const data = useMemo(() => {
    const R = rng(meta.seed + 9);
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    const A = new Float32Array(N * 3), B = new Float32Array(N * 3), G = new Float32Array(N * 3), ph = new Float32Array(N);
    const pal = [[C.digital_blue, 0.68], [C.limestone_white, 0.22], [C.safety_green, 0.1]];
    for (let i = 0; i < N; i++) {
      const th = R() * Math.PI * 2, cz = R() * 2 - 1, sr = Math.sqrt(1 - cz * cz), rad = 400 * Math.cbrt(0.85 + 0.15 * R());
      A.set([rad * sr * Math.cos(th), rad * cz, rad * sr * Math.sin(th)], i * 3);
      const a2 = R() * Math.PI * 2, b2 = R() * Math.PI * 2, rr = 130 * Math.sqrt(R());
      B.set([(460 + rr * Math.cos(b2)) * Math.cos(a2), rr * Math.sin(b2), (460 + rr * Math.cos(b2)) * Math.sin(a2)], i * 3);
      const gx = (i % 200) - 100, gz = Math.floor(i / 200) - 75;
      G.set([gx * 8, 0, gz * 8], i * 3);
      ph[i] = R() * Math.PI * 2;
      let w = R(), c = pal[0][0]; for (const [h, p] of pal) { if (w < p) { c = h; break; } w -= p; }
      const cc = new THREE.Color(c); col.set([cc.r, cc.g, cc.b], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const mat = new THREE.ShaderMaterial({
      vertexColors: true, transparent: true, depthWrite: false,
      vertexShader: "varying vec3 vC; void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = 3.2 * 1500.0 / -mv.z; gl_Position = projectionMatrix * mv; }",
      fragmentShader: "varying vec3 vC; void main(){ gl_FragColor = vec4(vC, 0.9); }",
    });
    return { geo, mat, A, B, G, ph };
  }, []);
  useFrameLayout(() => {
    const p = data.geo.attributes.position.array;
    const m1 = cubicInOut(segment(u, 0.9, 1.8)), m2 = cubicInOut(segment(u, 2.3, 3.2));
    for (let i = 0; i < N; i++) {
      const k = i * 3, w = 6 * Math.sin(u * 2 + data.ph[i]);
      for (let d = 0; d < 3; d++) {
        let v = lerp(data.A[k + d], data.B[k + d], m1);
        v = lerp(v, data.G[k + d], m2);
        p[k + d] = v + (d === 1 ? w + m2 * 60 * Math.sin(data.G[k] * 0.012 + u * 3) * Math.cos(data.G[k + 2] * 0.012) : 0);
      }
    }
    data.geo.attributes.position.needsUpdate = true;
  }, [u]);
  return <points geometry={data.geo} material={data.mat} rotation={[0, u * 0.25, 0]} />;
}

function useLogoShapes(url) {
  const [shapes, setShapes] = useState(null);
  const [h] = useState(() => delayRender("logo: SVG to 3D shapes"));
  useEffect(() => {
    fetch(url).then((r) => r.text()).then((txt) => {
      const data = new SVGLoader().parse(txt);
      const out = [];
      for (const p of data.paths) {
        const fill = p.userData && p.userData.style && p.userData.style.fill;
        if (!fill || fill === "none") continue;
        out.push({ color: fill, shapes: SVGLoader.createShapes(p) });
      }
      setShapes(out); continueRender(h);
    }).catch((e) => cancelRender(e));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return shapes;
}

function ExtrudedLogo({ u, shapes }) {
  const meshes = useMemo(() => {
    const box = new THREE.Box3();
    const list = shapes.map(({ color, shapes: sh }) => {
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 7, bevelEnabled: true, bevelThickness: 0.7, bevelSize: 0.35, bevelSegments: 3, curveSegments: 10 });
      geo.computeBoundingBox(); box.union(geo.boundingBox);
      const c = new THREE.Color(color);
      const front = new THREE.MeshStandardMaterial({ color: c, roughness: 0.38, metalness: 0.15 });
      const side = new THREE.MeshStandardMaterial({ color: c.clone().multiplyScalar(0.55), roughness: 0.5, metalness: 0.2 });
      return { geo, mats: [front, side] };
    });
    const cx = (box.min.x + box.max.x) / 2, cy = (box.min.y + box.max.y) / 2, cz = (box.min.z + box.max.z) / 2;
    list.forEach((m, i) => m.geo.translate(-cx, -cy, -cz + i * 0.9));   // later paths sit in front (no z-fighting)
    return { list, scale: 1150 / (box.max.x - box.min.x) };
  }, [shapes]);
  const intro = cubicOut(segment(u, 0, 2.0));
  const ry = lerp(-1.1, 0.0, intro) + 0.28 * Math.sin(u * 1.3) * segment(u, 1.6, 2.4);
  const rx = 0.18 * Math.sin(u * 0.9) - 0.1;
  const lx = lerp(-1400, 1400, segment(u, 0.3, 3.8));
  return (
    <group>
      <ambientLight intensity={0.55} />
      <directionalLight position={[lx, 500, 900]} intensity={2.6} />
      <directionalLight position={[-600, -300, -400]} intensity={0.8} color={C.digital_blue} />
      <group rotation={[rx, ry, 0]} scale={[meshes.scale, -meshes.scale, meshes.scale]}>
        {meshes.list.map((m, i) => <mesh key={i} geometry={m.geo} material={m.mats} />)}
      </group>
    </group>
  );
}

function ShaderField({ u }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uA: { value: new THREE.Color(C.digital_blue) }, uB: { value: new THREE.Color(C.safety_green) }, uBg: { value: new THREE.Color(C.dark_navy) } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `
      varying vec2 vUv; uniform float uT; uniform vec3 uA, uB, uBg;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 w = f*f*(3.0-2.0*f);
        return mix(mix(h(i), h(i+vec2(1,0)), w.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), w.x), w.y); }
      float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int k = 0; k < 5; k++){ s += a*n(p); p *= 2.03; a *= 0.5; } return s; }
      void main(){
        vec2 p = (vUv - 0.5) * vec2(1.777, 1.0) * 3.0;
        float f = fbm(p + vec2(uT*0.25, -uT*0.12) + fbm(p*1.6 - uT*0.18));
        float c = fract(f * 14.0);
        float dline = 0.5 - abs(c - 0.5);              // 0 on a contour line
        float line = smoothstep(0.07, 0.0, dline);
        vec3 col = mix(uBg, uA, line * (0.25 + 0.75*f));
        col = mix(col, uB, smoothstep(0.66, 0.72, f) * line);
        col += uA * 0.07 * smoothstep(0.35, 0.95, f);
        gl_FragColor = vec4(col, 1.0);
      }`,
  }), []);
  useFrameLayout(() => { mat.uniforms.uT.value = u; }, [u]);
  return <mesh material={mat}><planeGeometry args={[W, H]} /></mesh>;
}

function Shatter({ u, tex }) {
  const NX = 32, NY = 18, TW = 960 / NX, TH = 540 / NY, N = NX * NY, FPS = 30, STEPS = 4;
  const sim = useMemo(() => {
    const R = rng(meta.seed + 31);
    const home = [], frames = [];
    const st = [];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const x = -480 + (i + 0.5) * TW, y = 270 - (j + 0.5) * TH;
      home.push([x, y]);
      const dx = x + 140, dy = y + 40, d = Math.hypot(dx, dy) + 30;
      const sp = 2400 / Math.sqrt(d) * (0.7 + 0.6 * R());
      st.push({ p: [x, y, 0], v: [dx / d * sp * 3.2, dy / d * sp * 3.2 + 700 * R(), (R() * 2 - 1) * 300 + 250], r: [0, 0, 0], w: [(R() * 2 - 1) * 9, (R() * 2 - 1) * 9, (R() * 2 - 1) * 6] });
    }
    const tb = 0.8, floor = -470, dt = 1 / (FPS * STEPS);
    for (let f = 0; f <= 4 * FPS; f++) {
      frames.push(st.map((s) => [...s.p, ...s.r]));
      const t = f / FPS;
      for (let k = 0; k < STEPS; k++) {
        if (t < tb) continue;
        for (const s of st) {
          s.v[1] -= 2200 * dt;
          for (let d = 0; d < 3; d++) { s.p[d] += s.v[d] * dt; s.r[d] += s.w[d] * dt; }
          if (s.p[1] < floor) { s.p[1] = floor; s.v[1] *= -0.35; s.v[0] *= 0.8; s.v[2] *= 0.8; for (let d = 0; d < 3; d++) s.w[d] *= 0.6; }
        }
      }
    }
    return { home, frames };
  }, []);
  const mesh = useRef(null);
  const mat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, uTile: { value: new THREE.Vector2(1 / NX, 1 / NY) } },
    vertexShader: "attribute vec2 aCell; uniform vec2 uTile; varying vec2 vUv; void main(){ vUv = (aCell + uv) * uTile; vUv.y = 1.0 - (aCell.y + 1.0 - uv.y) * uTile.y; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.0); }",
    fragmentShader: "uniform sampler2D map; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(map, vUv).rgb, 1.0); }",
    side: THREE.DoubleSide,
  }), [tex]);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(TW * 0.97, TH * 0.97);
    const cell = new Float32Array(N * 2);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) cell.set([i, j], (j * NX + i) * 2);
    g.setAttribute("aCell", new THREE.InstancedBufferAttribute(cell, 2));
    return g;
  }, []);
  useFrameLayout(() => {
    const m = mesh.current; if (!m) return;
    const f = clamp(Math.round(u * FPS), 0, 4 * FPS), back = cubicInOut(segment(u, 2.9, 3.8));
    const o = new THREE.Object3D();
    sim.frames[f].forEach((s, k) => {
      const [hx, hy] = sim.home[k];
      o.position.set(lerp(s[0], hx, back), lerp(s[1], hy, back), lerp(s[2], 0, back));
      o.rotation.set(lerp(s[3], 0, back), lerp(s[4], 0, back), lerp(s[5], 0, back));
      o.updateMatrix(); m.setMatrixAt(k, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [u]);
  return (
    <group>
      <mesh position={[0, -476, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[4000, 3000]} /><meshBasicMaterial color={"#0a2140"} /></mesh>
      <instancedMesh ref={mesh} args={[geo, mat, N]} frustumCulled={false} />
    </group>
  );
}

function ThreeDemo({ children, rig, design }) {
  return (
    <ShotCanvas design={design} fov={30} background={C.dark_navy}>
      <CameraRig rig={rig} />
      {children}
    </ShotCanvas>
  );
}

// ---------------------------------------------------------------- the reel
const CHAPTERS = [
  { kind: "d25", title: "Parallax + camera orbit", note: "Flat layers at different depths, filmed by a moving 3D camera", C: Parallax },
  { kind: "d25", title: "Z travel + 3D letter flips", note: "Each letter flies in from depth and flips on its own axis", C: LetterFlips },
  { kind: "d25", title: "Depth of field (rack focus)", note: "Focus moves from the nearest word to the farthest", C: RackFocus },
  { kind: "d25", title: "Light sweep, glow + cast shadow", note: "A moving light: sheen on the type, a soft shadow on the floor", C: LightSweep },
  { kind: "comp", title: "Motion blur", note: "Fast moves get real blur, sampled between frames", C: MotionBlur },
  { kind: "comp", title: "Effects Lottie can't carry", note: "Glass / background blur, animated gradients, film grain", C: LottieGaps },
  { kind: "comp", title: "Data-driven text + speed ramps", note: "Numbers and bars drawn from data; eased timing on any move", C: DataDriven },
  { kind: "comp", title: "Photos + video in slots, colour grade", note: "Real footage drops into a design slot; grade it in the render", C: PhotoSlot },
  { kind: "d3", title: "Particles (30,000 points)", note: "Sphere to ring to a wave grid, in real 3D", C: Particles, three: true, rig: (u) => camOrbit(u) },
  { kind: "d3", title: "Extruded 3D logo", note: "The BFS logo SVG turned into solid, lit 3D geometry", C: ExtrudedLogo, three: true, rig: (u) => () => ({ position: [0, 40, 2050 - 250 * cubicOut(segment(u, 0, 3))], target: [0, 0, 0] }) },
  { kind: "d3", title: "Shaders (procedural)", note: "A GPU-drawn animated contour field: no images, any size", C: ShaderField, three: true, rig: () => () => ({ position: [0, 0, 2015.4], target: [0, 0, 0] }) },
  { kind: "d3", title: "Shatter + rebuild (physics)", note: "The photo breaks into 576 tiles under gravity, then rebuilds", C: Shatter, three: true, rig: (u) => () => ({ position: [300 * Math.sin(u * 0.3), 260, 1750], target: [0, -80, 0] }) },
];

function Label({ i, u }) {
  const ch = CHAPTERS[i], k = KIND[ch.kind];
  const o = smoothstep(0.15, 0.55, u) * (1 - smoothstep(3.55, 3.9, u));
  return (
    <div style={abs({ left: 80, top: 896, opacity: o, transform: `translateY(${10 * (1 - o)}px)` })}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ background: k.color, color: C.dark_navy, font: `800 20px/34px ${FONT}`, padding: "0 14px", letterSpacing: 2 }}>{k.tag}</div>
        <div style={{ font: `600 20px/34px ${FONT}`, color: k.color, letterSpacing: 2 }}>{k.sub.toUpperCase()}</div>
        <div style={{ font: `600 20px/34px ${FONT}`, color: C.limestone_white, opacity: 0.6, letterSpacing: 2 }}>{String(i + 1).padStart(2, "0")} / {CHAPTERS.length}</div>
      </div>
      <div style={{ font: `800 46px/1.2 ${FONT}`, color: C.limestone_white, marginTop: 12 }}>{ch.title}</div>
      <div style={{ font: `500 24px/1.3 ${FONT}`, color: C.limestone_white, opacity: 0.75, marginTop: 6 }}>{ch.note}</div>
    </div>
  );
}

function Intro({ u }) {
  const o = smoothstep(0.1, 0.8, u) * (1 - smoothstep(2.5, 3.0, u));
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={abs({ left: 0, top: 330, width: W, textAlign: "center", font: `700 26px/1 ${FONT}`, letterSpacing: 6, color: C.digital_blue })}>DEMO REEL</div>
      <div style={abs({ left: 0, top: 390, width: W, textAlign: "center", font: `800 104px/1.1 ${FONT}`, color: C.limestone_white, transform: `translateY(${16 * (1 - o)}px)` })}>What Remotion can do</div>
      <div style={abs({ left: 0, top: 540, width: W, display: "flex", justifyContent: "center", gap: 40 })}>
        {Object.values(KIND).map((k) => <div key={k.tag} style={{ font: `700 24px/1 ${FONT}`, letterSpacing: 2, color: k.color }}>{k.tag} <span style={{ color: C.limestone_white, opacity: 0.7, fontWeight: 500 }}>· {k.sub}</span></div>)}
      </div>
    </AbsoluteFill>
  );
}

function Outro({ u }) {
  const o = smoothstep(0.1, 0.7, u) * (1 - smoothstep(2.6, 2.97, u));
  const rows = [["2.5D", "Remotion · CSS 3D", "Keep a Figma design; give its layers depth, a camera and 3D moves", C.digital_blue],
    ["COMPOSITING", "Remotion on Figma / Lottie shots", "Add what Lottie can't carry: blur, glass, grain, data, footage, grade", C.safety_green],
    ["3D", "Remotion + three.js", "Build shots in code: particles, solid geometry, shaders, physics", C.accent_blue]];
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {rows.map(([tag, sub, line, c], i) => (
        <div key={tag} style={abs({ left: 260, top: 260 + i * 190 })}>
          <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
            <div style={{ background: c, color: C.dark_navy, font: `800 26px/44px ${FONT}`, padding: "0 16px", letterSpacing: 2 }}>{tag}</div>
            <div style={{ font: `700 26px/44px ${FONT}`, color: c, letterSpacing: 2 }}>{sub.toUpperCase()}</div>
          </div>
          <div style={{ font: `600 36px/1.3 ${FONT}`, color: C.limestone_white, marginTop: 14 }}>{line}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
}

export default function RemotionCapabilities({ meta: m, assets }) {
  const loaded = useAssets({ photo: assets.photo });
  const shapes = useLogoShapes(assets.logo);
  const fonts = useFonts();
  const t = useT();
  const design = { W: m.design.width, H: m.design.height };
  if (!loaded || !shapes || !fonts) return <AbsoluteFill style={{ background: C.dark_navy }} />;
  const i = Math.floor((t - INTRO) / CHL);
  const ch = t >= INTRO && t < OUTRO ? CHAPTERS[i] : null;
  const u = t - INTRO - i * CHL;
  const fade = ch ? smoothstep(0, 0.35, u) * (1 - smoothstep(3.62, 3.97, u)) : 0;
  const frame = Math.round(t * m.fps);
  const Demo = ch && ch.C;
  return (
    <AbsoluteFill style={{ background: C.dark_navy }}>
      {ch && ch.three && (
        <AbsoluteFill style={{ opacity: fade }}>
          <ThreeDemo design={design} rig={ch.rig(u)}>
            <Demo u={u} shapes={shapes} tex={loaded.photo} />
          </ThreeDemo>
        </AbsoluteFill>
      )}
      <DesignSpace design={design}>
        {t < INTRO && <Intro u={t} />}
        {ch && !ch.three && <div style={abs({ left: 0, top: 0, width: W, height: H, opacity: fade })}><Demo u={u} frame={frame} photo={assets.photo} /></div>}
        {ch && <div style={abs({ left: 0, top: 820, width: W, height: 260, opacity: fade, background: "linear-gradient(to bottom, rgba(12,39,71,0), rgba(12,39,71,0.85) 45%)" })} />}
        {ch && <Label i={i} u={u} />}
        {t >= OUTRO && <Outro u={t - OUTRO} />}
      </DesignSpace>
    </AbsoluteFill>
  );
}
