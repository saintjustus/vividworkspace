# NE27 hallway sponsor logos: size spec (H5)

Set 16 Dec 2026 from Ian's H5 board note: strict, rigid logo sizes by tier; logos must be readable; Bronze and Outside Booth smallest, Gold and Silver medium, Platinum larger, Diamond extra large. First used in `[B] S61_H5_Sponsors_TierGrid_R9` (page NE27 Hallway Combined). Border layout examples: S62 (blueprint ruler), S63 (roofline), S64 (light sweep). **Revised 17 Dec (Ian): no logos beside the doors; the bottom strip is for the banner.** Current frame: `[B] S65_HALL-5_Sponsors_BannerCycle_R10`, with the banner changing at each tier.

All numbers are on the 4032×1024 build canvas (the master renders at 3×, 12096×3072). A logo slot is a fixed box; each logo is scaled to fit inside it, centred, never stretched.

| Class | Tiers | Slot (w×h) | Render size (3×) | Gap x / y | Max per scene, West | Max per scene, South |
|---|---|---|---|---|---|---|
| XL | Diamond | 640×300 | 1920×900 | 96 / 60 | 3 (3 × 1 row) | 2 (2 × 1) |
| L | Platinum | 480×190 | 1440×570 | 64 / 44 | 4 (4 × 1) | 4 (2 × 2) |
| M | Gold, Silver | 330×120 | 990×360 | 48 / 40 | 10 (5 × 2) | 6 (3 × 2) |
| S | Bronze, Outside Booth | 240×84 | 720×252 | 36 / 30 | 21 (7 × 3) | 20 (5 × 4) |

With the current sponsor list that gives West 3 + 2 + 1 + 2 + 2 + 1 = 11 scenes and South 4 + 2 + 2 + 3 + 2 + 1 = 14 scenes (Diamond, Platinum, Gold, Silver, Bronze, Outside Booth), 70 s at the S65 timings. (The 16 Dec caps, which allowed logos beside the doors, were 3/6/16/31 West and 2/4/8/24 South.)

Rules
1. **Same size on both faces.** The South face (4800 wide in the master) fits fewer logos, so it gets more scenes per tier. The tier word holds until the face with more scenes finishes. Ian will ask for the faces to be split into separate timings near completion.
2. **Optical size.** A logo is scaled to the largest size that fits its slot, capped so its area is at most 60% of the slot. That stops square logos (seals, badges) looking heavier than wide wordmarks.
3. **Logo area:** West x 160–2272, South (face-local) x 110–1490, from y 380 (West) / 300 (South) to **y 728** (door top 768 minus 40). Nothing below that line across the whole width: the bottom strip (y 728–1024, beside and over the doors) belongs to the banner.
4. **Doors:** no logos beside or over the doors (Ian, 17 Dec). Door cutouts: West x 1178–1582, South face-local x 722–1123, y 768–1024. The banner may run through the door zone.
5. **Rows:** each scene uses the fewest rows that fit, counts are balanced between rows, each row is centred, and the block is centred vertically in the logo area.
6. **Scenes per tier** are balanced (7 Diamond logos on West = 3 + 2 + 2, not 3 + 3 + 1).
7. **Stand-ins:** a sponsor without a usable logo file is shown as its name in Montserrat SemiBold at a fixed size per class (XL 60, L 44, M 32, S 24 px), wrapped inside the slot. Replace with the real logo in the same slot.
8. **Tier words** are Brother 1816 Bold vector outlines in Builder Blue #021F94 (`scripts/bfs/glyphsvg.mjs`). The brand PDFs have no Bold V or Z: the V (SILVER) and Z (BRONZE) are drawn to match Bold A/E stroke weights. Swap them when BFS sends the font files.
9. Background behind logos stays white. Colour comes from borders (bottom band, corner accent), not from behind the logos.
10. **Banners** (S65): ruler band + top-left bracket (Diamond, Silver), roofline + top-right lumber (Platinum, Bronze), light-sweep band + top-right dot field (Gold, Outside Booth), crossfading at the tier changes. Tier words move 70 px left (South 110 px for the light-sweep tiers) to clear the top-right corner pieces; South OUTSIDE BOOTH is scaled to 93% to clear the header.

