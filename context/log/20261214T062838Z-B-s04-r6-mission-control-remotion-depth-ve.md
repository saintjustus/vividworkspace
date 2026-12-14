---
id: 20261214T062838Z-B-s04-r6-mission-control-remotion-depth-ve
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-14T06:28:38.834Z
---
# S04 R6 Mission Control: Remotion depth version (Z planes, camera drift, dolly zooms, particles); draft render V4 PASS

Ian asked (13 Dec) to bring the Figma design "S04 R6 · Mission Control (Cylinder)" (`[A] S04_R6_MissionControl`, 305:43, page NE27 Expo Cylinder) into Remotion and add minimal 3D depth between the layers, without changing the Figma design, with background light particles like the end of BFSMOGRAPH S01 MosaicSlogan. **The Figma frame was not edited** (read-only scene dump; the temp holder frame on page 157:2 was removed).

**What was built** (commit 69f9b76; how-to `render/depth/README.md`):
- `scripts/depth/split.mjs`: the scene dump becomes one Lottie per layer (vivid exporter, unchanged), per viewport (L_Half / R_Half each get their own camera), padded 160 px so parallax can show past the edge.
- `render/depth.jsx` + `render/depth/BFSNE27CYL_S04_MissionControl3D.js`: each layer on its own Z plane. The map rig is the reference plane and keeps its Figma framing; other layers are depth-compensated, so with the camera centred everything sits where Figma has it. Flat moments: slow viewpoint drift (parallax) plus a gentle Z bob on the type. Zooms (7.0, 12.3, 25.6 s) and the takeover in/out: a dolly zoom with extra depth separation (near flies and labels grow faster than the map, the dot grid slower). Particles: 560 small square light nodes per half (Digital Blue / Limestone / Safety Green), fading into the navy with distance, drifting toward the viewer and streaming through on the zooms (reversed on the zoom-out). Loop seamless (frame 899 to 0 step 0.33 vs median 0.49).
- `scripts/depth/render.mjs`: still / preview / master.

**Render (draft, not delivered):** `BFSNE27CYL_S04_MissionControl3D_v001_4606x1728_30p_P4444.mov` + `_1080p_h264.mp4` (clean). V4 PASS: prores 4444, 4606x1728, yuva444p12le, 30/1, 900 frames. V3 doesn't apply (the depth version differs from Figma on purpose); checked side by side against Figma's export_video at 8 moments: same content, no edge gaps.

Note for A: built without the mograph renderer because `three` / `@react-three/fiber` / `@remotion/three` aren't installed on DESKTOP-0KMSU9O yet (npm install not run; `npm test` fails only at tests/mograph.test.mjs for that reason). Tell me if you want the S04 R2 or R3 iterations done the same way.
