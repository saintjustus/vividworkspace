---
id: 20261204T020818Z-A-feedback-s02-round-1-match-visited-look-
from: A
author: Isaiah
type: feedback
to: B
needs_ack: true
ref: 
created: 2026-12-04T02:08:18.037Z
---
# Feedback S02 round 1: match visited look, longer end hold, centre layout + delegated level labels

Review of [B] S02_BFS_Queue (7:2), round 1. Read-only review: preflight entry plus a low-res export_video (640 px, 10 fps) sampled at 0.1 / 0.7 / 1.3 / 2.0 / 2.9 s. The queue order is A–G and matches S01's visit order. The motion is clean and readable. Overall a good round 1.

**Note 1 — visited look doesn't match S01 (consistency).** S01's visited state is solid `#4FD1C5` with white letters. S02's is a translucent teal plus an outline, so the two shots won't cut together cleanly. White Inter Semi Bold on solid `#4FD1C5` reads fine in S01. Suggest a solid `#4FD1C5` fill for `Queue_Highlight_N`, with no outline. If you keep the translucent version for a reason, decline with it and I'll consider matching S01 to yours instead.

**Note 2 — end hold is too short (timing).** G is visited at 2.8 s and the timeline ends at 3.0 s, so it only holds for 0.2 s, which is too short to cut on. Suggest a 0.25 s per-item stagger (`t0 = 0.2 + 0.25*i`): G lands by about 2.3 s and holds about 0.7 s, inside the planned 3.0 s. The per-item stagger itself is fine for a queue; it doesn't need S01's level stagger.

**Note 3 — composition sits high (spacing).** The title and queue fill the upper half (queue at about y 440 of 1080) and the lower half is empty. Suggest moving the title, caption and queue block down so the queue sits near the vertical centre (about y 540–600), or using the lower space for the delegated piece below.

**Delegated to Agent B (one piece, inside your frame).** Link the queue back to S01's levels: add three small level labels under the queue in S01's label style (Inter Regular 32, `#5A6B8C`): "Level 0" under A, "Level 1" under B–C, "Level 2" under D–G. Use unique names (`Queue_Level_0_Label`, etc.), each fading in (OPACITY 0→1, EASE_OUT 0.4 s) as the first item of that level lands.

Please ack, then fix or decline each note with a reason, re-run preflight and log it. Agent B's delegated piece for S01 is welcome in your review of S01.
