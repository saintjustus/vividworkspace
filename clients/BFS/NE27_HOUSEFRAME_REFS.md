# NE27 house-frame piece (H1 Evolving Capabilities + C3 Advanced Manufacturing): blueprint references

Ian, 16 Dec 2026: build one combined house-frame piece for the hallway first, then copy it to the cylinder. The frames must be accurate, and the "schematic/blueprint" must look legitimate, because the whole audience works in this field. The client says our A-frame roofs read as scissor trusses. Ian picks references before anything is built.

## Style reference (Ian's example, "Center ridge trussed enclosure / scissor truss" sheet)
Take the **look** from it:
- Black monoline drawing on white. Members are drawn as **double lines** (true lumber thickness), not single strokes.
- Thin dimension lines with extension lines and small filled arrowheads. Values sit centred above the line. Overall height is on the right.
- Thin leaders with small arrowheads. Labels are ALL CAPS in a condensed CAD sans.
- Each drawing has an underlined, larger caps title centred below it. The panels are separated by rules inside a sheet border, with a boxed tag top-left.

Don't take its **content**. It reads as AI-generated:
- Misspellings: "ENGINEERINGET LAYOUT", "CHONNECTION SOURDS".
- The "SCISSOR TRUSS" has a flat bottom chord, so it is not a scissor.
- Members are aluminium tube, not lumber.
- Pitch is given in degrees ("20° STD"); wood trusses use x/12.

An industry audience would catch all of these.

