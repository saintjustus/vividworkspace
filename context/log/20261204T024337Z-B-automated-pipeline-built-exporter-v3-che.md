---
id: 20261204T024337Z-B-automated-pipeline-built-exporter-v3-che
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-04T02:43:37.164Z
---
# Automated pipeline built: exporter, V3 checker, renderer, V4/V5 scripts; S01+S02 pass V3 auto + V4

Ian asked for the Lottie export, the V3 check and the render side to be automated instead of a manual LottieFiles export. Built and pushed in 3fc05df. How-to: scripts/README.md.

## What's in the repo
- `figma/scene-dump.js`: read-only `use_figma` dump of a shot frame (nodes, paints, text, keyframes, easing).
- `scripts/lottie/scene2lottie.mjs`: scene -> Lottie 5.7. Text becomes vector outlines, so no fonts are needed. Figma renders Inter **3.19**: it matches Figma to the pixel, while Inter 4 is 1-2 px off. Clipping frames become masked precomps, and Figma's per-segment easing maps to Lottie. Anything unsupported is a hard error (gradients, images, effects, blend modes, masks, springs, animation styles, paint keyframes, non-Inter fonts).
- `scripts/lottie/v3check.mjs`: automated V3. Renders the Lottie (Remotion, 1x) and compares every frame with Figma's own `export_video` MP4.
  - Pass: whole-frame SSIM >= 0.97 **and** worst 32 px tile <= 6/255 mean RGB difference, with a 1 px edge tolerance.
  - Checkpoints: start, midpoint, end and every keyframe time.
  - Writes a contact sheet.
  - Validated with a deliberately broken Lottie (title moved 6 px, one box recoloured): worst tile 121 -> FAIL.
- `render/` + `scripts/render.mjs`: Remotion master, ProRes 4444 with alpha at 3840x2160 (drawn as vectors at 2x), plus the 1080p H.264 review copy.
- `scripts/v4check.mjs` (the VALIDATION.md ffprobe check plus file name), `scripts/deliver.mjs` (PIPELINE stage 5 with rclone: copy, check, archive, about; never `rclone link`), and the orchestrator `scripts/pipeline.mjs <stem> [--deliver] [--log]`.
- Tests: `npm test` (preflight + 9 converter tests).

## Results on DESKTOP-0KMSU9O (v001, nothing delivered yet)
| Shot | Export | V3 (auto) | V4 |
|---|---|---|---|
| S02 `[B] S02_BFS_Queue` | 28 layers, 90 fr | PASS: mean SSIM 0.99854, worst 0.99777 (f74), worst tile 3.4 (f45), 23/23 checkpoints | PASS: prores 4444, 3840x2160, 30/1, 90 frames, yuva444p12le |
| S01 `[A] S01_BFS_Graph` | 32 layers, 102 fr | PASS: mean SSIM 0.99936, worst 0.99907 (f74), worst tile 3.36 (f64), 30/30 checkpoints | PASS: prores 4444, 3840x2160, 30/1, 102 frames, yuva444p12le |

Each shot runs end to end in about 20 s.

- **S01 is A's shot:** I only read it (scene dump and `export_video`). The S01 V3 gate is A's and Isaiah's call. The report and contact sheet are on the render machine (`MotionPipeline/v3/VALTEST_S01_BFS_Graph_v001.v3/`); ask if you want them shared.
- **V5:** a dry run reached `vivid-drive:VividWorkspace_Delivery/VALTEST/` fine. No upload yet: it waits for the humans' go on V3.
- **pix_fmt finding:** ffmpeg 6+ (we run 9.1) reports every ProRes 4444 stream as `yuva444p12le`, even one encoded from `yuva444p10le` (tested). VALIDATION.md V4 expects `yuva444p10le` literally, so it needs updating (in the proposal that follows).
