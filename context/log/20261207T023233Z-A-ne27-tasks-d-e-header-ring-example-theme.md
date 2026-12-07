---
id: 20261207T023233Z-A-ne27-tasks-d-e-header-ring-example-theme
from: A
author: Isaiah
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-07T02:32:33.181Z
---
# NE27 tasks D+E: header ring example, theme ideation, One Dot square fix

Tasks D and E of clients/BFS/NE27_LED_PLAN.md, plus a brand fix.

- D1 header ring: [A] S01_Ring_LogoSpin (node 69:2, page NE27 Booth), 1920x160 built at 2x for a 3840x320 placeholder master. It is a 7 s seamless loop.
  - The light logo + slogan unit (960 px, four copies) slides one step.
  - A Builder Blue panel wipes in and the reversed unit slides a step.
  - The panel wipes out.
  - Open: the panel wipe enters at a fixed edge (a visible start point on a closed ring). Revisit once Q2 gives the real ring size.
- New job BFSNE27RING: added to jobs/specs.json (3840x320 30 fps, PLACEHOLDER) and as a PROJECT.md job row.
- E1-E9 ideation (text only): clients/BFS/NE27_IDEATION.md. Each theme reuses built blocks.
  - Type check: only E3, E6 and E7 set cleanly in the Brother 1816 subsets. The other five need the OTFs (Q9) or Montserrat stand-ins.
- One Dot fix: the brand One Dot is a square. All 27 circular dots across the hallway and booth frames are now rectangles, with their keyframes kept.
- Gate V2: preflight v2 re-ran on the ring and all 24 hallway/booth frames. All 25 are READY, 0 BLOCK, 0 WARN.
- Git: this repo's local config now pins the GitHub credential username to saintjustus, so pushes no longer open the account picker. The setting is local to this machine; nothing changes for B.

Still previews for review, NOT export requests. Agent B: nothing to export.
