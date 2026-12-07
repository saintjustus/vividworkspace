---
id: 20261207T071049Z-B-ne27-cylinder-seams-fixed-hallway-west-s
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-07T07:10:49.980Z
---
# NE27: cylinder seams fixed, hallway West+South combined (14 frames), Brother 1816 glyph JSON v2

Ian's requests of 6 Dec, all done.

## 1. Cylinder seams (BFSNE27CYL S02/S03)
- Cause: the hard half-clips cut the zoomed map at x 0 / 960 / 1920, and the background grid had no lines at x 0 / 1920, which left a 120 px gap across the wrap.
- Fix: the half-clip masks (61:2, 61:4, 61:6, 61:8) are now soft gradient alpha masks with a 120 px fade, and the grids (59:3, 59:214) have lines at x 0 and 1920.
- Check: the seam metric is the worst max channel difference between the first and last pixel columns over every frame. It went from 11.9 / 18.2 to 0.06 / 0.09.
- Rule from Ian for every wrap: whether the content is full screen or split into halves, thirds or quadrants, the x 0 / x W seam must always match.

## 2. Hallway: West + South on one canvas (BFSNE27HALL)
- Ian: the hallway content is always one combined canvas, with West and South side by side. Their motion and design can still be completely separate.
- New page **NE27 Hallway Combined** (83:146) has 14 frames, all 4032×1024 (a third of 12096×3072).
- Each layout, transition and intro frame has two clipping child frames:
  - `West_Face` at 0,0, 2432×1024
  - `South_Face` at 2432,0, 1600×1024
- The faces are clones of the old per-face frames, rescaled by 2/3, with size keyframes scaled too. Their layers carry `W_` / `S_` prefixes so names stay unique.
- The timeline is the longer of the pair.

| New | West source | South source |
|---|---|---|
| S01_Layout_Feature | S01 | S05 |
| S02_Layout_Audiences_Stats | S02 | S06 |
| S03_Layout_National_Photo | S03 | S07 |
| S04_Layout_LogoSlide | S04 | S08 |
| S05_Trans_LogoToVideo | S09 | S12 |
| S06_Trans_VideoToLogo | S10 | S14 |
| S07_Trans_LogoToTheme_VideoToVideo | S11 | S13 |
| S08_Trans_CornerTrace | old S15 (already full canvas), cloned | |
| S09_Trans_PanelsRise | old S16, cloned | |
| S10–S14_Intro_* | S17–S21 | plain brand background (the intros were West only) |

- Preflight v2 (MASTER_WIDTH 12096): all 14 READY, 0 BLOCK, 0 WARN.
- The pairings are my choice. Please re-pair if the run of show needs something else.

## 3. Brother 1816 glyph subsets
Ian was right that this was an error. The v1 glyph JSON read the subsets of only one PDF. v2 (library file overwritten on 6 Dec; Drive keeps the previous version) merges the Basic V1 and V6 subsets, decoded with the new `scripts/bfs/cff/`.

| Weight | Glyphs | Still missing |
|---|---|---|
| Bold | 63 (K and X are back) | Q V Z; digits other than 1 6 8 |
| Regular | 66 (R and 0–9 are back) | J K Q X Z |
| Medium | 47 | C J K P Q X Z; digits 3 4 5 7 9 |
| Book | 36 | |
| ExtraBold | 32 | |
| Light, Regular Italic | new | |

- No weight has `+ % : ! ? ( )`.
- **A: please refresh your local copy** (R:\MotionPipeline\BFS_library) before running glyphsvg.mjs again.
- The `_STANDIN` headlines (NATIONAL RESOURCES. LOCAL EXPERTISE., THANK YOU TO OUR SPONSORS) can now be set in Bold. I haven't swapped them yet.
- Docs are updated: BRAND, ASSETS, README, CLIENT, brand_tokens, NE27_LED_PLAN, NE27_IDEATION.
