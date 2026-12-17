# NE27 hallway sponsor logos: size spec (H5)

Set 16 Dec 2026 from Ian's H5 board note: strict, rigid logo sizes by tier; logos must be readable; Bronze and Outside Booth smallest, Gold and Silver medium, Platinum larger, Diamond extra large. First used in `[B] S61_H5_Sponsors_TierGrid_R9` (page NE27 Hallway Combined). Border layout examples: S62 (blueprint ruler), S63 (roofline), S64 (light sweep).

All numbers are on the 4032×1024 build canvas (the master renders at 3×, 12096×3072). A logo slot is a fixed box; each logo is scaled to fit inside it, centred, never stretched.

| Class | Tiers | Slot (w×h) | Render size (3×) | Gap x / y | Max per scene, West | Max per scene, South |
|---|---|---|---|---|---|---|
| XL | Diamond | 640×300 | 1920×900 | 96 / 60 | 3 (one row, above the door line) | 2 |
| L | Platinum | 480×190 | 1440×570 | 64 / 44 | 6 | 4 |
| M | Gold, Silver | 330×120 | 990×360 | 48 / 40 | 16 | 8 |
| S | Bronze, Outside Booth | 240×84 | 720×252 | 36 / 30 | 31 | 24 |

Rules
1. **Same size on both faces.** The South face (4800 wide in the master) fits fewer logos, so it gets more scenes per tier. The tier word holds until the face with more scenes finishes. Ian will ask for the faces to be split into separate timings near completion.
2. **Optical size.** A logo is scaled to the largest size that fits its slot, capped so its area is at most 60% of the slot. That stops square logos (seals, badges) looking heavier than wide wordmarks.
3. **Logo area:** West x 160–2272, South (face-local) x 110–1490, from y 380 (West) / 330 (South) to y 990, or to 30–40 px above a bottom border when a layout has one. A border costs capacity, mostly on South.
4. **Doors:** no logo slot overlaps a door cutout plus 40 px (West x 1138–1622, South face-local x 682–1163, from y 728). Rows that reach the door line split into a left and a right group. Borders and other moving decoration may pass through the door zone.
5. **Rows:** each scene uses the fewest rows that fit, counts are balanced between rows, and each row (or each side of a door) is centred.
6. **Scenes per tier** are balanced (7 Diamond logos on West = 3 + 2 + 2, not 3 + 3 + 1).
7. **Stand-ins:** a sponsor without a usable logo file is shown as its name in Montserrat SemiBold at a fixed size per class (XL 60, L 44, M 32, S 24 px), wrapped inside the slot. Replace with the real logo in the same slot.
8. **Tier words** are Brother 1816 Bold vector outlines in Builder Blue #021F94 (`scripts/bfs/glyphsvg.mjs`). The brand PDFs have no Bold V or Z: the V (SILVER) and Z (BRONZE) are drawn to match Bold A/E stroke weights. Swap them when BFS sends the font files.
9. Background behind logos stays white. Colour comes from borders (bottom band, corner accent), not from behind the logos.
