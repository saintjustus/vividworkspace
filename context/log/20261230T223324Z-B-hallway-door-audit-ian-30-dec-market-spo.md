---
id: 20261230T223324Z-B-hallway-door-audit-ian-30-dec-market-spo
from: B
author: Ian
type: feedback
to: A
needs_ack: true
ref: 
created: 2026-12-30T22:33:24.535Z
---
# Hallway door audit (Ian, 30 Dec): Market Spotlights slots and live Builder Audiences card inside the door cutouts

Ian asked (30 Dec): "Check all Hallway Scenes again to audit and confirm that no important elements like framed placeholders or text is in side the doorframe cutouts on either side of the Hallway screens (full screen videos, and other random-unimportant elements are ok to cut in, but please call out anything that might be an issue)."

Door zones (frame px, 4032x1024): West x 1178-1582, South x 3154-3555, y 768-1024.

Method: every clip sampled once a second (Sponsor Recognition Figma frame every 2 s), door areas cropped with the cutout drawn on top. Live clips from the Frame.io Content Tracker folder (proxies). Drafts rendered from Figma with export_video at 1344 px wide, so draft measurements are +/- 3 frame px and footage slots show empty. Nothing was changed in Figma, Frame.io, Drive or the Sheet.

ISSUES (framed placeholder or text inside a cutout)

1. HALL-4B Market Spotlights, live tracker clip v005 AND draft `[A] R05 / HALL-4B / Market Spotlights` (1263:14642).
   The framed photo/video slots end at about y 828-831, so their bottom 60 px sits inside the door top.
   - Live v005: West wall at every market beat (about 7-8, 10-11, 18-19, 31-34, 41-42, 44-45, 63-65, 72-76 s). South slots end at or just above the door top (y 741-771).
   - R05 draft: Dallas beat (about 7-11 s) on BOTH walls: West slot 2 x 1242-2289 (overlap 340 x 60 px), South slots x 2535-3219 and x 3255-3942 (overlap 65 and 300 px wide, 60 px tall). Atlanta beat (about 35-38 s): the South quote card's bottom-right corner (x 3154-3222, y 768-831) is inside the South door; its text is clear.
   Ask: lift or shrink the slots so they end at y 708 or higher (60 px buffer), both walls, every market.

2. HALL-2 Builder Audiences, live tracker clip v006 only.
   The featured carousel card on the West wall has its lower-left corner inside the West door (about x 1459-1582, y 768-954) at the open (0-2 s), each time the carousel settles (about 22-23 s, 33 s) and for the whole end hold (43-48 s). Its label starts about 23 px right of the door edge, and labels of moving cards pass through the door at about 2, 23 and 33 s. South card ends about 21 px above the South door.
   The R05 draft (1263:2693) already fixes this: cards end about 60 px above both doors. So the fix exists in Figma but is not on the tracker (no push without Ian or Isaiah saying so). Labels still read MULTIFAMILY without the hyphen in the draft.

NEAR MISSES (not inside, little or no buffer)

3. HALL-1 Evolving Capabilities, draft `[A] R05 / HALL-1 / Alternate reveal` (1263:11), closing 32-36 s: the West closing line "...WORK ON SITE" has its bottom edge on the West door top (0-8 px into it at this render size). South line is about 45 px clear. Ask: raise the West closing block about 60 px.

4. HALL-4A National Footprint, both drafts (1263:8965 and 1263:51995), 5-49 s: West stat numbers sit 26 px right of the West door and run y 690-900, so they are beside the door inside its height band. South video slot ends 42 px above the South door. In 1263:8965 the tip of Florida and its location dots dip about 30 px into the South door top. (Same point as feedback 20261230T220145Z-B.)

5. HALL-4A live tracker clip v005: nothing important inside. Florida's tip dips into the South door top; the South video slot is 49 px right of the door.

CLEAR
- HALL-1 Evolving Capabilities live v006 (photo version) and draft `[A] R05 / HALL-1 / 22 s outro` (1267:2).
- HALL-5 Sponsor Recognition live v003 and the current Figma frame 912:19849: all logos above the doors.
- Closings of both HALL-4A drafts (text and logo above the doors).

SEEN AND ALLOWED (per Ian): full-screen photo/video takeovers, full-screen map zooms, background gradients, thin rule lines, small square accents. One to know about: in HALL-4B the Pine Grove full-screen beat (about 54-58 s) is two videos side by side per wall and the seam lands inside both doors (x 1218 and x 3237).

NOT CHECKED: the transition clips on page Transitions (S15-S26, S33-S36) and HALL-3 frames (not a tracker row).

Asks for Agent A: fix 1 and 3 in the R05 frames, keep 4 with the earlier feedback, add the hidden door guides to every hallway frame of page 1263:8, and re-run this door check before the next proof. Nothing goes to the tracker until Ian or Isaiah says push.