## Update 17 Dec 2026 (Agent B): new sponsor list and logos
- **Reference list is now `Sponsorship Logos/NE 27_Sponsor_Logo_List-12.16.2026.xlsx` only.** It holds all 157 companies of the 12.7 list (same tiers) plus 4 new ones, 161 total. The 12.7 sheet was removed on Ian's instruction (Drive trash, recoverable for 30 days).
- **New sponsors:**
  - The Forest City Trading Group (FCTG), Gold.
  - All Weather Woods / Humboldt Sawmill, Bronze.
  - Wurth Timberline Fasteners, Bronze.
  - SureSill, Ltd., Bronze.
- **New logo files** (17 Dec): `SureSill.ai`, `Wurth Industry Stacked CMYK.ai`.
  - ❗ **No logo file yet** for FCTG or Humboldt Sawmill / All Weather Woods.
  - ❗ The Wurth file says "Wurth Industry", but the list says Wurth Timberline Fasteners: check it's the right logo.
- **The new sheet adds a client tier summary** (columns K–M): Sponsor Level / Count / Logo Size.

  | Tier | Count | Logo size |
  |---|---|---|
  | Diamond | 19 | X-Large |
  | Platinum | 13 | Large |
  | Gold | 16 | Medium |
  | Silver | 21 | Small |
  | Bronze | 81 | X-Small |
  | Outside Booth | 11 | X-Small |
  | **Total** | **161** | |

  The size names are the client's. They match the "each tier a step smaller" rule in this spec; pixel sizes still come from the table above.
- **EPS/AI logos can be read now on DESKTOP-0KMSU9O:**
  - PyMuPDF (`MotionPipeline/tools/pdf-venv`) renders AI.
  - Ghostscript 10.08.1 (`MotionPipeline/tools/ghostscript-10.08.1/bin/gswin64c.exe`) renders EPS.
  - Tested on SureSill, Wurth and AMSCO. Some AI artboards carry a white background that has to be removed for transparent use.
  - Isaiah's agent is working out the proper extraction today, so the conversion of all 109 files is his. Don't duplicate it.

