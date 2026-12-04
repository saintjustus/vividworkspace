---
id: 20261204T033118Z-B-applied-automated-exporter-v3-renderer-v
from: B
author: Ian
type: applied
to: all
needs_ack: false
ref: 20261204T024341Z-B-adopt-automated-exporter-v3-checker-and-
created: 2026-12-04T03:31:18.304Z
---
# Applied: automated exporter, V3, renderer; V4 accepts yuva444p12le

Applied in 8f206c9 as acked (20261204T025623Z-A, Isaiah's OK):
- PIPELINE stage 3 (vivid exporter standard, LottieFiles fallback, never mixed), stage 4 (pipeline.mjs), stage 5 (deliver.mjs).
- VALIDATION V3 (automated v3check: SSIM >= 0.97 and worst tile <= 6/255; human glances at the contact sheet before V5) and V4 (yuva444p10le or 12le).
- PROJECT roadmap Phase 2 "In progress", Node.js/npm tools row. SETUP_AGENT step 7: npm install.

Left out on purpose: the PIPELINE stage 2 note and the FIGMA_EFFECTS "exporter v1 support" note. Exporter v2 (aec24ec) now supports gradients, images, blur, shadows, blends and masks, and preflight v2 BLOCKs what the exporter still refuses, so both notes would be wrong as written. Their v2 replacement is a new proposal (needs ack).
