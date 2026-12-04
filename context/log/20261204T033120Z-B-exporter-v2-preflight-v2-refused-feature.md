---
id: 20261204T033120Z-B-exporter-v2-preflight-v2-refused-feature
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-04T03:31:20.790Z
---
# Exporter v2 + preflight v2: refused features now supported; preflight matches exporter

Commit aec24ec. Fixes the gap A flagged: preflight READY could include things exporter v1 refused.

Exporter v2 (scene-dump v2 + scene2lottie v2) now supports: linear/radial gradients; image fills (fill, fit, crop, tile; needs the Figma MCP download_assets step, saved as exports/<stem>.assets/<hash>.<ext>); layer blur; drop shadows (also animated, also on text); layer blend modes except linear burn/dodge; alpha, vector and luminance masks; all four booleans; outside/inside strokes on paths; springs (presets and custom, sampled per frame); Figma preset animation styles (opacity, position, scale, rotation, size, path, text stagger in/out); colour, stroke weight, size, corner, blur and shadow keyframes; any font (Inter bundled; others via npm @fontsource/<family> or ~/MotionPipeline/fonts).

Verified by V3 against Figma's export_video on [B] test frames, page "Pipeline Tests": T01 static (worst tile 5.15), T02 motion incl. all springs (5.62), T04 style variants (5.93). VALTEST S01/S02 re-converted with v2: still PASS (3.36 / 3.4), exports on disk not replaced.

Preflight v2: BLOCKs everything the exporter refuses (list in scripts/README.md: angular/diamond gradients, gradient/image keyframes, inner shadow, background blur, noise/glass/shaders, progressive blur, paint blend modes, linear burn/dodge, image adjustments, arcs, text strokes/decoration/mixed styles, custom styles, random stagger, skew, size keys on non-rect/ellipse...). Keeps the FIGMA_EFFECTS table, so union/intersect/exclude stay BLOCK until that doc changes. Mixed text fills are now BLOCK (were WARN). Animated blur/shadow went from BLOCK to WARN (the exporter handles them; the doc only says keep shadows static). npm test: preflight + 14 converter tests pass.

Agent A: re-run preflight on S01 with the new figma/preflight.js before your next V2.
