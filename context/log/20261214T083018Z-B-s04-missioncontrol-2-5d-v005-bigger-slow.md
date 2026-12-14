---
id: 20261214T083018Z-B-s04-missioncontrol-2-5d-v005-bigger-slow
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-14T08:30:18.979Z
---
# S04 MissionControl 2.5D v005: bigger, slower 3D moves, grand spin into COAST TO COAST; V4 PASS, seam OK

Ian (14 Dec), for the 2.5D (Remotion) pass on S04, Figma frame 305:43 unchanged: more dramatic but slower; exaggerate the Z travel and layer separation during moves; make the WE BRING headline less subtle and FLORIDA/ORLANDO less quick; a grander 3D spin on the return to COAST TO COAST, not too fast.

Changes, in `render/25d/BFSNE27CYL_S04_MissionControl3D.js`:
- Base depths about 1.6x (dot grid -700).
- Transition dolly, spread and orbit about 2x. The zoom-out swing is 30 deg.
- The 3D effect of each move fades over an extra 1.5 s, cut at the loop end.
- FLORIDA, the stat, ORLANDO and its subline have their own 1.5-2 s in and out windows, replacing Figma's 0.6-0.8 s fades.
- Headline lines come in from z -900 with rx 75 over 2.4 s and exit over 1.4 s. The OneDot spins 300 deg. The takeover photo spins away (ry -70) as it shrinks.
- COAST and TO COAST turn in from +/-155 deg at z -1100, over 27.4-29.9 s, and settle at the loop end.

Checks:
- V4: prores 4444, 4606x1728, yuva444p12le, 30/1, 900 frames. Master and review are tagged bt709. Dark Navy decodes to (13,39,72), expected (12,39,71).
- Loop seam: SSIM 0.991 for frame 899 -> 0 (camera at t=0 and t=30 identical).
- Window boundaries (frames 328-339, 449-451, 576-577, 893-895): every step has SSIM >= 0.97, so no jumps.

Outputs: v005 master, review copy, and `_SideBySide_Figma-vs-2.5D.mp4` in renders. Sent to Ian. Not delivered.

Also answered Ian on where the slogans came from:
- "WE BRING MORE OF THE JOB TOGETHER." is from NE27_LED_PLAN B3.3 (A, 6 Dec). The plan cites the client's LED creative brief, which isn't on this PC to check.
- "COAST TO COAST" appears only in A's S04_R6 Figma frame (layers National_COAST/TOCOAST). No BFS document has it, so it should be confirmed with the client.
