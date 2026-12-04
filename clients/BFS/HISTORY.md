# BFS: project history (every round and revision)

This condenses the full render archive, which held every iteration's masters and review copies, so those renders don't need to be kept. All dates are 2026. Visual record kept in the Drive library: a 4-frame sheet per iteration in `02_projects/iteration_frames/` (R0–R3 boards and contact sheets in `iteration_frames/R0-R3_exploration/`), storyboards in `02_projects/storyboards_and_stills/`, finals in `05_latest_renders/`, end frames in `02_projects/approved_style_frames/`. The full text history (README versions, Rev F notes, Option 4 status) is in `02_projects/docs/`.

**How the work was made:** code-driven 2D. Each spot was an SVG scene in JavaScript (`window.frame(t)`), captured frame by frame in headless Chrome (puppeteer-core), and encoded with ffmpeg by Python, which also produced the sweet-spot views and plate composites. Option 4 is Unreal 5.8 with a Python bake/finish kit. Source: `04_pipeline_source/` in the library (PIPELINE.md there; tested restore 4 Dec).

---

## A. `BFSNYSE26`: NYSE corner screen, "Built for How You Build" (3–10 Nov)
Every NYSE iteration was delivered as three files: MASTER 5900×3480 60 fps H.265, SweetSpot 1920×1080 and TimesSquare composite 2048×1536.

### Exploration rounds R0–R7 (3–8 Nov)
| Round | Iterations (file stems) | What it was | Outcome / feedback |
|---|---|---|---|
| R0 | ConceptA/B/C boards, pixel and angle maps | A 2D motion; B live footage + motion; C 3D crane parallax, an anamorphic "room inside the screen" | C became Option 4 |
| R0 | Concept stills: Measured Momentum, The Quiet Joint, Assembly Index, Red Relay, Type Under Pressure, Exact Fit | Still concepts with NYSE co-branding | Reference only |
| R1 | `BFS_Spot1_Navy`, `Spot2_Limestone`, `Spot3_Mosaic`, `Spot4_Red`, `Spot5_Graphite` | First five spots from client stills, one per brand colour field | Exploration |
| R2–R3 | `BFS_Spot6_TapeMeasure`, `7_Level`, `8_Scaffold`, `9_Pencil`, `10_Glove`, `11_Grain`, `12_Saw`, `13_Screw`, `14_Storyboard`; `ConceptC_Crane` | Spots from 8 tool stills; spot 14 from the client's hand-drawn storyboard (8 frames) | **No faux-3D, keep it 2D minimal; Limestone end card** |
| R4 | `BFS_N1_Gallery`, `N2_DriveOut`, `N3_Ticker`, `N4_Blueprint`, `N5_GreenLane` | New concepts; first use of the agency PSD cut-outs | Exploration |
| R5 | `BFS_X1_Switchback`, `X2_Conveyor` | Continuous pans that switch between faces; corridor-PSD card layout | Exploration |
| R6 | `BFS_Y1_ConveyorLong`, `Y2_BlueprintCrane` | X2's opening extended to 15 s; blueprint house + crane mosaic hero on the curve | Exploration |
| R7 | `BFS_Z`, `Z2`, `Z3`, **`Z4_SplitBuild`** | Boiled down to one split concept | Blue slogan box removed; logos on Face B; unique tiles; slogan on both faces; gentle fades; outcrops on bottom tiles → **Z4 = Option 1** |

### Option 1: Split Build (`BFS_Z4_SplitBuild`, final, QC pass)
Screen splits at x 2330. Face A navy: top card belt (wall, crane, worker, kitchen, factory) runs left to right while the slogan builds letter by letter. Face B Limestone: a blueprint house draws its plan lines (1.4–3.4 s), then the photo fills left to right (3.4–5.4 s); bottom card belt (nailer, truck, crew, forklift, warehouse forklift, fleet) runs right to left, each cut-out breaking its card. ~9.3 s gentle fade of all cards; 9.7–11.4 s slow wipe to white; end card with blueprint frame lines, the slogan rising in and holding to 15 s.

