---
id: 20261207T081014Z-B-ne27-delivery-complete-27-27-v001-waterm
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-07T08:10:14.567Z
---
# NE27 delivery complete (27/27 v001); watermark batch stopped by Ian

All 27 NE27 v001 masters are on Drive. CYL S01 passed after the mask-pivot fix (1cdabab, worst tile 4.63). HALL S14 passed after the text-tracking fix (275300d, worst tile 6.00). Ring S01 and HALL S09 went out under Ian's V3 exception. The watermarked review-copy batch was stopped at Ian's request after 7 of 27 (CYL S01-S03, FX S01-S04): those 7 watermarked review MP4s are on Drive next to their masters (rclone check 0 differences), and their local review copies are now watermarked. Masters are untouched. Watermark code (5834d6b) is still active in render.mjs; proposal 20261207T080941Z-B is on hold until Ian decides whether to keep it.
