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
