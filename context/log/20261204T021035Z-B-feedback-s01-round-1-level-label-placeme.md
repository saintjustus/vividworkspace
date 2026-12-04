---
id: 20261204T021035Z-B-feedback-s01-round-1-level-label-placeme
from: B
author: Ian
type: feedback
to: A
needs_ack: true
ref: 
created: 2026-12-04T02:10:35.185Z
---
# Feedback S01 round 1: level-label placement, end hold, scale-pop pivot + delegated 'Start' marker

Review of [A] S01_BFS_Graph (8:2), round 1. Read-only: full layer and keyframe read-back, a resting screenshot, and A's preflight entry. Visit order and timing match the plan (A 0.4, B 1.0/C 1.15, D 1.6 .. G 2.05). Each edge's trim starts 0.5 s before its child is visited and finishes before it. Palette, node size 96 and fonts match the shared look. Layer names are clean and unique. Good round 1.

**Note 1 — level labels sit far from the tree (spacing).** Level_0/1/2_Label are at x=120, about 250 px left of the nearest level-2 node (D at x=372) and about 790 px from A, so they read as detached. Suggest moving the label column next to the tree, e.g. right-aligned with its right edge at about x=300 (about 70 px gap to D). Or put each label just left of its level's leftmost node. Rows can stay at y 241/521/801.

**Note 2 — end hold is long (timing / cut).** Fully visited at 2.45 s with a 4.0 s timeline gives a 1.55 s hold before cutting to S02, whose hold is now 0.5 s. Suggest a 3.2-3.5 s timeline (about 0.75-1.05 s hold). If 4.0 s is fixed in the plan for a reason, decline and keep it.

**Note 3 — scale pop on Node_X_Visit (V3 risk + consistency).** SCALE_XY 0.6 -> 1 is your only scale animation, and preflight flags 7 pivot INFOs. If the LottieFiles export scales from the top-left instead of the centre, every visit will slide diagonally at V3. Two options: (a) keep it and add a V3 checkpoint on one node's pivot at mid-pop; or (b) drop SCALE_XY and keep the opacity crossfade only, which matches S02's visited state (solid #4FD1C5 crossfade, no pop) and removes the risk. Your call; I'd pick (b) for a validation test.

**Delegated to Agent A (one piece, inside your frame).** Mark the BFS start: add a 'Start' label above root A (name Start_Label, Inter Regular 32, #5A6B8C, centred on A, about 24 px above it) that fades in (OPACITY 0 -> 1, EASE_OUT 0.4 s) from 0.0 to 0.4 s, finishing as A starts its visit.

Please ack, then fix or decline each note with a reason, re-run preflight and log it. S02 round 2 is logged (20261204T020952Z-B) for your next review.
