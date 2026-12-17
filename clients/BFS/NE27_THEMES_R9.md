# NE27 theme examples, Round 9 (16 Dec 2026)

From Ian's 16 Dec Content Board notes and answers (Agent B). All frames on page **NE27 Hallway Combined**, column x 35700, 4032×1024 (renders 12096×3072). Built and previewed in Figma only; no renders.

| Frame | Theme | Idea | Status |
|---|---|---|---|
| `[B] S57_H3_Breadth_FlyThrough_R9` (507:5) | H3 | S53 slowed to 30 s; camera drifts a new way at each stage (pan, tilt, turn) inside `<face>_World_Camera`; S48 light-field depth layers; the flat timeline is replaced by a perspective "coaster" track (rails, moving ties, stage riders) | Preflight READY, needs review |
| `[B] S58_H4D_National_ConstellationToLocal` (528:3896) | H4 | A U.S. constellation of points (illustrative, not real locations) fades in; the camera flies into one red point, which opens into a local yard (West) and a local specialist (South); headline lands | Preflight READY, needs review |
| `[B] S59_H4E_National_StreamsToLocal` (530:2) | H4 | National sources (manufacturing, distribution, delivery fleet) stream light particles through depth into one local point; it becomes the local team (West) and your local yard (South) | Preflight READY, needs review |
| `[B] S60_H4F_National_RackFocusToLocal` (531:2) | H4 | Rack focus: national network sharp behind NATIONAL RESOURCES., then focus pulls to the local specialist in front for LOCAL EXPERTISE. | Preflight READY, needs review |
| `[B] S61_H5_Sponsors_TierGrid_R9` (512:5) | H5 | S37's layout with Brother 1816 Bold tier words and strict logo sizes (`NE27_SPONSOR_LOGO_SPEC.md`) | Preflight READY, needs review |
| `[B] S62_H5_Sponsors_Border_A_BlueprintRuler` (524:2) | H5 | Border example: ruler band at the bottom (ticks scroll, marker travels) + drawn bracket in the top-left corner | Preflight READY, needs review |
| `[B] S63_H5_Sponsors_Border_B_Roofline` (524:2376) | H5 | Border example: roofline of houses and buildings with a travelling light + stacked lumber bars top-right | Preflight READY, needs review |
| `[B] S64_H5_Sponsors_Border_C_LightSweep` (524:4760) | H5 | Border example: gradient band with a light sweep + light-field dot corner | Preflight READY, needs review |

Notes
- H4 builds reuse S48's light-field layers, header outlines and speech bubble. Photos are stand-ins (`_STANDIN`). The S58 map is a drawn outline with random points: it shows a national network, not BFS locations. If BFS wants real locations, we need their location list.
- H4 chip labels (MANUFACTURING, DISTRIBUTION, DELIVERY FLEET, YOUR LOCAL YARD) are Brother 1816 Bold outlines.
- Door cutouts: no held text or cards over a door in any of these frames. Moving particles, borders and light pass through.
- H5 South face fits fewer logos per scene; faces will be split into separate timings when Ian asks.

Remotion + three.js upgrade plan (Ian: H3 to be "spiced up" later)
- S57: rebuild the World_Camera as a real three.js camera on a spline (the waypoints in the Figma frame become the spline keys), cards as textured planes, the coaster track as a real 3D tube with ties, and the light field as an instanced point cloud with depth of field.
- S58: the constellation as a point cloud on a tilted plane; the fly-in as a true camera dolly with depth of field.
- S60: real depth of field instead of animated layer blur.
- Layer names were kept stable for the Phase 3 bridge.
