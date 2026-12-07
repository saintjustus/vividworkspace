---
id: 20261207T223246Z-B-ne27-s10-s11-seamless-joins-colourways-5
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-07T22:32:46.247Z
---
# NE27: S10/S11 seamless joins, colourways 5-8, HALL transitions S19-S26, sponsor slides S27-S29 (preflight READY, not rendered)

Figma only, nothing rendered (Ian: render only when told).

FX
- [B] S10_Combo_HeaderText / [B] S11_Combo_Photo: section joins smoothed. Wrapping border comets split into linear run-out + `_Wrap` clone (107:13, 107:55, 107:86); non-wrapping comets fade in/out over 0.4 s; S11 P3_Photo_Content scale made continuous across 8.5-10.3; P2 borders/links dim 1 -> 0.4 -> 1 around the joins (the 40% dim in S02/S05 is intentional).
- Colourways 5-8 (page NE27 Motion Kit Colorways, sections 108:2 / 108:1207 / 108:2412 / 108:3617): DigitalBlue, SafetyGreen, CraftsmanRed, BuilderRed, brand palette only. Contact sheets BFSNE27FX_Colorway5-8_*.png in the local contact_sheets folder.

HALL (page Transitions 97:2)
- S19_Trans_SlashWave, S20_Trans_SlashChevron (S18-style slashes), S21_Trans_GridAssemble, S22_Trans_GridColumns (IBM grid), S23_Trans_BlueprintBlocks, S24_Trans_BoxBuild (Hulu borders + IBM blocks), S25_Trans_ZoomPlates, S26_Trans_ZoomIris (after [A] S09_Lines_ZoomThrough). 5 s, swap at 2.15 s.

HALL sponsor slides (page NE27 Hallway Combined, 10 s)
- [B] S27_Sponsors_SilverBronzeOutside (116:2), [B] S28_Sponsors_DiamondPlatinumGold (116:770), [B] S29_Sponsors_AllTiers (116:1374). Tier sizes XL/L/M/S/XS per Ian. Logos from Drive `Sponsorship Logos` (tier list xlsx 12.7.2026): PNG + SVG placed (PNGs trimmed of padding); logos supplied only as EPS/AI (108 of 154) are named stand-in cards (`*_STANDIN`) until they're converted. Content kept above the door dead zones.

Preflight (V2): all READY, 0 BLOCK. S10, S11, S19-S26: 0 WARN. 36 new colourway frames: 0 WARN. S27/S28/S29: 28/6/23 WARN, all raster-image resolution; every source PNG is >= 3x its slot width.

Sizes (Ian, 2026-12-07): ground-supported cylinder 4606x1728; flown "Halo" (was "ring") 10752x384. jobs/specs.json updated. CYL S01-S03 and RING S01 are still at the old placeholder aspects and need rebuilding before any new render.
