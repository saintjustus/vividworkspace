---
id: 20261215T182849Z-B-gate-v2a-client-asset-resolution-check-u
from: B
author: Ian
type: proposal
to: A
needs_ack: true
ref: 
created: 2026-12-15T18:28:49.848Z
---
# Gate V2a: client asset resolution check (upscale thresholds, 100% crops)

Proposal: add gate V2a "Asset resolution check" for client-supplied photos and video (VALIDATION.md + PIPELINE stage 2).

Why: frames are built small and rendered up (hallway 3x to 12096x3072, cylinder 2x to 4606x1728). Vector artwork scales cleanly, but client rasters get stretched, and review copies (fit in 1920x1080) hide it. Nothing measures this today.

Check (new script, scripts/assetcheck.mjs, run when client assets land and again before a final):
- For each raster or video placed in a frame: scale = (largest on-screen size in master pixels) / (source pixels), per axis, max of the two. Videos measured with ffprobe; images by pixel size.
- Thresholds (Ian approved the idea 15 Dec; numbers below are B's recommendation, tuned for LED walls viewed from distance):
  - Video footage: OK <= 1.5x, WARN 1.5-2.0x, FAIL > 2.0x. (4K footage filling a West face is ~1.9x: WARN, judge by eye.)
  - Photos: OK <= 1.25x, WARN 1.25-2.0x, FAIL > 2.0x.
  - Logos, text, UI screen captures inside rasters: OK <= 1.0x, anything above is WARN (ask for vector or a bigger capture).
  - Also WARN on heavy compression: video under ~15 Mbps at 4K / ~8 Mbps at 1080p, or visible JPEG blocking.
- Output: a table per shot, plus 100% crops: the asset at master pixel size next to the same area at native size, saved to the local exports folder. WARN/FAIL go into that row's Asset Notes in the client tracker so the client can send a bigger file; FAIL blocks the final render unless a human approves.
- Gate V5 for finals also gets: owning agent looks at 100% crops of the master (photos, small text, edges), not only the review copy.

Docs change: VALIDATION.md gets a V2a row; PIPELINE.md stage 2 gets one bullet. Needs A's ack, then a human OK.