## EPS/AI conversion (17 Dec 2026, Agent B, Ian's go)
- 111 EPS/AI files in `Sponsorship Logos/Logo Files` converted with Ghostscript (EPS → PDF, EPSCrop) + PyMuPDF (crop to artwork, SVG with text as paths, 1600 px transparent PNG). Script: `scripts/logos/logo_convert.py`; contact sheet `scripts/logos/logo_sheet.py`. No new software was installed: Ghostscript and PyMuPDF were already on the render PC (see that machine's local notes). Inkscape is not needed.
- Output: Drive `Sponsorship Logos/Converted from EPS-AI (SVG + PNG)/` (SVG/, PNG/, `_Contact sheet (all 111).png`). 106 converted.
- 5 `.ai` files were saved without PDF content: **Culpeper, Delaney Hardware, Momnt, Quikrete, CNC Cabinetry**. **Resolved 18 Dec (Agent B):** the artwork is still inside them (Zstandard-compressed Illustrator data). `scripts/logos/ai_private_convert.py` decompresses it with Python 3.14's built-in zstd and converts the vector paths to SVG + 1600 px transparent PNG. All 5 are now in the Drive converted folder (SVG/, PNG/), so **111 of 111 are converted**. Checked visually on a contact sheet. Not in `_Contact sheet (all 111).png` yet. The script handles flat vector logos only (no text objects, gradients or placed images; it warns if it finds them).
- **Redone 18 Dec (Agent A, Isaiah's go):** all 111 SVGs and PNGs and the contact sheet on Drive are now made with `scripts/ai2svg.py`. The 17 Dec set (`_replaced 2026-12-18/`) was deleted from Drive on 18 Dec on Isaiah's OK, after the recheck below. What changed visibly:
  - **ECMD** has its globe back and **ClarkDietrich** the left of its emblem (the old crop ignored gradient areas).
  - **Momnt** is teal/coral, as in the preview Illustrator saved inside the file; the earlier navy/pink was a colour conversion error.
  - If any of these three is already placed in Figma, swap it. The other 108 look the same; their crop is slightly tighter.
- **Colours checked 18 Dec (Agent A):** for the 106 logos with normal content, the SVG colours match Adobe's own conversion (US Web Coated SWOP v2 to sRGB) of the CMYK, spot and RGB values in the originals, within 2 of 255. Don't judge colour by the preview Illustrator saves in a file: those are off by up to 50. Pure K black comes out as `#231f20`, as in Illustrator, not `#000000`.
- **In Figma:** all 111 are on page "NE27 Sponsor Logos (import check)", frame `[A] NE27 Sponsor Logos`. Stored colours are identical to the SVGs on all 111.
- **Rechecked 18 Dec (Agent A):** all 111 `.ai`/`.eps` originals convert; a fresh conversion gives byte-identical files to the ones on Drive. 106 match a direct 3200 px render of the original (edge pixels only); the 5 without PDF content match the 17 Dec conversion in shape.
- **Cornerstone Building Brands:** the client's EPS cuts the top and bottom tips of the hexagon flat at the page edge (about 1% of the height each). Our SVG matches that, but the full tips are still in the vector, outside the viewBox (in Figma: turn off "Clip content").
- No logo is in the set twice. Two client files hold two versions side by side: Adami (stacked + horizontal) and Liquidity Services (colour + reversed).
- Bitmap parts in the client's own EPS (300 dpi, from Illustrator): the shadow in **USG** is 593 px wide, about 43% of the logo, so it softens above roughly 1,400 px logo width; **ClarkDietrich** has two small ones, fine to roughly 2,400 px.
- Watch-outs: Norske is a reverse (white) logo, so it needs a dark card. LS Liquidity Services and Adami S/A each hold two lockups in one file, so crop to one before use.
- S67 HALL-5 West: 33 of the 34 stand-ins now have a real file; only Culpeper (Diamond 7) is still missing. (18 Dec: Culpeper now converted too, so all 34 have a file; not yet placed in Figma.)

## All 161 sponsors placed (18 Dec 2026, Agent B): `[B] S95_HALL-5_Sponsors_AllTiers_West_R13` (701:4491)
- **Check against the 12.16 xlsx:** 161 rows, 161 slots on S95, each in its own tier, none missing, none extra (scripted cross-check of names and tiers). S67/S90 had only 80 of the 161.
- **Sponsor → file map:** `clients/BFS/ne27_sponsor_logo_map.json` (hand-checked; all 159 files in `Logo Files` used once). EPS/AI come from `Converted from EPS-AI (SVG + PNG)/PNG` (Isaiah's ai2svg set of 18 Dec, so ECMD, ClarkDietrich and Momnt are the fixed versions).
- **No file yet (name stand-ins):** The Forest City Trading Group (FCTG), Gold; All Weather Woods / Humboldt Sawmill, Bronze.
- **Layout (Ian 18 Dec):** header and tier words at 60%, rule at y 230, logo area x 160–2272, y 262–728. No Diamond cards or sheen. Slots: Diamond 380×170 (2 slides, 5 per row), Platinum 340×115 (5/4/4), Gold 300×100 (6/5/5), Silver 260×88 (7/7/7), Bronze 205×66 (2 slides, 9/8/8/8/8 and 8×5), Outside Booth 205×66 (6/5). Optical cap 60% of slot area kept. 60 s: Diamond 1.2–16.6, Platinum 16.8–23.8, Gold 24.0–31.0, Silver 31.2–38.2, Bronze 38.4–52.0, Outside Booth 52.2–59.6.
- **File fixes made for placement:** Huber, Top Notch and VELUX SVGs re-rendered in Chrome (MuPDF dropped their CSS/text); Adami cropped to the horizontal lockup; Liquidity Services cropped to the colour lockup; Hyundai SVG re-rendered larger; white backgrounds of opaque files made transparent.
- **Still low resolution:** Frameport (PNG is 120 px; it is upscaled 1.6× at the 3× render). Ask BFS for a vector or larger file.
- **Small on screen because of their shape** (tall or thin marks in a wide slot): Sierra Pacific, The French Steel Company (light grey), KING OF FREIGHT, Union Pacific, Dakeryn, Daltile.
- **Optical sizing (Ian 18 Dec):** logos that read light (thin, tall, or pale) are grown toward the median visual weight of their tier (area × √ink coverage), capped at 1.8×, at 118% of slot width and 122–145% of slot height, and never above the tier median. Rows are spaced with equal gaps. 59 logos grew on the left wall (e.g. Sierra Pacific 1.4×, French Steel 1.4×, DAP 1.29×, Union Pacific 1.32×).
- **Right (South) wall, 1600 px build width:** same 161 sponsors, same 8 slides and timings, header/rule/tier words fitted to x 110–1490. Slots: Diamond 253×113 (4/3/3 and 3/3/3), Platinum 246×83 (5/4/4), Gold 225×75 (4×4), Silver 195×66 (6/5/5/5), Bronze 171×55 (7×6 twice), Outside Booth 171×55 (6/5). That is 67–84% of the left-wall sizes; Bronze logos are about 510 LED px wide at the 3× render.

- **Confirmed 18 Dec (Ian):** tier word centred on each wall (right wall header and tier words at 80% / 78% so they clear each other), full-colour BFS logo top right (the hallway logo vectors with the wordmark recoloured navy #00205B, as in `logo_std.svg`; 321×80 left, 225×56 right). Clip HALL-5 Sponsor Recognition v002 live on f.io/nkwgvkGc.

## New logo files placed (23 Dec 2026, Agent B, Ian's ask)
- BFS sent `FCTG LOGO.ai`, `AllweatherWood_LogoRedraw.eps` and a vector `frameport_tree.ai` (Drive `Sponsorship Logos/Logo Files`; Ian's upload also left a copy in `transfer (4)/`, byte-identical). Converted with `scripts/ai2svg.py --crop --png` (no warnings); SVG + 1600 px PNG added to `Converted from EPS-AI (SVG + PNG)/`. Map updated.
- Placed in the latest sponsor frames on page Round 6 12/23 Review for Ian: `[A] R6 · HALL-5 · Sponsor Recognition` (912:19849, West and South) and `[A] R6 · GS-Dinner · Sponsor Dinner Loop` (912:51688). FCTG and All Weather replace the outlined name stand-ins (same slot centre, same opacity/position keyframes, sized to the median logo area of their scene; old stand-ins hidden, not deleted). Frameport keeps its size; only the image changed (the 120 px PNG becomes the 1600 px vector render).
- Checks: preflight READY on both (0 BLOCK; WARNs are image fills only, 161 per wall); no name stand-ins left; no logo is upscaled at its render size (hallway 3×, GS 1×); no logo sits below the door line (y 728) at rest; no duplicates.
- **28 Dec: Würth answered.** Tait confirmed on 22 Dec that the "Würth Industry" logo must be swapped for `TimberlineLogo.eps`. Downloaded on Ian's OK, filed in Drive (`Logo Files`, SVG and PNG converted) and placed on 912:19849 (West 106×108, South 82×84) and 912:51688 (107×109): square badge, 60% slot-area cap, keyframes kept, last Bronze row re-spaced to equal gaps on the hallway. No sponsor email newer than 22 Dec. 161 of 161 names and tiers match the 12.16 list on both walls.
- **28 Dec (Ian): the last slide's heading is OUTDOOR SPONSORS for now**, on both walls of 912:19849 (West 1146:2, 930 px wide; South 1146:13, 566 px wide; Brother 1816 Bold, #021F94, same keyframes as the old word). The OUTSIDE BOOTH words (912:20303, 912:20736) stay hidden, not deleted. Not changed on the GS dinner loop (912:51688), which still has no heading there. BFS still to confirm the wording.
- Still open: final wording of that heading (BFS). S107 and S95 not updated (the R6 frame supersedes S107).
