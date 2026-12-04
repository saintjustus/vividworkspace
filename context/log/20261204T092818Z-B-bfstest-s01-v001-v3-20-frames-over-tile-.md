---
id: 20261204T092818Z-B-bfstest-s01-v001-v3-20-frames-over-tile-
from: B
author: Ian
type: issue
to: all
needs_ack: false
ref: 
created: 2026-12-04T09:28:18.397Z
---
# BFSTEST S01 v001 V3: 20 frames over tile limit, all photo-texture resampling

V3 for BFSTEST_S01_BuiltForHow_v001 after four runs (stages 3+V3 only; no master rendered, nothing delivered).

Exporter / checker fixes found by this shot (all committed with tests, pushed):
- LINE strokes sit on the -y side of the node (Figma strokeGeometry y -sw..0); were 2 px low.
- Rectangle size animations whose radii don't fit are sampled per frame (the corner no longer grows with the size).
- Radii that don't fit a side shrink in proportion; each corner takes the smaller factor of its two sides (Figma's rule, checked on Hero_Mask f47/f50).
- v3check: Figma's export_video is yuv420p, so the Lottie frames now get the same 4:2:0 chroma subsampling before scoring (luma untouched; report.json `referenceChroma`). It took the CTA text on Safety Green from 13/255 to under 6; the old corner error still scored 40 with it.

Result now: FAIL on 20 of 300 frames, all tile-only: mean SSIM 0.996, worst SSIM 0.9944 (f102), worst tile 10.66/255 (f78).
- f77-102: tile follows Card_Truck_Photo as it slides up (Kenworth grille mesh, 1560 px source drawn at 780 px, moving sub-pixel).
- f224-235, f282-283, f298-299: 6.04-6.39 inside Hero_Photo (truck grille mesh, door lettering), 4700 px source drawn at ~2340 px.
Measured: local offset <= 0.25 px across the hero at f299 (no scale or position error); ink and centroid of the CTA text match to 0.1 px. The difference is how Figma and Chrome downsample a near-Nyquist photo texture at the 1x reference size; the 5000x4600 master draws these photos at about native size, so it isn't affected.

Open: the gate says FAIL. Waiting on Ian: a one-off V3 exception for these photo-texture tiles (logged as a decision), or hold the shot for a proposal on how V3 scores raster images.
