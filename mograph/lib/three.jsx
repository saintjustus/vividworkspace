// Remotion + three.js helpers for code-built shots (mograph). See mograph/README.md.
//
// Rules that make a shot render the same in any frame order, on any worker (checked by V3m):
//  - Everything on screen is a pure function of the frame number (useT / useCurrentFrame). No R3F useFrame,
//    no clocks, no Math.random: use mograph/lib/math.js (rng, hash01, noise3).
//  - Per-frame updates to buffers, matrices and the camera happen in useLayoutEffect (useFrameLayout below).
//    <ThreeCanvas> draws in a useEffect, which runs after every layout effect.
//  - Load every asset before the canvas mounts (useAssets), so the first drawn frame already has its textures.
import React, { createContext, useContext, useEffect, useLayoutEffect, useState } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { continueRender, delayRender, cancelRender, useCurrentFrame, useVideoConfig, AbsoluteFill } from "remotion";
import { useThree } from "@react-three/fiber";

// Colours pass through untouched: a hex in the shot is the hex in the master (BT.709 tagging happens at encode).
// R3F turns colour management back on when a canvas is created unless it gets `legacy` (set in ShotCanvas).
THREE.ColorManagement.enabled = false;

const DesignCtx = createContext(null);
/** The shot's design space: { W, H } in design units (the meta.design size), D = camera distance at which
 *  the z = 0 plane maps 1 design unit to 1 design pixel, fov in degrees, scale = output px per design px. */
export const useDesign = () => useContext(DesignCtx);

/** Seconds since the start of the shot. */
export function useT() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
}

/** useLayoutEffect keyed on the frame: the place for per-frame buffer and camera writes. */
export function useFrameLayout(fn, deps = []) {
  const frame = useCurrentFrame();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(fn, [frame, ...deps]);
}

/** A full-frame WebGL canvas whose camera frames the design space exactly (z = 0 plane = design pixels). */
export function ShotCanvas({ design, fov = 30, near = 10, far = 40000, background = null, children }) {
  const { width, height } = useVideoConfig();
  const D = design.H / 2 / Math.tan((fov * Math.PI) / 360);
  const ctx = { W: design.W, H: design.H, D, fov, scale: height / design.H };
  return (
    <DesignCtx.Provider value={ctx}>
      <ThreeCanvas
        width={width}
        height={height}
        linear
        flat
        legacy
        dpr={1}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: true, powerPreference: "high-performance" }}
        camera={{ fov, near, far, position: [0, 0, D] }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.LinearSRGBColorSpace;
          gl.toneMapping = THREE.NoToneMapping;
          if (background) gl.setClearColor(new THREE.Color(background), 1); else gl.setClearColor(0x000000, 0);
        }}
      >
        <DesignCtx.Provider value={ctx}>{children}</DesignCtx.Provider>
      </ThreeCanvas>
    </DesignCtx.Provider>
  );
}

/** Drives the camera from a pure function of time: rig(t, design) -> { position, target, up?, fov? }. */
export function CameraRig({ rig }) {
  const { camera } = useThree();
  const design = useDesign();
  const t = useT();
  useFrameLayout(() => {
    const r = rig(t, design);
    camera.position.set(...r.position);
    camera.up.set(...(r.up || [0, 1, 0]));
    camera.lookAt(...(r.target || [0, 0, 0]));
    if (r.fov && r.fov !== camera.fov) camera.fov = r.fov;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
  }, [t]);
  return null;
}

const IMAGE = /\.(png|jpe?g|webp|gif)$/i;
/**
 * Loads the shot's staged assets before anything is drawn. `assets` is the prop the renderer passes the shot
 * ({ name: url }, from meta.assets). Images become THREE.Texture (sRGB values untouched, mipmapped),
 * .json is parsed, .svg and everything else stays a URL. Returns null until everything has loaded.
 */
export function useAssets(assets, { anisotropy = 8 } = {}) {
  const [loaded, setLoaded] = useState(null);
  const [handle] = useState(() => delayRender("mograph: loading assets", { timeoutInMilliseconds: 180000 }));
  useEffect(() => {
    let live = true;
    const loader = new THREE.TextureLoader();
    Promise.all(Object.entries(assets || {}).map(async ([name, url]) => {
      if (IMAGE.test(url)) {
        const tex = await loader.loadAsync(url);
        tex.colorSpace = THREE.NoColorSpace;
        tex.generateMipmaps = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.anisotropy = anisotropy;
        tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
        return [name, tex];
      }
      if (/\.json$/i.test(url)) return [name, await (await fetch(url)).json()];
      return [name, url];
    }))
      .then((pairs) => { if (live) { setLoaded(Object.fromEntries(pairs)); continueRender(handle); } })
      .catch((e) => cancelRender(e));
    return () => { live = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return loaded;
}

/** A DOM layer laid out in design pixels and scaled to the output size (for crisp 2D overlays: logos, type). */
export function DesignSpace({ design, children, style }) {
  const { width } = useVideoConfig();
  const s = width / design.W;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: design.W, height: design.H, transform: `scale(${s})`, transformOrigin: "0 0", ...style }}>
        {children}
      </div>
    </AbsoluteFill>
  );
}
