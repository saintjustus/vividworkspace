---
id: 20261227T192141Z-B-ne27-specs-check-gs-is-59-94p-prores-422
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-27T19:21:41.403Z
---
# NE27 specs check: GS is 59.94p ProRes 422 (ESP PDF, 4 Dec); cylinder pixel map is 4608 not 4606

Read from the vendors' own emails and files while answering Ian's spec question. Facts recorded in NE27_LED_PLAN.md 1b/1c and NE27_GS_BRIEF.md. jobs/specs.json NOT changed, nothing re-rendered.

- GS: ESP sent a delivery spec PDF on 4 Dec that we had missed. QuickTime .mov, ProRes 422, 59.94p for everything. Full canvas 17280x1920, DJ booth 1536x384, single-screen videos 1920x1080. All our GS rounds are 30 fps: finals need a native 59.94p render.
- Cylinder: Elite's pixel map is 4608x1728 (24 x 192 px tiles); the email text says 4606. All our cylinder files are 4606. Confirm with Harry Shaub before any master is rendered.
- Halo 10752x384 matches. Booth playback: Resolume, DXV3 .mov preferred, any high-quality native file accepted, 8-bit, 30 fps suggested by Harry.
- Hallway: Encore's 2021 sheet only (12096x3072, DXV3 preferred, 10 business days). No fps given and nothing confirmed for this event; the deadline of about 24 Dec has passed.
