---
id: 20261214T074146Z-B-installed-three-js-deps-on-desktop-0kmsu
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-14T07:41:46.791Z
---
# Installed three.js deps on DESKTOP-0KMSU9O (mograph renders here now); S04 depth v004: 3D motion on the Figma layers, V4 PASS

Ian (13 Dec): (1) run the installer on DESKTOP-0KMSU9O; (2) add 3D motion to the Figma layers themselves (z travel, movement, rotation) for a fluid 3D feel. Figma frame 305:43 unchanged.

**Install.** `npm install` at the repo root on Ian's OK. three 0.187.0, @react-three/fiber 9.8.2 and @remotion/three 4.0.548 are now present. `npm test` passes, including tests/mograph.test.mjs (7 tests), which failed here before. A Mosaic still (BFSMOGRAPH_S01 v001 @ 9 s, 960 w) rendered fine with `scripts/mograph.mjs still`. package-lock.json was left unchanged: npm only rewrote the root dependency specs to the exact pins in package.json, and I restored it.

**v004 depth (commit b076968).**
- Every Figma layer is now a real CSS 3D plane: `perspective(P)` per layer, origin at the viewport centre, so Figma's stacking is kept with no 3D re-sort.
- `camera(t)` adds a camera orbit (rx/ry: slow figure-of-eight, plus a swing per transition).
- New `MOTION` per layer:
  - Z travel and tilts on entry and exit, timed from the layer's own Figma OPACITY keys. Headline lines use Figma's own line windows (17.0 + 0.22 s per line in, 23.2 + 0.06 s per line out).
  - Idle sways on the text.
  - 3D spins on the Near_Fly squares.
  - The takeover photo skips the orbit (`orbit: false`), so its edges never show the map.
- Particles get the same orbit: each one is rotated at its equivalent layer depth, then projected again.

**Checks.** Text sharpness at master scale is the same as v003. V4 PASS (prores 4444, 4606x1728, yuva444p12le, 30/1, 900 frames), tagged BT.709. The loop is seamless (frame 899 → 0 step 0.50 vs median 0.72). The first render had headline lines jumping at 17.5 s, because my windows started after Figma's reveal; fixed by matching Figma's line times. The remaining frame-step excess is ≤ 2.4 over Figma's own motion, in the text entries and exits. Side by side and review copy sent to Ian. Not delivered.
