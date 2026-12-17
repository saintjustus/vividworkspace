# NE27 screen runtime plan (recommendation, Agent B, 17 Dec 2026)

Ian asked for clip lengths so each screen's full playback lands between 5 and 6 minutes, counting transitions and BFS logo slides (Mosaic-style, one to three per playback). **Recommendation only: nothing is changed until Ian or Isaiah approves.** Current lengths come from the Figma frames on 17 Dec.

## Assumptions
- Each screen plays its own loop: hallway wall, expo cylinder, expo Halo. Target ~5:20 per loop, leaving room to grow to 6:00.
- Transition: 4 s per join (the 5 s Transitions-page assets overlap ~0.5 s into the clip on each side). One join between every item, including the loop restart.
- Logo slide: 10 s (length of BFSMOGRAPH S01 MosaicSlogan). Needs a version per screen size.
- Hallway dwell is short (people walk past) → ~40 s per theme, sponsors shown twice. Expo dwell is longer, but there are 7 cylinder themes → 30–50 s each.

## Hallway (12096×3072): loop 5:21
Order: Logo · HALL-1 · HALL-2 · Sponsors · Logo · HALL-3 · HALL-4 · Logo · Sponsors · (restart)

| Item | Now | Plan | Change |
|---|---|---|---|
| Logo slide ×3 | none yet | 10 s each (30 s) | build hallway size |
| HALL-1 Evolving Capabilities (S54) | 24 s | 40 s | +16 s |
| HALL-2 Builder Audiences (S52) | 39 s | 40 s | +1 s (fine as is) |
| HALL-3 Breadth of Offering (S66) | 30 s | 40 s | +10 s |
| HALL-4 National Scale (S58–S60 concepts) | 16 s | 40 s | +24 s once a concept is picked |
| HALL-5 Sponsor Recognition (S67) ×2 | 47.5 s | 47.5 s each (95 s) | none; 60 s max |
| Transitions ×9 | | 36 s | |
| **Total** | | **321 s = 5:21** | |

## Expo cylinder (4606×1728): loop 5:20
Order: Logo · CYL-1 · CYL-2 · CYL-3 · CYL-4 · Logo · CYL-5 · CYL-6 · CYL-7 · (restart)

| Item | Now | Plan | Change |
|---|---|---|---|
| Logo slide ×2 | none yet | 10 s each (20 s) | build cylinder size, seamless wrap |
| CYL-1 Enterprise Capabilities | 40 s | 40 s | none |
| CYL-2 National Network (R3) | 60 s | 50 s | −10 s (flagship, keeps the longest slot) |
| CYL-3 Advanced Manufacturing | 24 s | 35 s | +11 s |
| CYL-4 Design & Estimating | 30 s | 35 s | +5 s |
| CYL-5 Delivery & Installed Services | 3 × 5 s concepts | 40 s | new build |
| CYL-6 People & Expertise | 12.4 s | 32 s | +19.6 s |
| CYL-7 Digital Solutions | 22 s | 32 s | +10 s |
| Transitions ×9 | | 36 s | cylinder-size transitions needed |
| **Total** | | **320 s = 5:20** | |

## Expo Halo (10752×384): loop 2:40, plays twice per cylinder loop (5:20)
Order: Logo · HALO-1 · HALO-2 · (restart). Halo restarts together with the cylinder every 5:20.

| Item | Now | Plan | Change |
|---|---|---|---|
| Logo slide ×1 (×2 per 5:20) | none yet | 10 s | build Halo size, seamless wrap |
| HALO-1 Fleet Loop | 60 s | 68 s | +8 s |
| HALO-2 Stat Conveyor | 40 s | 70 s | +30 s |
| Transitions ×3 | | 12 s | |
| **Total** | | **160 s = 2:40 (5:20 for two passes)** | |

## Room to move
- 6:00 ceiling: hallway +39 s, cylinder +40 s (about 4–5 s more per theme, or a third cylinder logo slide +14 s).
- 5:00 floor: hallway −21 s, cylinder −20 s (e.g. sponsors once in the hallway gives 4:30, too short without longer themes).

## Idea to keep in mind: National Network as the expo "hub" (Ian, 17 Dec, not decided)
Ian: the National Network piece (CYL-2) could in theory be the transition that connects the other expo themes. For example: zoom into a BFS headquarters location → into Digital Solutions (CYL-7); after that theme, zoom back out to the map, maybe look at Florida, then zoom into Advanced Manufacturing (CYL-3).

Feasible (Agent B):
- CYL-2 is already built as a map rig with camera zooms (Figma R3 330:49; the 2.5D Remotion render v007 drives the same moves in code). It can be cut into short segments: "map → zoom into location X" and "theme → back out to map".
- Each joined theme then needs a matching hand-off frame at its start and end: the zoom ends on a shape or colour (e.g. the location marker growing to fill the screen, or a navy/Builder Blue fill) that the theme's first frame starts from, and the theme ends on the same so the map can pull back out. Most themes would need a new opening and closing of about 1–2 s.
- Stitching is done in one Remotion composition per screen (map segments + theme clips in sequence), or by building the segments in Figma and joining them in the edit. Both keep the cylinder's seamless wrap if the map segments are built at the full 4606 wrap.
- Needs from BFS: the real locations (HQ, Florida, plant sites); CYL-2 is already "Awaiting Assets" for these.
- Timing: the map segments replace the 4 s transitions on the joined themes (about 4–6 s each), and CYL-2's own slot shrinks because part of it is spread across the loop. The cylinder loop stays about 5:20.