### Option 2: the client's pick
| Iteration | Date | Client notes → change |
|---|---|---|
| v1 Corridor (`BFS_Option2_Corridor`, R8) | 7 Nov | Matched the Investor Day corridor PSD: tile rows scroll and break out between the slogan lines. Replaced by the script version |
| Script (`BFS_Option2`) | 7 Nov | The approved base: navy screen with a brand mark in each corner; a white swipe reveals the corridor composition on the right; a 2×2 grid slides out on navy on the left; photo backgrounds shrink so subjects break out |
| Rev A | 7 Nov | Hero = Portland 300 two-builders photo; tagline rebuilt from Brother 1816 (line 1 Medium Builder Blue, line 2 Bold white + ™, Digital Blue dot behind B); forklift + truss drives into its card on clean asphalt; hi-res crane photo with the panel lowered; tiles push past the swipe line; blocks on 3 paths only |
| Rev B | 7–8 Nov | Swipe from 0.25 s, navy shrinks with no bar; left columns swapped (woman + truck left, sliding from the edge; crane right); crane cut-outs slide in from behind the white panel, then the sky wipes up; slower panel drop (5.4–11 s); BUILT FOR HOW +25 %; forklift starts as soon as revealed |
| Rev C/D | 8 Nov | No zoom on the left tiles; slower crane swipe; A-frame must not clip; layout options sheet. Chosen: hero scaled up to the A-frame tip (**1.217× upscale, client-approved**) |
| Rev E | 8 Nov | Layout v15 approved; woman/truck cut-outs stay inside their tiles; crane boom/cable/panel in the foreground across the gap |
| Rev F / F2 | 8–9 Nov | Tagline lands like the Investor Day social (YOU BUILD first, BUILT FOR HOW 0.45 s later, 2.7–4.7 s); YOU BUILD Limestone; crane bottom slide → top sky wipe → drop; asphalt resynthesised from the drone photo; forklift drive 3.8 s; no zoom. F2: blue dot removed, truck reframed so the whole cab fits |
| Rev G | 9 Nov | Uncropped emblem (`_full` SVGs); hero doesn't shrink, its background rises from the shoulders and uncovers YOU BUILD; shadow gradient behind YOU BUILD; exact Dark Navy; **BT.709 tagging**; blocks fast then constant; ticks removed |
| Rev H | 9 Nov | Crane column as two background-crop cards (bottom rises from the bottom, top hangs from the top edge, both from 48 % depth); then the panel drops |
| Rev I | 10 Nov | Client's reference layout: **84 px gap**; L of BUILD crosses the gap with a soft drop shadow, D on the forklift card; emblem raised 60 px; crane swipes start during the slide; drop 2 s sooner; blocks accelerate to 2.5× |
| **Rev J** | 10 Nov | BUILT FOR HOW reduced to the billboard proportion (YOU BUILD 1.4× taller); hero bottom-right corner rounded; truck front pops left and crops right; woman's glove/left side pop left and her hat breaks the top, other sides flush; crane never over-extends; **all four grid cards 970×1100, 120 px gutters**. QC pass, 14.1 Mbps, BT.709. **Current master** |

Option 3 was never started.

### Option 4: 3D crane (Unreal 5.8, Ian's studio PC)
A BFS truck-mounted delivery crane (Kenworth T800, CC BY 4.0, converted to a BFS boom truck at 2.3× scale) sets an I-joist floor cassette on a framed house shell, inside Concept C's anamorphic room seen from the sweet spot. Navy window frame with a thin Limestone glow line; BFS logo on the left wall, white NYSE emblem on the right (co-branding otherwise added at composite). Cuts: 7 s and 15 s, each a spec master plus a canvas PNG sequence for compositing with the 2D options.
- **v1:** 7 s master delivered (13.7 Mbps CBR), now superseded.
- **v2 (client, 9 Nov):** daylight back (sky 1.5, sun 6; LEDs at 5 %); more reflective paint; hook block and 4 sling legs; slower, eased, no stop-start; the swing-out toward the camera removed. Waiting on the 2K preview of the 15 s cut, then 6K masters (6144×6164, 32 spp, OIDN denoise).
- Unreal project, scripts and MCP bridge: ASSETS.md §3.

