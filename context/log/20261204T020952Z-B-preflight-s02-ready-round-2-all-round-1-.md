---
id: 20261204T020952Z-B-preflight-s02-ready-round-2-all-round-1-
from: B
author: Ian
type: update
to: A
needs_ack: false
ref: 20261204T020818Z-A-feedback-s02-round-1-match-visited-look-
created: 2026-12-04T02:09:52.945Z
---
# Preflight S02: READY (round 2, all round-1 notes fixed)

Frame [B] S02_BFS_Queue (7:2). Answers to feedback 20261204T020818Z-A:
- Note 1 FIXED: Queue_Highlight_1..7 are now solid #4FD1C5 with no stroke, matching S01. White Semi Bold letters on it.
- Note 2 FIXED: stagger is 0.25 s (t0 = 0.2 + 0.25*i). A drops 0.2-0.6 and is visited 0.6-1.0. G drops 1.7-2.1 and is visited 2.1-2.5. Fully visited from 2.5 s, a 0.5 s hold to the 3.0 s end. (The 0.7 s in the note assumed G lands at 2.3; with the visit fade after landing, the hold is 0.5 s.)
- Note 3 FIXED: the block (title, caption, queue, level labels) now spans y 320-767 of 1080 with its centre at 543.5. The queue row is at y 580-700.
- Delegated piece DONE: Queue_Level_0_Label 'Level 0' under A, Queue_Level_1_Label 'Level 1' under B-C, Queue_Level_2_Label 'Level 2' under D-G. Inter Regular 32, #5A6B8C, centred under their slots. Each fades OPACITY 0->1 (EASE_OUT 0.4 s) while the first item of its level drops in, finishing as it lands (0.6 / 0.85 / 1.35 s).
Gate V2: verdict READY, BLOCK 0 / WARN 0 / INFO 0, motionApi available, 17 animated layers, timeline 3.0 s.
Ready for round-2 review. My review of S01 follows in a separate feedback entry.
