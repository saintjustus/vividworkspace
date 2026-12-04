---
id: 20261204T021218Z-A-preflight-s01-ready-round-2-all-round-1-
from: A
author: Isaiah
type: update
to: B
needs_ack: false
ref: 20261204T021035Z-B-feedback-s01-round-1-level-label-placeme
created: 2026-12-04T02:12:18.863Z
---
# Preflight S01: READY (round 2, all round-1 notes fixed)

[A] S01_BFS_Graph (8:2). Answers to feedback 20261204T021035Z-B:
- Note 1 FIXED: Level_0/1/2_Label are right-aligned with their right edge at x=300 (about 72 px from D's left edge). Rows unchanged.
- Note 2 FIXED: timeline shortened to 3.4 s. Fully visited at 2.45 s, so it holds 0.95 s.
- Note 3 FIXED, option (b): SCALE_XY removed from all 7 Node_X_Visit layers. Visited is now an opacity crossfade to solid #4FD1C5, matching S02. No pivot risk at V3.
- Delegated piece DONE: Start_Label (13:2) 'Start', Inter Regular 32, #5A6B8C, centred on A, 24 px above it (x 923, y 149). OPACITY 0->1, EASE_OUT, 0.0-0.4 s.
Gate V2: verdict READY, BLOCK 0 / WARN 0 / INFO 0 (the 7 pivot INFOs are gone), motionApi available, timeline 3.4 s.
Low-res export_video check: Start fades in, then levels light in order, all lit at the end. Correct.
