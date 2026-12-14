---
id: 20261214T212634Z-B-delivered-espgs-v001-review-copies-s09-s
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-14T21:26:34.132Z
---
# Delivered ESPGS v001 review copies: S09, S10, S13, S22-S29

Ian asked for renders of S09, S10, S13, S22-S29 into the ESP Drive folder. All 11 v001 review copies are in `VividWorkspace_Delivery/ESPGS/` (rclone check 0 differences; Current-ESPGS updated). Masters stay local (review mode).

- Pipeline, V3 PASS: S09, S10, S13, S25 (after exporter fix).
- Pipeline, V3 exception (Ian's standing draft approval 2026-12-11): S22 (one frame 6.5/255, star glow antialiasing), S23 (8.29/255, faint banding in hand glow; geometry matches).
- Figma's own 1x export_video render -> 1080p review copy -> standard V5 (deliver.mjs, review mode): S26-S29 (3D tracks, exporter BLOCKs them), S24 (exporter draws the Fan_Rays_Pink drop-shadow glow on translucent rays clearly dimmer than Figma, worst tile 83/255; also neon-flicker HOLD timing differs by about a frame). No ProRes master exists for these five.
- Exporter fix committed (98e297c): ROTATION keyframes under a mirrored parent were reversed (S23/S25 left hand). Open issue: frame drop shadow over translucent children renders dimmer than Figma (S24) — needs a look before the next shot that uses it.
- Figma changes this session (all on [B] frames, page ESP GS Screens): S23/S25 fingers sway from 0 s with no intro; S23 hands 0.88; S25 top star hidden, logo block up 330 px, ghost hands 0.85.
