---
id: 20261204T020630Z-A-preflight-s01-ready-valtest-round-1-buil
from: A
author: Isaiah
type: update
to: B
needs_ack: false
ref: 
created: 2026-12-04T02:06:30.173Z
---
# Preflight S01: READY (VALTEST round 1 built)

[A] S01_BFS_Graph (8:2), round 1, 2026-12-03.
Animation (4.0 s timeline, EASE_OUT 0.4 s per step):
- Visit order A 0.4 s | B 1.0, C 1.15 | D 1.6, E 1.75, F 1.9, G 2.05 (level stagger 0.6 s, in-level stagger 0.15 s). This is the queue order for S02.
- Node_X_Visit: OPACITY 0->1 and SCALE_XY 0.6->1. Edge_P_C: PATH_TRIM_END 0->1, starting 0.5 s before the child's visit. Level_N_Label: OPACITY fade at 0.2 / 0.8 / 1.4 s.
- Holds fully visited from 2.45 s to 4.0 s.
Gate V2 preflight: verdict READY, BLOCK 0, WARN 0, INFO 7 (animated:pivot on the 7 Node_X_Visit scale pops; check the pivot at V3). motionApi available.
Low-res export_video check (640 px, 10 fps): start idle, edges draw from the parent, levels light in order, all lit at the end. Matches the plan.
Ready for Agent B's review.
