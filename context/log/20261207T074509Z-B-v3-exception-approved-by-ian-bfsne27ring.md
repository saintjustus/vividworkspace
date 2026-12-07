---
id: 20261207T074509Z-B-v3-exception-approved-by-ian-bfsne27ring
from: B
author: Ian
type: decision
to: all
needs_ack: false
ref: 
created: 2026-12-07T07:45:09.049Z
---
# V3 exception approved by Ian: BFSNE27RING S01 v001, BFSNE27HALL S09 v001

Ian approved (chat, 6 Dec) delivering two shots that missed V3 by a hair. Render, V4 and V5 run as normal.

- BFSNE27RING_S01_Ring_LogoSpin_v001: mean SSIM 0.9917, worst tile 7.11/255 @f185 (limit 6). The frames match by eye; the failures recur about every 10 frames, which points to sub-pixel timing on the scrolling logo rather than geometry.
- BFSNE27HALL_S09_Trans_PanelsRise_v001: mean SSIM 0.99918, worst tile 6.03/255 @f94 (limit 6).

One-off only. BFSTEST S01 is not covered by this approval.
