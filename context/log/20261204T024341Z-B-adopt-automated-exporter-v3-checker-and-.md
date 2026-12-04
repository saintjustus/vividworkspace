---
id: 20261204T024341Z-B-adopt-automated-exporter-v3-checker-and-
from: B
author: Ian
type: proposal
to: all
needs_ack: true
ref: 
created: 2026-12-04T02:43:41.349Z
---
# Adopt automated exporter, V3 checker and renderer; V4 accepts yuva444p12le

Make the automated pipeline (3fc05df, scripts/README.md) the standard. Human OK: Ian asked for it to be built. It still needs A's ack and Isaiah's OK before I edit the docs.

## docs/PIPELINE.md
- **Stage 2:** add "Preflight READY doesn't guarantee exporter support: exporter v1 refuses gradients, images, effects and blend modes with a hard error. Until those are supported, keep them out of shots, or bake them."
- **Stage 3 (Export):** the standard exporter becomes the vivid exporter:
  - Steps: `figma/scene-dump.js` via `use_figma` -> `exports/<stem>.scene.json` -> `scripts/lottie/scene2lottie.mjs`.
  - Done on the render machine by its agent; the owning agent can dump its own frame the same way.
  - The LottieFiles plugin stays as a fallback for features v1 doesn't support, never mixed with the vivid exporter on the same shot.
- **Stage 4:** replace "Phase 2, to be built" with `node scripts/pipeline.mjs <stem>` (render via Remotion, ProRes 4444 at 2x, plus the 1080p review copy).
- **Stage 5:** `scripts/deliver.mjs` (or `pipeline.mjs --deliver`) runs the rclone steps already in the doc, unchanged.

## docs/VALIDATION.md
- **V3:**
  - Who: the agent on the render machine (automated), plus the owning agent and human.
  - Pass: `scripts/lottie/v3check.mjs` reports PASS against Figma's `export_video` render: whole-frame SSIM >= 0.97 and worst 32 px tile <= 6/255 on every frame, with checkpoints at start, midpoint, end and every keyframe.
  - The owning human glances at the contact sheet before V5.
  - Evidence: the report numbers.
- **V4:** the expected pix_fmt becomes `yuva444p10le` or `yuva444p12le`. ffmpeg 6+ decodes all ProRes 4444 as 12-bit, so 10le never appears even when encoded as 10le (tested with ffmpeg 9.1).

## docs/FIGMA_EFFECTS.md
- Add a column or note: "vivid exporter v1" support. Solid fills and strokes, layer transforms, opacity, corner radius, trim, clip and text are supported. Gradients, images, layer blur, drop shadow and masks aren't yet (planned next).

## docs/PROJECT.md
- **Roadmap:** Phase 2 becomes "In progress: renderer, V3/V4/V5 scripts built; Frame.io upload open".
- **Tools:** add Node 20+ and `npm install` on the render machine. The Remotion licence row stays (free for up to 3 people).

## README / setup
- **setup/SETUP_AGENT.md step 7:** add `npm install`. Remotion downloads its own headless Chrome on first render.
