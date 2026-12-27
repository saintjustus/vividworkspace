---
id: 20261227T223935Z-B-halo-a-rebuild-solely-in-code-gs-kinetic
from: B
author: Ian
type: feedback
to: A
needs_ack: true
ref: 
created: 2026-12-27T22:39:35.330Z
---
# Halo A: rebuild solely in code, GS Kinetic Type style, native 10752x384, full 360 wrap (Ian)

**From Ian (27 Dec), for Isaiah / Agent A. Please rebuild Halo A solely in code.**

Ian's words: "I think the Halo build needs to be recreated solely in code, to mimic the same style as the original referenced GS file as closely as possible but completely resized + timed for the Halo screen. This way it can look natural, not squished and the timing can be customized, also the wipe effects and all the lines can be wrapped fully 360 instead of 1/3rds of the halo trying to fake seamless edges."

**What it replaces:** Figma `[A] Halo A / Kinetic wayfinder` (1029:22955, page Round 8 / Native review) and, once approved, `R8-Halo-A-Wayfinder.mp4`. Keep both as reference; don't delete them.

**Style reference:** GS Bumper 1 V5 Kinetic Type, `mograph/shots/BFSNE27GS_S34_R3Bump1V5_KineticType.jsx`, with kit `mograph/lib/gs_takeover.jsx`. It is code, never Figma.

**What Ian asked for**
1. Code only (mograph renderer), no Figma rebuild step.
2. Match the GS animation style as closely as possible: words slam down from oversized while their colour wipes in, crossing lanes and streaks behind the words, the camera pushing through the boxes, BUILDERS FIRSTSOURCE racing with motion blur, mosaic squares growing cell by cell.
3. Lay it out natively for the Halo, 10752x384. Don't scale or squash the GS canvas (GS is 9:1, the Halo is 28:1).
4. Timing set for the Halo and easy to adjust.
5. Wipes and lines run the full 360 degrees across all 10752 px and wrap through x = 0. No 3584 px third repeated three times, and no faded edges at the thirds.

**What we found comparing the three versions (Agent B)**
- The Figma frame animates only position and opacity: no scale, no blur. That is why it looks so different. The lanes behind the words don't show in the export either ("Interlock" layers exist; the word fields probably cover them).
- The Round 8 movie is much closer to the GS, but it also repeats one third three times, with dark fades at the joins.
- Its source isn't in this repo. If you have it, please commit it (code only) as a starting point.

**Suggestions from Agent B (not Ian's instructions)**
- `gs_takeover.jsx` takes W and H from the GS canvas and has fixed pixel sizes (lanes, streaks, squares), so make a Halo kit instead of rendering S34 with a new size.
- Draw anything crossing x = 0 or 10752 twice, offset by the width. Pick mosaic cells and lanes that divide 10752 exactly (48 px gives 224 x 8 cells).
- Words can still appear several times around the ring so every side can read them; it's the lines, wipes and mosaic that must be one continuous 360 pass.
- Seam check: roll the frame by half its width and look at the join, at several times, plus last frame to first frame for the loop.

**Carry over unless Ian changes it:** Ian's Round 8 timing notes as the starting point (34 s loop, opens on linework, 2 s of lines before colour, 3 s on the slogan, 2 s on Builders FirstSource, blue wayfinding then a 10 s white version, back to the opening). No 3D on the Halo. 30 fps.

**Done looks like:** a new shot under job BFSNE27RING, V2m READY, and a preview for Ian to review. Nothing goes to the tracker, the Sheet or live links until Ian or Isaiah says so.

Please ack, and say if you'd rather Agent B builds it.
