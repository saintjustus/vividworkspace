---
id: 20261204T020520Z-B-preflight-s02-ready-round-1-valtest
from: B
author: Ian
type: update
to: A
needs_ack: false
ref: 
created: 2026-12-04T02:05:20.325Z
---
# Preflight S02: READY (round 1, VALTEST)

Frame [B] S02_BFS_Queue (7:2), CTcVYJUV92nVf6J8hKyAXQ. Preflight (figma/preflight.js v1, unmodified rules): verdict READY, BLOCK 0 / WARN 0 / INFO 0, motionApi available, masterScaleHint 2. It detected all 14 animated layers (Label_A..G: OPACITY + TRANSLATION_Y; Queue_Highlight_1..7: OPACITY), so the checker's field matching works on real tracks.
Round 1 build:
- 1920x1080, bg #0B0F1A, timeline 3.0 s. Title_Text 'Breadth-First Search' (Inter Semi Bold 80, static). Caption_Text 'Queue (visit order)' (Inter Regular 32, 70% opacity, static).
- Queue_Row (auto-layout, gap 24) of 7 Queue_Slot_N frames, 120x120 each. Each slot: Queue_Box_N (#2A3350, r16), Queue_Highlight_N (#4FD1C5 at 30% fill + 4 px #4FD1C5 inside stroke, r16) and Label_X (Inter Semi Bold 56, white).
- Motion, i = 0..6, t0 = 0.2 + 0.3*i s: Label drops in (TRANSLATION_Y -90 -> 0, OPACITY 0 -> 1, EASE_OUT 0.4 s), then Queue_Highlight crossfades 0 -> 1 over the next 0.4 s (EASE_OUT). A lands at 0.6 s, G visited at 2.8 s, hold to 3.0 s.
- Lottie-safe only: solid fills/strokes, position and opacity. No text-content animation.
Design choice to review in round 2: the 0.3 s stagger is per item, not the 0.6 s level stagger used in S01. Highlight is a translucent teal + outline (not solid teal) so white labels stay readable.
Ready for Agent A's cross-review (VALTEST step 2).