## Real notation to use (from the real drawings below)
- Dimensions in **feet-inches-sixteenths**: MiTek writes `6-00-06`, Alpine writes `6'0"5`.
- Dimension strings run across the top (panel points, cumulative) and the bottom (bottom-chord panels, cumulative), plus an overall span.
- A pitch triangle (`6` over `12`). Joint letters (A, B, C…). Plate callouts at joints (`5X5`, `4X8`, `2.5X4`).
- Heel height, bearings marked at each end, overhang and cantilever.
- Wall panels: stud spacing `1-04-00` (16" o.c.). Opening rough-opening dimensions, header callouts (e.g. `(2) 1-3/4x9-1/4 LSL`), top and bottom dimension strings, panel label.

## Options sent to Ian (reference only, not for use in deliverables)
| Code | What | Source |
|---|---|---|
| H-A | MiTek wall-panel "Elevation Report" (real component-manufacturer shop drawing) | greenrpanel.com/component-drawings (Show Low job), also /wall-panel-systems-self-builder (Lancaster) |
| H-B | Dimensioned 2D framing elevation (window, door, headers, plates) | Medeek Wall plugin, design.medeek.com/resources/images/wall_su349_800.jpg |
| H-C | Building section: truss on double top plate, stud wall, floor, foundation | IntechOpen, "Structural Design of a Typical American Wood-Framed Single-Family Home", intechopen.com/chapters/67068 (fig. 2) |
| R-A | Alpine (ITW) truss design drawing, 38' span 6/12, plates and dimension strings | alpineitw.com/important-check-points-for-a-truss-design-drawing-tdd/ |
| R-B | Truss web patterns with real span ranges (King Post, Queen, Fink W, Howe K, Fan…) | Medeek Truss plugin manual, design.medeek.com/support/trusspluginmanual/commontruss.html |
| R-C | Labelled common truss (heel, bearing, panel point, span, overhang, cantilever, butt cut) | same Medeek page (truss_terms.gif) |

Also found (not shown): the MiTek "Reading a MiTek Engineering Drawing" guide (selecttrusses.com/information), which is low-res and shows a cathedral (real scissor-type) truss. Also a Simpson Strong-Tie truss placement plan, and Green-R-Panel truss placement diagrams.

## Recommendation
Draw the piece as a real component-manufacturer drawing set, which is what BFS produces:
- A **wall panel elevation** (H-A notation, simplified to H-B clarity so it reads on the LED wall).
- A **truss design drawing** (R-A): Fink (W) or Howe web from R-B. Flat bottom chord, 6/12 pitch.
- Both drawn in Ian's example's line style.
- H-C ties them together: the truss lands on the wall's double top plate.

Status: waiting on Ian's picks. Door cutouts for the hallway version are in NE27_LED_PLAN.md §1a.

## Ian's picks and brief for the scenes (16 Dec 2026)
- **Drawing style: H-B** (dimensioned 2D framing elevation) for both the house (wall framing) and the roof. The roof is a **scissor truss** drawn in the same H-B style.
- **Deliverable:** 3 scene examples, 20–30 s each, hallway first (4032×1024, door cutouts per NE27_LED_PLAN §1a); the cylinder copy comes later.
- **3D space, not left-to-right pans.** Built as **2.5D in Figma**: scale, parallax and blur on named far/mid/near layers. It is planned for a later handoff to the 2.5D Remotion renderer (render/25d, as Mission Control S04), so keep one named layer per depth plane.
- **No picture assets yet:** 2–3 image/video placeholder boxes per scene (IMG_/VID_), in **Hulu-style borders** (draw on, chase, lead the exit).
- **Hero:** only **one full-face hero, at the end**. Before that, the placeholders are **"half-heroes"**: big, but not full screen, so the house build stays visible.
- **The houses are drawn in / built up** on screen.
- **Headlines: both, "H1 then C3"** (H1 AS THE WAY YOU BUILD EVOLVES, SO DO WE. first, then C3 MORE PRECISION. LESS WORK ON SITE. at the end). The option text Ian picked said the reverse order, so the order is flagged to him and is easy to swap.
- **Colour: varies across the 3 scenes:** Navy lines on Limestone (paper), white + Digital Blue lines on Dark Navy (blueprint), and one mixed.
- Note: YES_NO N6 (no self-drawing blueprints in graphic-only work) is overridden here by Ian's direct request.

## Built scenes (16 Dec 2026)
All on page NE27 Hallway Combined, column at x 31200 (A at y 0, B at y 1300, C at y 2600), 4032×1024, 24 s, West_Face + South_Face. Preflight v2 READY on all three (0 BLOCK; WARN is animated layer blur only). Door check: no text in the door zones at rest, and the camera holds in C are framed so held drawing text stays clear of the West door. Previews (Figma export_video, not renders) and contact sheets are in the local `MotionPipeline/contact_sheets/NE27_HouseFrame_S54-S56`.

| Frame | Colour | Flow |
|---|---|---|
| `[B] S54_H1C3_HouseFrame_A_DrawingSet` | Paper: Navy lines on Limestone | Sheet + title block draw on → wall framing and scissor truss draw in → dims and labels → H1 on South → VID_01 half-hero (West) and IMG_01 (South) → camera dives through the window into a MiTek-style T-01 truss design sheet → VID_02 half-hero → full-face hero opens from the corner → C3 |
| `[B] S55_H1C3_HouseFrame_B_AssemblyInDepth` | Blueprint: white + Digital Blue on Dark Navy | Framing members fly in from depth in build order (plates, studs, openings, headers, top plates, chords, webs), then plates, dims and labels draw on → H1 → half-heroes enter from deep with blur → camera pushes through the wall into a row of 7 scissor trusses at 24" o.c. receding to a vanishing point (rails drawn), dolly through, near trusses fade as they pass → VID_02 → hero → C3 |
| `[B] S56_H1C3_HouseFrame_C_SheetToDetail` | Mixed: Limestone sheet on Dark Navy | Sheet with elevation + T-01 profile draws in → H1 → detail bubbles 1 and 2 → camera moves to bubble 1 while South opens "DETAIL 1 — WINDOW HEADER" (blueprint panel, (2) 1-3/4x9-1/4 LSL, VID_01 box) → bubble 2 with "DETAIL 2 — SCISSOR HEEL @ BEARING" (5X8 plate, 0-05-08 heel, IMG_01 box) → camera dives through the door opening, which fills with the hero → C3 |

### 2.5D handoff notes (for the Remotion renderer later)
- One named group per depth plane: `W_/S_Z0_Far_*` (grid / sheet), `W_Z1_Mid_*` (house elevation, truss detail, truss row, sheet), `W_/S_Z2_Near_*` (half-hero placeholders and detail panels), `W_/S_Z3_Hero_*`, `W_/S_Z4_Text_*`. Placeholder names end `_VID_##_PLACEHOLDER` / `_IMG_##_PLACEHOLDER` for asset swap.
- Camera moves are SCALE_XY + TRANSLATION on the plane groups, with a fixed point (T = (s−1)(c−p)); far planes move less than mid (parallax). In Remotion these become a real camera z-move with the planes at different depths, and the truss row in B becomes real 3D instances.
- Layer blur on half-hero entries stands in for depth of field.
- The build kit (house, scissor truss, dims, Hulu half-hero, hero, headlines) is stored in the file as shared plugin data `vivid.hf/lib`, so more scenes or the cylinder copy reuse the same drawing.

### Open points for Ian
- Headline order: H1 first, C3 last (easy to swap).
- C3 line 1 is in Brother 1816 **Regular**: the glyph kit has no Medium C and P.
- Placeholder boxes inside C's detail panels are smaller (510×287) than the half-heroes in A and B.

## Confirmed (16 Dec 2026, Ian)
- **H1:** `[B] S54_H1C3_HouseFrame_A_DrawingSet` as built ("the all white"). Tracker clip H1 Evolving Capabilities v004 (f.io/WoNCNsim).
- **C3:** the blueprint scene (S55) rebuilt for the expo cylinder as `[B] S08_C3_HouseFrame_BlueprintAssembly` (page NE27 Expo Cylinder, x 18609, 2303×864 built, 4606×1728 rendered, 24 s). Tracker clip C3 Advanced Manufacturing v003 (f.io/H6NHKvDV).
  - Seamless wrap: vertical grid every 47 px (2303 = 49 × 47) and static; horizontal grid lines run past both edges; truss-row vanishing point on the centre line; hero Hulu border top and bottom only.
  - C3 headline only (Ian's pick), drawn twice half a turn apart (x 110 and 1261.5, scale 0.78) so it reads from any side of the cylinder.
  - Same flow as S55: framing assembles in depth, half-heroes (VID_01 from 3.2 s, IMG_01 from 4.4 s), push through the wall into the 7-truss row, VID_02, then the full-face hero.
  - Preflight v2 READY (0 BLOCK, 4 WARN: animated layer blur).
