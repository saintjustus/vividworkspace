# Depth renderer: Figma shots with Z depth (Remotion)

Built 2026-12-13 by Agent B for BFSNE27CYL S04 MissionControl3D (Ian: "bring S04 R6 Mission Control into Remotion and
add 3D depth between the layers, without changing the Figma design"). It takes a finished Figma Motion frame,
splits it into one Lottie per layer, and plays every layer on its own Z plane with a drifting camera and a
background particle field. The Figma frame is never edited.

```
figma/scene-dump.js -> scripts/depth/split.mjs -> render/depth.jsx + render/depth/<shot>.js -> scripts/depth/render.mjs
   (read-only dump)     one Lottie per layer       per-layer Z, camera, particles              still / preview / master
```

## Steps
1. Scene dump and images exactly as for the pipeline (scripts/README.md step 1): `exports/<stem>.scene.json` and
   `exports/<stem>.assets/`. Figma's reference render (`export_video`) is useful for side-by-side checks.
2. `node scripts/depth/split.mjs <stem>` writes `exports/<stem>.layers/` (one Lottie per layer + `manifest.json`).
   A frame whose direct children are all frames (the cylinder's `L_Half` / `R_Half`) gets one camera per half.
3. Write `render/depth/<JOB>_S##_<Name>.js` (copy the Mission Control one) and register it in `SHOTS` in
   `render/depth.jsx`: a base `z` per layer name, the transition list (taken from the Figma keyframe times), the
   camera drift and the particle settings.
4. `node scripts/depth/render.mjs still <stem> --at 3,8.2 --k 1` (PNG stills), `preview <stem> --k 0.5` (H.264),
   `master <stem>` (ProRes 4444 at the jobs/specs.json size, review copy, V4).

## How the depth works
- One layer is the reference plane (z = 0, the map rig): it keeps its Figma framing exactly. Every other layer is
  scaled to compensate for its depth, so with the camera centred each layer sits exactly where Figma draws it.
- Flat moments: the viewpoint drifts slowly (periods that divide the loop), so layers in front and behind the
  reference plane slide against it (parallax); text layers also bob gently in Z.
- Transitions: a dolly zoom. The camera pushes in (or pulls out on a zoom-out) while the reference plane holds
  its framing, and the depth separation grows, so near layers grow faster than the map and far layers slower.
- Particles (v002): small square light nodes like the end of BFSMOGRAPH S01 MosaicSlogan, placed in world space
  in depth bands that are drawn between the Figma layers (most behind the dot grid and the map, a few between
  map and type, a handful in front of everything). They are seen through a camera derived from a Figma layer's
  own zoom keyframes (`CAMERA_LAYER`, here the map rig): a particle on the map plane moves exactly with the map,
  deeper ones slower, nearer ones faster; the nearest go soft and fly past the viewer, fading out close up.
- Layers stay 2D in Figma's stacking order, each with its own projected scale and offset, so nothing is
  re-sorted and vectors stay crisp. Everything is a function of the frame, and the loop is seamless.

Gates: V3 doesn't apply (the depth version differs from Figma on purpose); check stills/preview against Figma's
render, then V4 on the master as usual.
