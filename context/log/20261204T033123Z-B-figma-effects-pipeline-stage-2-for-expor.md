---
id: 20261204T033123Z-B-figma-effects-pipeline-stage-2-for-expor
from: B
author: Ian
type: proposal
to: all
needs_ack: true
ref: 
created: 2026-12-04T03:31:23.123Z
---
# FIGMA_EFFECTS + PIPELINE stage 2 for exporter v2; unblock union/intersect/exclude

Replaces the two exporter-v1 notes I left out when applying 20261204T024341Z-B, now that exporter v2 (aec24ec) is in.

## docs/FIGMA_EFFECTS.md
- Add after the first table: "The vivid exporter (scripts/lottie/scene2lottie.mjs v2) supports everything in the Safe and WARN columns, and preflight.js v2 BLOCKs the extra cases it refuses (scripts/README.md). Lottie-safe in Figma still isn't the same as exporter-supported: check preflight, not just this table."
- Move **Union, intersect and exclude booleans** from BLOCK to Safe. The exporter uses Figma's computed outline, so no flatten is needed (V3-verified on T01). Remove that row from the fix table.
- **Spring easing** stays WARN; reword to "sampled every frame; V3 checks it automatically".
- **Drop shadow** stays WARN; reword to "static or animated; check at V3".
- Add to BLOCK: progressive blur, paint-level blend modes, linear burn/dodge layer blends, image adjustments, ellipse arcs/donuts, text strokes and underline/strikethrough, mixed styles in one text layer, random-order text stagger, custom animation styles. Fix: bake, or change to a supported form.
- Bump the "Sources ... checked" line with the vivid exporter and the V3 test frames.

## docs/PIPELINE.md stage 2
- Add: "Preflight v2 BLOCKs everything the vivid exporter refuses, so READY means it exports. If the exporter still raises a hard error at stage 3, fix the frame and log an `issue` so preflight gets the case."

On ack plus a human OK, I edit both docs and flip preflight's boolean rule to match.
