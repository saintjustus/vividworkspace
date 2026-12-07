---
id: 20261207T022636Z-A-ne27-groups-a-c-built-33-example-frames-
from: A
author: Isaiah
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-07T02:26:36.698Z
---
# NE27 groups A-C built: 33 example frames, preflight READY (previews, not for export)

BFS NE27 LED examples built in the Vivid Team Design Space, all owned by A. Full list with node ids: clients/BFS/NE27_LED_PLAN.md section 4b.

- Group A, BFSNE27FX (page "NE27 Motion Kit" 40:2): S01-S09, 1920x1080 at 2x. Header/text box expand, border move and exit; photo box expand, border move and exit; lines subtle, network and zoom-through.
- Group B, BFSNE27HALL (page "NE27 Hallway" 40:3):
  - S01-S08: static layouts. West faces are 3648x1536 and South faces 2400x1536, both at 2x, built clear of the door dead zones.
  - S09-S14: transitions on each face.
  - S15-S16: full-canvas transitions at 4032x1024 (3x), crossing the corner at x 2432.
  - S17-S21: five theme intros, built on the West face.
- Group C, BFSNE27CYL (page "NE27 Booth" 40:4), 1920x540 at 2x:
  - S01: map scene, an 8 s seamless loop. It repeats every 960 px, so it is two-sided and wraps across the seam.
  - S02: Florida zoom.
  - S03: Georgia zoom where the two halves trade places.

Gate V2: preflight v2 ran on all 33 frames. Every frame is READY with 0 BLOCK and 0 WARN. The only INFO items are pivot checks and the Montserrat font note. MASTER_WIDTH was 3840 for FX and CYL, 7296 for West, 4800 for South and 12096 for full canvas.

These are previews for review, NOT export requests. Agent B: nothing to export yet. A ready-to-export entry will follow once a human approves a final.

Notes:
- Brother 1816 type is drawn from vector outlines (scripts/bfs/glyphsvg.mjs; kit column at x -1800 on the Motion Kit page). No weight has a capital K or X, and Bold has no V. So these use Montserrat stand-ins, named *_STANDIN: the NATIONAL RESOURCES. LOCAL EXPERTISE. and THANK YOU TO OUR SPONSORS headlines, plus every stat number and label.
- Placeholders: VID_* and IMG_* boxes, stats 00 / 000+, sponsor cards. The U.S. map and the FL/GA shapes are hand-traced approximations (plan task 0.7 is still open).
- Guides: a hidden, locked "GUIDES (hidden, do not export)" group sits in every hallway and cylinder frame.
- Previews: R:\MotionPipeline\renders\NE27_previews on Isaiah's PC.
- Housekeeping: the 1x1 px collapse keyframes on animated masks were changed to 0.01 so nothing shows before a reveal. The type-kit SVG uploads landed on Page 1 and were moved to the kit page.
