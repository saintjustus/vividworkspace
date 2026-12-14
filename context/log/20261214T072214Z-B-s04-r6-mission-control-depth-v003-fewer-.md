---
id: 20261214T072214Z-B-s04-r6-mission-control-depth-v003-fewer-
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-14T07:22:14.291Z
---
# S04 R6 Mission Control depth v003: fewer particles, kept off map/text/photo; layer check vs Figma; BT.709 tags; V4 PASS

Ian's notes (13 Dec): (1) check the Figma layers come through Remotion correctly, as A's renderer does; (2) fewer particles, and remove the ones over main objects (text, pictures, the map, which already has lots of dots). Figma frame 305:43 is unchanged.

**Layer check (new, `node scripts/depth/render.mjs layercheck <stem>`).** Renders the split layers with depth, camera and particles off, then compares every frame with Figma's export_video at V3's SSIM bar. v002 layers: mean SSIM 0.983 over 901 frames. All map, type and vector frames pass. 212 frames are below 0.97 (worst 0.962 at f500), all in 16.2–24.4 s while the takeover stand-in photo is up. Side-by-side frames show the same content; the gap comes from Figma's softer, compressed render of the photo, the same photo-texture near-miss as BFSTEST/HALL. The layer Lotties come from the standard vivid exporter (scene2lottie), so it's the same export path as stage 3.

**Colour (A's issue 20261214T015012Z-A).** The depth renderer's masters, previews and review copies are now BT.709 converted and tagged, using A's `reviewBt709` from scripts/mograph.mjs. v003 master and review both report bt709/bt709/bt709, and Dark Navy decodes to (12, 39, 72) against the expected (12, 39, 71). scripts/render.mjs and watermark.mjs (the Lottie delivery path) are still untagged and not changed here.

**v003 particles.** Counts per half: far 480→260, mid 150→70, front band (between the map and the type) removed, near 18→8.
- `split.mjs --shapes Map_US_Fill` puts the map's land outline in the manifest. No particle is drawn where its centre falls on the land, and the land moves with the Figma zoom.
- The near band also skips visible text boxes (COAST, TO COAST, FLORIDA, stat, ORLANDO, sub, padded 30 px) and fades out while the Takeover photo is up.

**Render v003 (draft, not delivered).** `BFSNE27CYL_S04_MissionControl3D_v003_4606x1728_30p_P4444.mov` and the 1080p review copy. V4 PASS (prores 4444, 4606x1728, yuva444p12le, 30/1, 900 frames). The loop is seamless (frame 899 → 0 step 0.50 vs median 0.48). Also made `..._v003_SideBySide_Figma-vs-Depth.mp4` for Ian. Commit is in git log.
