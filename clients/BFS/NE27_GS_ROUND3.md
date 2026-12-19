# BFSNE27GS round 3: Bumper 1 versions + SoftShapes variations (Agent B, 18 Dec 2026)

## Ian's review of round 2 (18 Dec, logged as decision 20261218T235436Z-B)
- Bumper 1 (S21 Takeover) is the closest; the others have good elements and directions.
- **V2:** lines and movement cross each other instead of all stopping in the middle; remove the grey at the 1 second mark; after the green transition, more colours do the same thing (no whole green screen).
- **V3:** include elements of Bumper 2. **V4:** elements of Bumper 3. **V5:** elements of Bumper 5.
- Backplates: SoftShapes (S27) is the best; make 5 more variations.

## Logo bumper 1 versions (16 s: 7 s intro, then an exact 9 s hold loop)
V3-V5 are built on V2, so they carry Ian's V2 fixes too. Shared kit: `mograph/lib/gs_takeover.jsx`.

| Version | Shot | What changed |
|---|---|---|
| V2 | S31 R3Bump1V2_Crossing | Streaks shoot all the way across both ways, plus vertical streaks. The colour lanes come from alternate sides, run past the middle and interlock, then sweep the full width. A navy wipe crosses (top half from the left, bottom from the right). The Graphite swipe crosses the same way, with lines and bars running both ways. Green squares take over and Builder Blue, Accent, Digital Blue, then Navy / Limestone / a touch of Red follow right behind on part of the cells, so it ends as a mosaic and is never a whole green field. The grey at about 1-2 s was round 2's Graphite zoom panels; Graphite now only appears in the swipe. In the hold, the rail bars cross the full width behind the card. |
| V3 | S32 R3Bump1V3_BlockBeat | + Bumper 2: the beat-cut block grid (cuts every 0.25 s; the top row sweeps left to right, the bottom row right to left) with the huge type racing both ways over it. The grid flies past the camera into the zoom. The hold has the settled blocks on 1 + 5 with the type crawling behind. |
| V4 | S33 R3Bump1V4_Warp | + Bumper 3: the lanes carry on off the far side and reveal the real 3D warp flight in place of the 2D zoom. The swipe and squares cover the brake, and in the hold the flight keeps cruising behind the panels. |
| V5 | S34 R3Bump1V5_KineticType | + Bumper 5: BUILT / FOR / HOW / YOU / BUILD slam onto the screen pairs on colour cuts over the lanes. BUILDERS FIRSTSOURCE races across the Graphite swipe (solid one way, outline the other). The hold has outline type crawling on 1 + 5 behind colour tabs. |

## SoftShapes variations (24 s exact loops, calm, centre card freezable)
S27 is V1. Shared kit: `mograph/lib/gs_soft.jsx` (S27's shape conveyors, generalised).

| Version | Shot | What it does |
|---|---|---|
| V2 | S35 R3Plate2V2_GraphiteHaze | Graphite at the outer edges into navy; blue shapes and a small Safety Green tab drift inward. |
| V3 | S36 R3Plate2V3_Rise | The shapes rise slowly instead of drifting inward, over Builder Blue at the bottom fading to navy. |
| V4 | S37 R3Plate2V4_DeepFocus | Navy and blue shapes on Builder Blue on four depths. The focus pulls slowly between near and far once per loop, and a very soft layer passes in front. |
| V5 | S38 R3Plate2V5_Outlines | Mostly offset rounded outlines with square nodes and a few soft fills, for a lighter, linear look. |
| V6 | S39 R3Plate2V6_Tide | Soft Accent and Digital Blue tides roll inward under One Dot squircles and thin accent bars. |

Previews only (Drive `04_wip_previews/round3`). Nothing goes to Frame.io until Ian confirms.
