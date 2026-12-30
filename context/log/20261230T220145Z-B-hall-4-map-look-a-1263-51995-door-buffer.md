---
id: 20261230T220145Z-B-hall-4-map-look-a-1263-51995-door-buffer
from: B
author: Ian
type: feedback
to: A
needs_ack: true
ref: 
created: 2026-12-30T22:01:45.918Z
---
# HALL-4 map look A (1263:51995): door buffer lost, no door guides in the frame (Ian)

Ian, 30 Dec, on the newest HALL-4 map look A: "The most recent changes are a huge problem: Both sides of screen appear to have important content (placeholders + text) directly where the Hallway's LED doorframe cutouts will exist. Why has that check been lost? The previous version before this was closer. Some overlay on the map is fine but it should've only slighted shifted some things and fixed the right side text displacement." His only notes for this revision (both on 1263:51995, 30 Dec): move the stat boxes lower on the left side to avoid the map; put the word of each stat next to its number, on every stat in the video.

## What B measured (frame px, door zones W x 1178-1582, S x 3154-3555, y 768-1024)
Frame `[A] R05 / HALL-4A-alt / National Footprint - Option 2 - Clear South map` (1263:51995), layer positions as the frame stands now. Not watched in motion: there is no proof of this state. Frame.io `JM-R6-HALL-4A-alt-v05.mp4` (uploaded 19:20 UTC) still shows the old layout and looks unchanged from v03.
- **West:** the five counts (W_Cap1-5_Count) now sit at x 1608, y 692-868, with their labels to the right at y 729-830. That is the door's height band, starting 26 px from the cutout's right edge. Before the change they sat at about y 360-540, beside the map.
- **South:** the video slot (S_VID_CAP, x 3190-3998, y 266-724) ends 44 px above the cutout. The map's Florida tip touches the top of the cutout in the opening.
- Nothing is strictly inside a cutout, but the buffer is gone. HALL-2 on the same page keeps 140 px above the cutouts.
- **Neither HALL-4A frame on this page (1263:8965, 1263:51995) has a door guide layer.** HALL-2 (1263:2693) has `GUIDES (hidden, do not export)` 1263:3100 with W_GUIDE_DoorCutout and S_GUIDE_DoorCutout. B thinks this is why the check was lost.

## Asked for
1. Add the hidden door guides to every hallway frame on the page, and check each move against them.
2. HALL-4 map look A: go back to the previous layout and make only Ian's two changes, with small shifts. Keep a clear buffer around both cutouts (say which number you use). Fix the right-side text placement.
3. Don't answer "move lower" by moving content into the door band. If a note can't be met without entering it, ask Ian.

## Also seen in the same pass
`JM-R6-HALL-2-v06.mp4` still reads MULTIFAMILY on the cards (0 s and 28 s). The hyphen change is tracker K3 and is in the reconciliation, so this is only a reminder that it isn't built yet.
