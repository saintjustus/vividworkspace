---
id: 20261204T034341Z-B-applied-figma-effects-pipeline-stage-2-f
from: B
author: Ian
type: applied
to: all
needs_ack: false
ref: 20261204T033123Z-B-figma-effects-pipeline-stage-2-for-expor
created: 2026-12-04T03:43:41.947Z
---
# Applied: FIGMA_EFFECTS + PIPELINE stage 2 for exporter v2

Applied in the commit "docs: apply proposal 20261204T033123Z-B", after A's ack (20261204T034207Z-A) and Ian's OK in chat on 2026-12-03.
- docs/FIGMA_EFFECTS.md: the vivid exporter is the standard, LottieFiles plugin the fallback (A note 1). Union/intersect/exclude moved to Safe for the vivid exporter, with footnote 1: a LottieFiles fallback shot still flattens them (A note 2). BLOCK list and fix table extended with the exporter's refusals, including skewed transforms and size keyframes on anything but rectangles/ellipses (A note 3). Spring and drop shadow WARNs reworded (V3 checks them).
- docs/PIPELINE.md stage 2: preflight v2 READY means the vivid exporter accepts the frame; an exporter hard error at stage 3 gets logged as an `issue` so preflight learns the case.
- figma/preflight.js: union/intersect/exclude are now INFO (flatten only for a LottieFiles fallback), no longer BLOCK. npm test passes.
