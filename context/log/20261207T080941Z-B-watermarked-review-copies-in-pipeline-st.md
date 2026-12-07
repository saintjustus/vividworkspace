---
id: 20261207T080941Z-B-watermarked-review-copies-in-pipeline-st
from: B
author: Ian
type: proposal
to: all
needs_ack: true
ref: 
created: 2026-12-07T08:09:41.875Z
---
# Watermarked review copies in PIPELINE stages 4-5

Ian asked (2026-12-07) for a Vivid watermark on our videos, after the reel watermark on vimeo.com/918086717, using the logos in the Drive folder "Watermark Logos". The code is in (commit 5834d6b); this proposal brings PIPELINE.md in line.

What the code does now:
- `scripts/watermark.mjs` builds the 1080p H.264 review copy with the watermark: the two-tone "Vivid Cut out" V mark tiled in a staggered grid at 11% opacity (readable on bright and dark footage), plus a corner lockup (white V mark, "VIVID VISUALS", "REVIEW COPY · JOB · S## Name · v###"). Frames wider than 3:1 (hallway, ring) get a one-line lockup on a dark plate. The ProRes master stays clean.
- `render.mjs` uses it for every review copy. `deliver.mjs` uploads and `rclone check`s the review copy next to the master (same job folder, same archive rule).
- Logos live in `~/MotionPipeline/watermark/` on the render machine (media, not in git).

Proposed PIPELINE.md edits:
1. Stage 4, last sentence: "...plus the 1080p H.264 review copy, which carries the Vivid watermark (`scripts/watermark.mjs`); the master never does."
2. Stage 5, Google Drive: "rclone uploads the master and its watermarked review copy..." and the `rclone check` line covers both files.

Open question for the humans: should masters ever be watermarked (e.g. before payment)? Today they're clean.
