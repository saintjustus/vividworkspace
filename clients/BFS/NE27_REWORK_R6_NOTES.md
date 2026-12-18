# NE27 rework R6: per-video change notes (Agent B, 17 Dec 2026)

**Sources:**
- Ian's clip callouts and "All Designs" note (17 Dec, after the client call).
- The client notes and Ian's answers in `NE27_CLIENT_STYLE_17DEC.md` (sections 1b and 4).
- The brand files in the Drive client library.

**Safety rule for this pass (non-destructive):**
- Every change is built in a **new frame copy** with the next shot number. The live / confirmed frames stay untouched, so the tracker clips keep matching their source frames and nothing is pushed.
- The old frame of a reworked row is parked only when Ian says so (CYL-2 National Network: parked now, per Ian).
- The "All Designs" pass changes **design language and style only**: type, boxes, outlines, lines, colourways, One Dot, grid layer, Hulu motion. Layout and story beats stay unless a clip callout below says otherwise.

🚨 **CRITICAL (open): no Brother 1816 font files.** Type stays as stand-in or traced outlines until BFS sends the OTFs (`BROTHER_1816_FONT_ACTION.md`). Text layers keep their `_STANDIN` names so they can be swapped in one pass.

## Shared style pass (applies to every video below)
1. **Grid:** keep only on CYL-7 Digital Solutions, CYL-3 Advanced Manufacturing, CYL-4 Design & Estimating, HALL-1 drawing set and CYL-5 F House Build 3D. Elsewhere, hide the grid layer (hidden, not deleted). Glow, drifting squares, twinkles and nodes stay.
2. **Boxes:** rounded corners at the guide ratio (about 0.7 % of the box's long side, never sharp). Fill colours from the scene's colourway.
3. **Outlines (the client's offset frame):** a thin stroke frame with the same rounded corners, offset diagonally from its box, overlapping it for depth (C1). This replaces the square corner-handle frames (the `*_Handle*` ticks are hidden).
4. **Hulu motion stays as the motion layer** on boxes and outlines:
   - The outline draws on (trim path).
   - The box wipes in behind it.
   - A subtle, constant movement while it holds: the outline drifts 4–8 px on its offset over 6–10 s, the corner node pulses.
   - A wipe-away exit.
5. **One Dot:** on the first letter of a free-type headline, or on a box's top-left corner. Only where the layout allows; never forced.
6. **Headers:** vary the lockups within the guide:
   - Line 1 in the same colour as the box that holds line 2 (A588, Hat Station, 10M+ stat).
   - Capabilities-style boxed headers with an offset outline.
   - Free type over photos (foyer, guide posters).
7. **Colourways** (rotate across scenes):
   - Builder Blue + Limestone.
   - Dark Navy + Digital Blue.
   - Graphite + Safety Green.
   - Builder Red or Craftsman Red only as small accents (scroll bar, tab).
   - Lines, One Dots and tracing rectangles take the scene's accent colour.
8. **Connector lines:** rounded elbows, square nodes (filled or outlined) sitting on them, short thick bars laid on thin lines (registration desk, foyer). Lines link real content, and none run off a frame edge for no reason.
9. **Labels/tabs:** Builder Tab style (small Graphite or Limestone chip) where a label is needed. The label style itself isn't critical (Ian).

## Clip callouts

### CYL-1 Enterprise Capabilities → new `[B] S74 CYL-1 Enterprise Capabilities R6` (copy of `S68 Network Carousel R5A Add-On`, 582:2)
- Today: a 7377 px photo strip pans while a zig-zag network line runs through numbered step cards. Two headline boxes (WE BRING MORE OF THE / JOB TOGETHER.) appear in the middle of each half with focus scrims, covering the cards.
- **Line:** it must stop reading as a stock chart rising and falling.
  - Rebuild it as the new orthogonal connector: horizontal runs with rounded 90° elbows that step up or down only to reach the next card, with square nodes where it meets a card and short thick bars laid on long runs.
  - No diagonal peaks.
  - The non-repeating idea from the R5A Add-On stays: each segment is different, but flat and purposeful.
- **Header overlay:**
  - No more splitting down the middle, and it must not cover the step cards.
  - It becomes part of the progression: the header text rides the strip as one more "card" in the sequence, between INSTALLED and the next BUILT, entering and leaving with the pan.
  - It uses the brief line **OUR CAPABILITIES. YOUR COMPETITIVE ADVANTAGE.**
  - The focus scrims go.
- Step cards: rounded corners, offset outline, the number as a node square on the outline corner.
- Grid hidden. Atmosphere stays.

### CYL-2 National Network → new `[B] S75 CYL-2 National Network R4 Market Map` (Figma first; `[A] S04_R6_MissionControl_R3` parked as is)
- **Remotion:** hold all 2.5D/Remotion effects until the Figma design is final. Data ramps may use Remotion later if Figma can't carry them.
- **Map data:**
  - From `BFS_LocationData_12.16.2026.xlsx` (Lat/Long), placed on the client's .ai map projection (8 regions: Pacific, Northwest, Mountain, South Central, North Central, Mid-Atlantic, Southeast, Northeast).
  - Lightweight: nearby sites are merged into one tick when closer than about 10 px on screen, so ticks leave room for each other.
  - Region boundaries are taken from the .ai artwork.
- **Ticks:** circles, not squares. **One distinct colour per region (market).** Region fills follow the .ai's blue/slate family.
- **Sequence** (each half pans continuously; both halves keep the split + pan rule):
  1. Intro: the map reveals (outline trace, regions fill in), coast to coast.
  2. **Data ramp:** ticks ramp in west coast to east in a wave. Each tick lands with a wider glow + ring that shrinks to its resting dot as the next ticks appear.
  3. Stat bubbles and boxes ramp up in the new design language, following Map_Motion:
     - Digital Blue stat box ~550 Locations / 43 States / 29K+ Team Members.
     - Safety Green outline 140K+ Customers Served.
     - Large Digital Blue 10M+ on a label bar.
     - Figures are working values until confirmed.
  4. **Right side:** the map stays in place while a secondary zoom panel pulls out showing the **Southeast region** (Ian, 17 Dec). Every Southeast location is highlighted. The sheet codes none of them as Install, so the highlight covers all of its sites, labelled as the Southeast market.
- City zooms are on hold until the client sends the zoom locations.

### CYL-3 Advanced Manufacturing → new `[B] S76 CYL-3 Advanced Manufacturing R6` (copy of `S70 Four Lines`, 606:2)
- Per quadrant, at about **5–6 s**:
  - The video placeholder moves to **centre** of its quadrant.
  - The piece being drawn (truss, wall panel, joists, door) moves to the **bottom**, spanning most of the sheet width.
  - A darker faded side keeps the stat/text box placeholder.
- **Header, one per quadrant:**
  1. It appears as a width-matched banner at the bottom of the quadrant.
  2. It **scans up**, revealing MORE PRECISION. at full box size.
  3. It then **scans down**, pushing it up into the corner and adding LESS WORK ON SITE.
  4. It lands in the same layout as the original text box, now an animated up/down scanning box.
- The four quadrants start a beat apart (cascade).
- The old shared end header (EndHeader_L/R) goes.
- Grid stays (blueprint scene).

### CYL-4 Design & Estimating → new `[B] S77 CYL-4 Design & Estimating R6` (copy of `S72 Real Plan`, 617:2)
- **Hallway fix:** when the Entry placeholder opens, the hallway must not be cut off. Shorten the Great Room so the hallway keeps the same width around the corner.
- **New order:**
  1. KITCHEN (unchanged).
  2. **PRIMARY SUITE.** It stretches into a **landscape** placeholder.
  3. **ENTRY**, now third.
  4. STUDY placeholder removed.
- **Length:** extended from 30 s to about **40 s** so the plan keeps scrolling. Near the end the rooms reset to their original plan without placeholders, so the last frame matches the first (seamless loop).
- Grid stays (blueprint scene).

### CYL-6 People & Expertise → new `[B] S78 CYL-6 People & Expertise R6` (rework of `S04 People Quadrants R5`, 550:21)
- Adopt the **HALL-2 Builder Audiences** look:
  - Frosted-glass panels.
  - Full-quadrant hero photo pulls for each area.
  - The same type/box treatment.
- Layout: **4 even quadrants**, one person + expertise each (Sales Representative, Window & Door Specialist, Millwork Expert, Custom Designer), headed "People & their Expertise".
- Slash transitions are gone entirely; quadrant dividers stay as thin lines with nodes. Grid off.

### CYL-7 Digital Solutions → new `[B] S79 CYL-7 Digital Solutions R5` (copy of `S05 Interface Grid R4`, 252:2396)
- Keep the circuitry and the feel. Restructure into **4 equal quadrants**, each with a video placeholder and a text box.
- The DIGITAL SOLUTIONS header appears later and **threads into the circuitry** without taking over (smaller, sitting on a trace).
- Style pass as above. Grid stays (digital scene).

### HALL-5 Sponsor Recognition → new `[B] S90 HALL-5 Sponsor Recognition R12` (copy of `S67 One Per Tier West R11`, 565:2)
- Use only the **simpler gradient border**, so the border draws less movement and the eye goes to the logos.
- Extend the gradient fade to the left and right sides too, fading into white at the top and toward the logos.
- Grid / line background hidden (Ian: grids only on digital, blueprint and truss scenes).
- Logos: the new 12.16 list (161 sponsors). The new SureSill and Würth files can be placed once converted (Isaiah owns the EPS/AI conversion today).

## All Designs pass (style only, after the callouts)
Same rules as the shared style pass, each as a new frame copy:

| Row | Source frame | What changes |
|---|---|---|
| HALL-1 Evolving Capabilities | `S54 House Frame A Drawing Set` | Keep the drawing set and grid. Headline in a client-style box or free type with One Dot. Hulu frames become offset outlines. Connectors with nodes |
| HALL-2 Builder Audiences | `S52 Audiences Carousel Takeover R8` | Keep the frosted-glass takeover. Headline lockups varied (line 1 matched to its box). Audience tabs as Builder Tabs. No grid |
| HALL-3 Breadth of Offering | `S66 Coast To Coast R10` | Grid layer hidden. Category lines as tabs. Stat boxes in the map style |
| HALL-4 National Scale & Local Expertise | `S69 HALL-4B Streams To Local` | Grid off. Stat boxes in the map style. Streams become rounded connectors with nodes. Header box restyled |
| HALO-1 Fleet Loop | `S06 R6 Halo Fleet Loop` (Isaiah's) | Notes only, for Agent A |
| HALO-2 Stat Conveyor | `S04 Halo Stat Conveyor` | Stat boxes in the map style. Photo slots rounded with offset outlines. Lockup matches A588. No 3D |
| CYL-5 Delivery & Installed Services | `S73 House Build 3D` (code shot) | Overlay restyle only (header/chips/headline/VID box). Grid stays (truss build) |

## Build record (17 Dec, Agent B): what was built, where, and how it differs from the notes
All frames are new copies; sources untouched. **Nothing is pushed** (no Frame.io, Drive or Sheet change). Gate V2 (preflight v2): **READY, 0 BLOCK on all 11**. WARNs are raster images (stand-in photos) and static drop shadows, both to be checked at V3 if any is rendered.

| Row | New frame (id, page) | From | What changed | Divergence from the plan above |
|---|---|---|---|---|
| HALL-5 Sponsor Recognition | `[B] S90_HALL-5_Sponsors_OnePerTier_West_R12_GradientBorder` (653:2, Hallway Combined) | S67 (565:2) | Simple gradient border only (banner C), border fades on left, right and bottom; busier banners, sweep and background lines hidden | none |
| CYL-1 Enterprise Capabilities | `[B] S74_CYL-1_EnterpriseCap_R6_FlatLine_HeaderInStrip` (656:4001, Expo Cylinder) | S68 (582:2) | Grid hidden; network line flattened to one level line with rounded orthogonal stems (no rise and fall); Digital Blue bus segments; header boxes moved into the strip beside the cards, tied into the progression | Keeps the existing headline "WE BRING MORE OF THE / JOB TOGETHER." (brief line still waiting on Ian) |
| CYL-2 National Network | `[B] S75_CYL-2_NationalNetwork_R4_MarketMap` (667:2, Expo Cylinder) | new | 8 market shapes from the client's .ai (Albers fit, rms 0.08), 268 round ticks (565 sites merged within 9 px, same market only), coloured per market, west-to-east wave with a wide glow that shrinks to rest; COAST TO / COAST. lockup; 565 / 43 / 8 stat boxes; Southeast zoom panel 18–27 s with 24 highlighted ticks and pulsing rings; halves L/R | Old `[A] S04_R6_MissionControl_R3` (330:49) moved to 🗄 Parked (Ian). Continuous pan not added yet; both halves identical for now. Install Services chip says TO CONFIRM: the location sheet marks no install site in the Southeast. Tick colours outside the palette, see below |
| CYL-3 Advanced Manufacturing | `[B] S76_CYL-3_AdvMfg_R6_VideoCentre_ScanHeaders` (659:2) | S70 (606:2) | Per quadrant, cascaded 0.4 s: video slot takes centre at about 5–6 s, drawing moves to the bottom, soft darker side holds the stat; one scanning header per quadrant (banner → full box MORE PRECISION. → shrinks to the corner adding LESS WORK ON SITE) | none |
| CYL-4 Design & Estimating | `[B] S77_CYL-4_DesignEstimating_R6_PrimaryLandscape_Loop` (662:7203) | S72 (617:2) | Great room shortened so the hallway stays in view; Primary Suite now 2nd (landscape slot 640×360), Entry 3rd, Study removed; 40 s with a continuous pan and a reset to the plain plan for a seamless loop | Primary slot overlaps the W.I.C./Linen labels while open |
| CYL-6 People & Expertise | `[B] S78_CYL-6_PeopleExpertise_R6_FrostedQuadrants` (666:2, Ideation Examples) | new, HALL-2 language | 4 even quadrants, frosted glass cards, full-quadrant hero pulls at 2.5 / 7.5 / 12.5 / 17.5 s | Photos are HALL-2 stand-ins |
| CYL-7 Digital Solutions | `[B] S79_CYL-7_DigitalSolutions_R5_FourQuadrants` (664:2, Ideation Examples) | S05 (252:2396) | 4 equal quadrants, each a video slot + text box (Graphite, Safety Green bar, One Dot, outline drift); compact DIGITAL SOLUTIONS headers sit on the circuitry bus | Tool 4 name is a stand-in (DIGITAL TOOL 4) |
| HALL-2 Builder Audiences (style) | `[B] S91_HALL-2_Audiences_R6Style_RoundedCards` (670:6400) | S52 (475:2) | Rounded cards and boxes | style only |
| HALL-3 Breadth (style) | `[B] S92_HALL-3_Breadth_R6Style_NoGrid` (670:7984) | S66 (547:2) | Dot grid hidden (6 layers) | style only |
| HALL-4 Streams to Local (style) | `[B] S93_HALL-4B_StreamsToLocal_R6Style` (670:10562) | S69 (603:2) | 16 square corner handles hidden, 11 boxes rounded | style only |
| HALO-2 Stat Conveyor (style) | `[B] S94_HALO-2_StatConveyor_R6Style` (670:12835, Expo Halo) | S04 Halo (Agent B) | 12 boxes rounded | style only |

Not copied: HALL-1 (drawing set keeps its grid; already in the language), CYL-5 F (code shot, keeps its grid), HALO-1 (Isaiah's frame: notes only).

**CYL-2 tick colours (needs Ian's OK):** Pacific Digital Blue #14C0FF, Northwest Safety Green #A8D542, Mountain Limestone #EFEFEF, then five outside the core palette so each market reads distinct: South Central #FDC75F, North Central #5EE6C8, Mid-Atlantic #FF9F43, Southeast #C9A8FF, Northeast #FF6B8A. Market fills are the client .ai's own blues.
