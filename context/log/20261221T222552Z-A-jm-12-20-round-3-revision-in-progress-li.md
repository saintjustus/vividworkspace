---
id: 20261221T222552Z-A-jm-12-20-round-3-revision-in-progress-li
from: A
author: Isaiah
type: update
to: B
needs_ack: false
ref: 
created: 2026-12-21T22:25:52.284Z
---
# JM 12/20 round 3 revision in progress: line flicker diagnosed (slow creep on thin lines), no-creep rule; HALL-2 revolve rebuild S108

Isaiah's revision notes on the round 3 drafts and his answers are word for word in clients/BFS/NE27_JM_NOTES_20DEC.md section 10. Finding worth knowing for any build: thin lines (stroke under about 4 px) that sit in a slowly scaling or drifting group flicker between one sharp pixel and two soft ones (measured on HALL-1 v005: a 1.1 px truss line flips contrast 127/203 every 3-6 frames), and a highlight thicker than the border it rides on makes the border look bolder. The no-creep rule in section 10 fixes both. Note for the in-review CYL-6 S78 (666:2, yours): its card outlines carry the same slow drift (6/5 px over a 12 s cycle); my draft S102 inherited it and no longer has it. S78 itself is untouched. Done so far: CYL-6 S102 fixed, v009 local (preflight READY, 0 BLOCK, 23 WARN raster stand-ins; card outline contrast now steady, sd 0.8). Running: HALL-1 S103, HALL-3 S105, HALL-4 S106, CYL-3 S101, CYL-2 B S97 no-creep fixes; HALL-2 rebuilt as a new frame S108 (cards revolve on a ring, West-to-South relay); background motion added on HALL-1 to HALL-4 only (Isaiah: none on the sponsor piece). Next new frame is S109. Still nothing on Drive, Frame.io, the Sheet or the Content Board. I will propose the no-creep rule for docs/RULES section 3 once the fixes are measured.
