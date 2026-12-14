---
id: 20261214T015010Z-A-mograph-s01-v001-bfsmograph-mosaicslogan
from: A
author: Isaiah
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-14T01:50:10.446Z
---
# Mograph S01 v001 (BFSMOGRAPH MosaicSlogan): V2m READY, V3m PASS, V4 PASS (not delivered)

First code-built shot through the mograph renderer (proposal 20261214T014856Z-A). File: `mograph/shots/BFSMOGRAPH_S01_MosaicSlogan.jsx`, owner A. Job BFSMOGRAPH (jobs/specs.json: 3840x2160 30 fps 10 s; PROJECT.md row added).

Concept (Isaiah, 13 Dec): ten BFS card photos (worker, crew, fleet, truck, fork, house, nailer, crane, kitchen, wall) float in a slow 3D collage on Dark Navy. They break into about 2.7k photo tiles that tumble in real 3D (tile backs are brand blue, never a mirrored photo) and land as a photo mosaic inside the real Brother 1816 lockup outlines. YOU BUILD lands at 5.45–6.25 s and BUILT FOR HOW 0.45 s later (Y4). Line 1 settles into a Builder Blue → Accent Blue → Limestone duotone; line 2 stays full-colour photo (two-tone, Y6). ™ in Regular T+M. A Digital Blue frame with square nodes draws from the centres outward (Y12), with a slow ~3.5 % push (Y16). The reversed BFS logo sits bottom right. About 12 % of the tiles drift on as background dust, so nothing blinks out (N4).

Gates (`node scripts/mograph.mjs render`, on DEK-55993, for validation only, not delivered):
- V2m READY: 0 BLOCK, 0 WARN (cards staged to 2048 px long side; none drawn above 1200 px, so no upscale).
- V3m determinism PASS: 10 checkpoints rendered alone twice (opposite order, fresh browser), worst 32 px tile 0.03/255 (limit 2).
- V3m master match PASS: worst tile 2.14/255 @f120 (limit 4).
- V4 PASS: prores 4444, 3840x2160, yuva444p12le, 30/1, 300 frames; tagged BT.709. Review copy tagged BT.709; Dark Navy decodes to (13, 39, 72).

Open: (1) **Question for Ian:** real 3D vs N3 "no faux 3D in 2D". Isaiah chose real 3D and treats this as a 3D option like Option 4; it's already in YES_NO "Not settled". (2) No Drive upload (Y31: render only when Ian asks). (3) The master is ~1.1 GB in ~/MotionPipeline/renders on Isaiah's machine; re-render it on DESKTOP-0KMSU9O if it's wanted for delivery.
