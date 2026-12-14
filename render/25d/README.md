# 2.5D renderer: Figma shots as 3D layers with a camera (Remotion)

Industry terms: **2.5D** (parallax: flat layers at different depths filmed by a moving 3D camera, like After Effects 3D
layers + a camera) and the **dolly zoom** in the transitions. Called "depth pass" until 14 Dec 2026 and renamed on
Ian's go: in VFX a depth pass is a Z-depth render pass, not this.

Built 2026-12-13 by Agent B for BFSNE27CYL S04 MissionControl3D (Ian: "bring S04 R6 Mission Control into Remotion and
add 3D depth between the layers, without changing the Figma design"). It takes a finished Figma Motion frame,
splits it into one Lottie per layer, and plays every layer on its own Z plane with a drifting camera and a
background particle field. The Figma frame is never edited.

```
figma/scene-dump.js -> scripts/25d/split.mjs -> render/25d.jsx + render/25d/<shot>.js -> scripts/25d/render.mjs
   (read-only dump)     one Lottie per layer       per-layer Z, camera, particles              still / preview / master
```

## Steps
1. Scene dump and images exactly as for the pipeline (scripts/README.md step 1): `exports/<stem>.scene.json` and
   `exports/<stem>.assets/`. Figma's reference render (`export_video`) is useful for side-by-side checks.
2. `node scripts/25d/split.mjs <stem> [--shapes Map_US_Fill]` writes `exports/<stem>.layers/` (one Lottie per
   layer + `manifest.json`). A frame whose direct children are all frames (the cylinder's `L_Half` / `R_Half`) gets
   one camera per half. `--shapes` copies those vector outlines into the manifest so particles can keep off them.
   The layer Lotties come from the standard vivid exporter (`scene2lottie.mjs`), the same one stage 3 uses.
3. Write `render/25d/<JOB>_S##_<Name>.js` (copy the Mission Control one) and register it in `SHOTS` in
   `render/25d.jsx`: a base `z` per layer name, the transition list (taken from the Figma keyframe times), the
   camera drift and the particle settings.
4. `node scripts/25d/render.mjs layercheck <stem>` renders the split layers with depth, camera and particles OFF
   and compares every frame with Figma's `export_video` (`v3/<stem>.figma.mp4` or `--ref`) at V3's SSIM bar (0.97).
   This proves the Figma layers came through the split and the exporter intact before any depth is added.
5. `node scripts/25d/render.mjs still <stem> --at 3,8.2 --k 1` (PNG stills), `preview <stem> --k 0.5` (H.264),
   `master <stem>` (ProRes 4444 at the jobs/specs.json size, review copy, V4). Masters, previews and review copies
   are BT.709 converted and tagged like the mograph renderer's (BFS YES_NO N15/Y23); `master` prints the tags and the
   decoded Dark Navy.

## How the 2.5D works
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
  `PARTICLES.keepOff` keeps them off the main objects (v003): no particle is drawn on a `--shapes` outline (the
  map's land, which moves with the Figma zoom), and the overlay band also skips visible text boxes and fades out
  while a named layer (the takeover photo) is up.
- 3D motion (v004): every layer is a real CSS 3D plane (`perspective(P)` per layer, origin at the viewport centre).
  The camera orbits the scene (`camera(t).rx/ry`, a slow figure-of-eight plus a swing per transition), and
  `MOTION` gives each layer its own moves about its centre: Z travel and tilts as it enters and leaves (timed from
  its own Figma OPACITY keys, or explicit `windows`), idle sways, and 3D spins (`spin`). Particles use the same
  orbit (each one is rotated at its equivalent layer depth and projected again), so they move as one scene.
  A layer with `orbit: false` (the full-screen takeover photo) skips the orbit so its edges never show the map.
- Layers keep Figma's stacking order (each is flattened with its own perspective, so nothing is re-sorted in 3D)
  and vectors stay crisp (checked at master scale). Everything is a function of the frame, and the loop is seamless.

Gates: V3 doesn't apply (the 2.5D version differs from Figma on purpose); check stills/preview against Figma's
render, then V4 on the master as usual.

## Beacons (v006)
`BEACONS` in a shot module lifts a small Figma marker off its layer into the 3D space. The named Figma layers
(`hide`, tag stripped) are removed from that layer's Lottie at load time; the Figma file is untouched. The renderer
then draws, at the marker's position (`at`, viewport coords at rest, moving with the camera layer's Figma zoom):
- the marker as a pin hovering `hover` x zoom design px above the map plane (capped at `maxHover`, with a gentle bob);
- a soft shadow on the map, offset away from the light, so the pin reads as floating;
- rings on the map that close in on the pin, with brighter rings during `focus` windows.

Flat mode (`layercheck`) keeps the Figma marker, so the layer check still compares like with like.
