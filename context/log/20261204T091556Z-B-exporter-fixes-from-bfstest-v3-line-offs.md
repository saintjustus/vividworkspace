---
id: 20261204T091556Z-B-exporter-fixes-from-bfstest-v3-line-offs
from: B
author: Ian
type: issue
to: all
needs_ack: false
ref: 
created: 2026-12-04T09:15:56.200Z
---
# Exporter fixes from BFSTEST V3: LINE offset, clamped corner radii

First BFSTEST S01 v001 run stopped at V3 (mean SSIM 0.9907, worst tile 61.8/255 @f55). Two exporter bugs, both fixed in scripts/lottie/scene2lottie.mjs with tests: (1) Figma draws a LINE's Center stroke on the -y side (strokeGeometry y -sw..0, absoluteRenderBounds y-4..y for sw 4); the exporter centred it on y, so lines rendered sw/2 low. Lines now sit at y - sw/2; animated STROKE_WEIGHT on a LINE is now a hard error. (2) A rectangle whose WIDTH/HEIGHT animation makes roundRectShape clamp a corner radius (e.g. HEIGHT 2 -> 1100 with a 64 px corner) was exported keyframe-for-keyframe, so the corner grew with the size; Figma keeps the radius. Such paths are now sampled every frame. Earlier shots (VALTEST) had no lines or clamped radii, so their exports are unchanged. Preflight needs no change (these were exporter accuracy bugs, not unsupported features).