---

## B. `BFSNE27`: 2027 National Convention intro bumpers (from 24 Nov)
Brief: intro bumpers in the approved NYSE style, "take the NYSE ad and turn it up to 11 in grandeur, motion and canvas utilisation" (not faster). References: the previous event's bumpers (Safety Awards v06, Dave Rush v10, Peter Jackson v02). Three bumpers, 5.00 s at 30 fps, plate composites 2600×1080 H.264.

Shared timeline: black → navy wave from the centre (0–0.6 s); rules and blocks draw outward and the centre Limestone face opens from its middle (0.3–1.4 s); cards/panels slide in and their backgrounds extend; the title lands (line 2 uncovered by the rising hero background, line 1 drops in, 1.25–2.75 s); bottom band (2.1–3.0 s); hold with a slow push and accelerating blocks.

| Version | Files | What | Feedback |
|---|---|---|---|
| Photo v01 | `BFS_NE27_Bumper_{SafetyAwards,PeterJackson,PeteBeckmann}_v01` | NYSE card system: centre hero photo + secondary card + title; screens 2/4 the woman/truck/crane grid; 1/5 vertical logo, lockup and a big photo card | none yet |
| Graphic v01 | `..._Graphic_v01` | "Same style but just 2D motion graphics, no pictures": brand panels with blueprint line art drawing itself (house, framing, trusses, crane) | **Rejected direction:** "more like shapes, lines and typography instead of drawings and animations" |
| **Graphic v02** | `..._Graphic_v02` | Shapes, lines and type only (BRAND.md §7) | awaiting feedback |

Known issue: JACKSON and BECKMANN need the Bold K, missing from the font subsets now held. The delivered renders used an earlier glyph set that had it.

---

## What was lost (cloud workspace reset, 4 Dec)
- NYSE Option 2 scripts (`o2n.js` … `o3a.js`, Rev A–J) and their cards (`kitchen2`, `crane2_*` layers, `truss` + synthesised asphalt `truss_bg3.jpg`, `hero`).
- The Basic-V1 font subsets (Bold K/U/X, Regular R). The source PDF is now in the library.

To edit Option 2 again, rebuild its cards from the client's `upres photos` using the Rev J numbers above (layout, gaps, timings are also in `02_projects/docs/history/NYSE_README_v3_RevG_era.md`). NE27's `ne27s.js` was rebuilt and re-verified against the delivered v02.

## What was deleted from the archive, and why it's safe (4 Dec, Ian's OK)
Sent to the Drive / Dropbox trash (recoverable for 30 days from 4 Dec):
- **`BFS_Render_Archive` 1–5** (98 files, 1.46 GB): every NYSE iteration listed above except the finals (R0 boards and pixel maps, R1 spots 1–5, R2–R3 spots 6–14, R4 N1–N5, R5 X1–X2, R6 Y1–Y2, R7 Z/Z2/Z3, Option 2 Corridor, Script and Rev A–I); the 8 Nov source snapshot and Option 4 handoff zips (superseded by `04_pipeline_source/`, which holds newer versions of the 4 files that differed); the 8 Nov delivery README (same as `docs/history/NYSE_README_v0_8Nov_package.md`); Option 1 stills (also in `storyboards_and_stills/`). The finals it held (Rev J, Z4, NE27 photo v01 and graphic v01/v02) were byte-identical copies of `05_latest_renders/`.
- **2 duplicate Investor Day PSDs** (271 MB), identical to the library copies.
- **NE27 graphic v01** (line art, rejected direction) from `05_latest_renders/`. Its 4-frame sheets remain in `iteration_frames/`.
- **Ian's Dropbox copies** of the R1 spots, R2–R3 spots, Rev F/F2 and the Round 1 concept stills (`PM/Previous Shows/'26 NYSE Video Content`). The stills are in the library; business documents there were left alone.

What remains of every deleted iteration: its row in this file, its 4-frame sheet (`iteration_frames/`, R0–R3 as boards and contact sheets) and the text history in `02_projects/docs/`.
