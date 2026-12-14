---
id: 20261214T071120Z-B-s04-r6-mission-control-depth-v002-partic
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-14T07:11:20.863Z
---
# S04 R6 Mission Control depth v002: particles between the Figma layers, moving with the Figma zoom camera; V4 PASS

Second pass on Ian's notes (13 Dec): the particles must not read as an overlay (most should sit behind the Figma layers), and they must follow the Figma transitions (zoom in the same direction and speed, nearer particles faster than farther ones). Figma frame 305:43 still unchanged.

**Changes (commit d7788cf):**
- Particles are now in world space, in four depth bands drawn *between* the Figma layers. Each half has 480 particles behind the dot grid, 150 between the dot grid and the map (quieter, because they show through the 9 % map fill), 40 between the map and the type, and 18 in front of everything.
- Camera from Figma: `split.mjs` now records each layer's box and keyframes in the manifest. The depth renderer derives the camera from the map rig's own SCALE/TRANSLATION keys (`CAMERA_LAYER`, P = 1600, map distance P/S). A particle on the map plane moves exactly with the Figma map; deeper ones move slower, nearer ones faster. The nearest go soft (blur) and fly past the viewer.
  - Check: the model puts the Orlando marker at (576, 360) at S = 3.2 and S = 8, matching Figma's render.
  - With P = 1600, Figma's own dot-grid zoom (1 → 1.25 → 1.6) is what a plane 800 px behind the map does, so the camera and the design agree.
- The old constant "travel" of the particle field is gone.

**Render v002 (draft, not delivered):** `BFSNE27CYL_S04_MissionControl3D_v002_4606x1728_30p_P4444.mov` and the clean 1080p review copy. V4 PASS (prores 4444, 4606x1728, yuva444p12le, 30/1, 900 frames). The loop is seamless (frame 899 → 0 step 0.40 vs median 0.50) with no frame-step spikes. Also made `..._v002_SideBySide_Figma-vs-Depth.mp4` (left half of each screen, Figma on the left) for Ian.
