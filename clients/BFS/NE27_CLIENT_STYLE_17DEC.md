# NE27 client style correction, 17 Dec 2026 (notes only, Agent B)

> **Ian's answers (17 Dec) are in section 1b and override anything below that disagrees.**
>
> **Status: NOTES ONLY. No Figma, code or tracker changes until Ian and Isaiah meet after the 12 pm client call (Ian, 17 Dec).** More client notes are expected about an hour after these were written. Add them to the bottom of this file, then re-check every row against them.

## 0. Files the client sent (night of 16 Dec), and where they are now
All files were moved from Ian's Downloads into the client library on Drive (`VividWorkspace_Delivery/_clients/BFS/`). Every copy was hash-checked.

| File | What it is | Where it is now |
|---|---|---|
| `BFS-National_Event_2027-Capabilities_Motion.jpg` (3930×992) | **The style correction.** Left half: our original HALL-1 Evolving Capabilities frame ("THE WAY YOU BUILD EVOLVES, SO DO WE." with PREFAB and DIGITAL TOOLS slots). Right half: the client's corrected version. **The right half is now the correct way of doing things.** | `01_brand_identity/brand_references/NE27_client_files_2026-12-17/` |
| `BFS-National_Event_2027-Map_Motion.jpg` (4548×1696, cylinder shape) | The client's map design: glowing location clusters coloured by business line, stat boxes, legend, Texas inset, photo collage | same folder |
| `61384-26-…_Foyer_Wall-V5.jpg` (15759×5184) | Foyer wall print: BUILT FOR HOW YOU BUILD over three photo panels on Limestone | same folder |
| `61384-26-…-Wayfinding_Cube3-V1.jpg` | Wayfinding cube: Graphite + Safety Green, "YOU ARE ALMOST THERE" | same folder |
| `Hat_Station_Meterboard-V1.jpg` | Hat station meterboard: Graphite + Safety Green text boxes over a photo | same folder |
| `A588_Navy_BFS2c_high.png` | Event lockup: BUILT FOR HOW YOU BUILD · NATIONAL EVENT 2027 · LAS VEGAS | same folder |
| `PPT Speaker Slide.png` | Speaker slide template: name card, headline box | same folder |
| `61384-26-…_Registration_Desk-Final.pdf`, `…_Floor_Aisle_Signs-18x84-No_Crop-Final.pdf` | Print finals | same folder. Read 17 Dec. Registration desk (7 pages): Limestone + Builder Blue panels, NATIONAL EVENT **2027** (Digital Blue year), the compact BUILT FOR HOW / YOU BUILD lockup with YOU BUILD in a Limestone box, REGISTRATION chips in Builder Red / Craftsman Red, EXHIBITORS in Safety Green, thin Digital Blue frame lines with square nodes and short thick bars on the lines. Aisle signs (11, AISLE 100–1100): Graphite ground, Safety Green number box, outlined square node on a thin frame line, short Safety Green bar |
| `BFHYB Brand Design Update V6.pdf` (33 MB) | Brand update guide, the **current version** (16 pages, saved 6 Nov 2026). The older `68850-26-…-V6.pdf` (17 pages, 23 Oct) has the same content plus one duplicate poster. Read in full 17 Dec with PyMuPDF. | `01_brand_identity/brand_guide/` |
| `2194-25-BFS-New_Capability_Maps_August_26-V1.ai`, `BFS_LocationData_12.16.2026.xlsx` | **Location data for the map scenes only. Not design references (Ian).** The spreadsheet has 567 rows with address, Line of Business, Division, Region, Market, plus **Lat / Long**. Line of Business counts: Yard 353, Components 91, Millwork 87, Home Center 12, Other 10, DC 6, Install 5, Admin 3. | `03_assets/map_data/` |

## 1. The correction: what changed from our left half to the client's right half
Colours were sampled from the image. JPEG shifts them slightly; each one matches a brand token.

| # | Ours (left, wrong now) | Client (right, correct) |
|---|---|---|
| 1 | **Background:** navy with a visible blueprint grid | Flat Dark Navy (#0C2747). **Not a change (Ian):** the client simply didn't add a background; tasteful background effects stay |
| 2 | **Type:** Montserrat, light/regular line 1 + bold line 2 | **Brother 1816.** Line 1 Medium caps, small. Line 2 Bold caps, about **1.9× the cap height** of line 1, set tight (almost touching). Second phrase "SO DO WE." in Medium caps, mid size |
| 3 | **Text box:** square corners, bright off-palette blue (#0B55C2), tiny One Dot square in front of line 1 | **Builder Blue (#021F94) solid box with rounded corners** (about 14 px radius at 1965 px wide). Text inset generously (about 95 px from the left edge) |
| 4 | **Frame lines:** thin rectangle with Figma-style corner handle ticks, square corners | **Offset outline frame:** a Digital Blue (#14C0FF) stroke rectangle, **same rounded corners**, the same size or a little larger, **shifted diagonally** about 25–40 px from its fill box, so box and outline overlap like a layered print. No handles |
| 5 | One Dot: small square floating at the start of the text | **Vertical accent bar** (Digital Blue, about 20×112 px, rounded) **centred on the outline's left stroke**, beside the text. On the second box the One Dot is a **36 px Digital Blue square centred on the outline's corner** |
| 6 | **Connectors:** sharp 90° elbows, tiny tick handles, lines run off the frame edges for no reason | **Rounded elbows** (same radius as the boxes), 4 px Digital Blue, **one line that means something**: it leaves the headline outline and lands on the photo outline. **36 px Digital Blue squares sit on the line** as nodes |
| 7 | **Photo/video slot:** gradient fill, square corners, thin outline with corner handle dots, tiny dark chip inside the top-left corner | **Flat Builder Blue slot, rounded corners**, Digital Blue offset outline behind it (shifted up-left). The label is a **Limestone (#EFEFEF) chip with Graphite (#2F2F2F) Brother Bold text**, much bigger, **sitting on the outline's top edge and breaking the line**, like a tab |
| 8 | **Layout:** busy, overlapping (SO DO WE. covers the DIGITAL TOOLS slot and runs off the edge), two slots + headline + three line runs | **Fewer, bigger pieces with clear space between them.** Nothing overlaps another element. Reading order: headline → line → photo, then "SO DO WE." on its own below. Every phrase is complete ("SO DO WE." with the full stop) |
| 9 | Placeholder icon: translucent white | Plain grey icon (a placeholder only, not a style note) |

**The same system shows up in every other file** (foyer wall, A588 lockup, speaker slide, hat station, wayfinding cube, map):
- The **offset rounded outline** around boxes and photos: foyer photos, speaker slide headline, hat station.
- The **short thick bar laid on a thin line**: foyer top rule, A588, speaker slide, wayfinding cube.
- The **square node on a line or corner**, filled or outlined: A588, cube, hat station, speaker slide.
- **Brother 1816** everywhere, with Medium + Bold line pairs.
- The **accent bar inside headline boxes**: speaker slide, hat station.

**The map design adds these pieces** (`Map_Motion.jpg`):
- **Stat boxes:**
  - Digital Blue fill, Dark Navy Brother text (number Bold, label Medium).
  - A Digital Blue offset outline with a node square on its top-left corner.
  - A Safety Green outline variant with a Limestone label chip.
  - A huge Digital Blue numeral (10M+) sitting on a Digital Blue label bar.
- **Location dots:** soft glowing circles and clusters, coloured by business line. Legend: Components orange, Millwork Digital Blue, Lumber Safety Green, Install Services white.
- **A Texas zoom inset**, and a **photo collage in a Limestone frame** with an outline and an accent bar.
- A map **zoom control (115 %)** on screen.

### 1b. Ian's answers (17 Dec, in force for the NE27 polish)
1. **Background:** no rule change. The client didn't put a background there; we keep tasteful background effects (atmosphere, subtle grids/lines where they suit).
2. **Type:** very specific header fonts. **Always use the Brand Design Update V6 PDF** for fonts, text boxes and sizing. From the guide (p2): Brother 1816 in **Extra Bold** (headlines, e.g. BUILT FOR HOW / YOU BUILD.), **Bold**, **Medium**, **Regular**, and **Mix** (Regular + Bold in one line).
3. **Rounded corners: yes.** Also use the **other text-box examples in every client file** (foyer wall, A588 lockup, speaker slide, hat station, wayfinding cube, map stat boxes, the guide's posters). They come in other sizes, colours and versions; all of them are usable. **Every box still gets the Hulu motion:** animated border reveals plus subtle constant animation, always.
4. **Combine both styles.** The client's designs are the look. The **Hulu effect is the motion layer** on top of them: reveals, wipe-aways and subtle ongoing movement, applied to those designs.
5. **One Dot:** there is only ever one, so placement isn't strict. **The shape and size of the squares and rectangles matter.** When there is just a header text box, the single **squircle** goes where the guide puts it (p8: a Digital Blue squircle on the headline box's top-left corner, "a subtle nod to the '1' logomark… signals where the story begins"; the posters put it at the top-left of the first headline letter).
6. **Connectors:** the client's rounded, purposeful lines are right; ours were poor quality by comparison.
7. **Label style:** doesn't matter.
8. **Layout (fewer, no overlaps):** not always relevant.

**Brand guide pieces to use** (checked 17 Dec against the client's current 16-page V6 PDF, rendered with PyMuPDF; same content as the older page renders in `01_brand_identity/brand_guide/pages/`):
- **One Dot** squircle (p8).
- **Content box:** white rounded box, short vertical accent bar (Digital Blue or Safety Green) on its left edge, sentence-case "Built for How **You Build**" lockup + body copy (p8, posters).
- **Scroll Bar:** short thick bar (Builder Red, Safety Green) anchoring the content box's bottom edge; can lead into a CTA (p9).
- **Builder Tab:** small Graphite chip naming the featured builder, product or service (p9, posters: "Custom Millwork", "Trusses").
- **Frames:** thin offset lines that group the pieces and guide the eye, "inspired by building drawings and plans" (p9), often with a rotated side label (audience name).
- **Headline over photo:** line 1 Medium, line 2 Extra Bold overlapping the photo's top edge (posters).

## 2. What every live/candidate clip needs to match the correction
All of the clips below share these fixes, so they aren't repeated per row:
- Swap every Montserrat, Inter and Roboto Condensed headline and label to **Brother 1816** at the weights and sizes in the Brand Design PDF. The drawing-sheet dimension text on CYL-3 and CYL-4 may keep a condensed technical face (still to confirm).
- Replace every **corner-handle frame** with the client's **offset rounded outline** and the other box versions from the files, **keeping the Hulu motion** (border reveals, wipe-aways, subtle constant movement).
- Square boxes become **rounded**.
- **Gradients** on boxes and slots become **flat Builder Blue**.
- Small dark chips become **Limestone chips on the outline edge**.
- The One Dot becomes the **accent bar** or a **node square on an outline corner**.

The inventory below comes from a read of each Figma frame on 17 Dec. Counts are layers.

### Hallway
**HALL-1 Evolving Capabilities: `[B] S54 House Frame A Drawing Set` (503:2), Confirmed**
- Now: an all-white drawing set (Roboto Condensed), a blueprint grid, Hulu frames, and a headline box. Its end card reads MORE PRECISION. LESS WORK ON SITE. (shared with CYL-3).
- The client's correction is literally this theme's old frame. Rebuild the headline as THE WAY YOU BUILD / **EVOLVES,** in the corrected box, then "SO DO WE." in its own box.
- Turn the PREFAB / DIGITAL TOOLS-style slots into corrected photo slots with Limestone tab chips.
- ❓ Does the white drawing sheet stay as the content? Hallway screens may be light.
- Replace the full-wall thin frame line with outlines on the pieces themselves.

**HALL-2 Builder Audiences: `[B] S52 Audiences Carousel Takeover R8` (475:2), Confirmed**
- Now: full-bleed photo takeovers, huge outlined white headlines straight on the photos, small Safety Green audience labels, 14 gradients, a green One Dot.
- Put each headline line in the corrected Builder Blue box with an offset outline and an accent bar. The foyer wall shows big type can also overlap a photo's top edge.
- The audience name becomes a Limestone chip on the box outline.
- Photos get rounded corners with an offset Digital Blue outline instead of hard full-bleed edges, or keep full-bleed and lay a box over it; Ian to decide.
- Drop the gradient scrims. Re-set the outlined type in Brother.

**HALL-3 Breadth of Offering: `[B] S66 Coast To Coast R10` (547:2), In review**
- Now: dot map (442 dot layers), Montserrat SemiBold category lines, grid, glows.
- Follow the client's **Map_Motion** design:
  - Glowing clusters coloured by business line, with a legend.
  - Stat boxes in the corrected style.
  - Place the dots from the **Lat/Long in `BFS_LocationData_12.16.2026.xlsx`**, not hand-placed.
- Make the category lines Brother chips or Builder Tabs.

**HALL-4 National Scale & Local Expertise: `[B] S69 HALL-4B Streams To Local` (603:2), draft**
- Now: 28 Hulu layers, square stat boxes with corner handles, Montserrat, small blue chips, a glow behind the headline.
- Headline NATIONAL RESOURCES. / LOCAL EXPERTISE. goes into the corrected box. The big glow behind it can stay if it reads as tasteful atmosphere.
- The three video slots become corrected slots with Limestone tab chips (MANUFACTURING, DISTRIBUTION, DELIVERY FLEET).
- XX stat boxes become map-style stat boxes (Digital Blue fill, navy text).
- The stream lines become fewer, rounded-elbow lines with node squares. The local node stays.
- Chat bubbles become small Builder Blue rounded boxes with accent bars.

**HALL-5 Sponsor Recognition: `[B] S67 Sponsors One Per Tier West R11` (565:2), In review**
- Now: white cards on a light grid (542 grid layers), Montserrat SemiBold names, a blue banner and grid bars.
- THANK YOU TO OUR / SPONSORS goes into the corrected box. Tier titles become Limestone or Builder Blue tab chips on the card outlines.
- Cards get rounded corners plus offset outlines. Diamond keeps its premium treatment but in this system: a thicker outline plus an accent bar, no sheen.
- Logos are unchanged (they keep their own colours).

### Expo cylinder (rule unchanged: never white; halves + pan; bottom 15 % clear)
**CYL-1 Enterprise Capabilities: `[B] S03 Network Carousel R4` (248:32), In review**
Also applies to drafts `[B] S68 Network Carousel R5A Add-On` and `[B] S71 Capability Index Quadranted`.
- Now: 22 square boxes, Montserrat and Inter, a sharp zig-zag network line, numbered step cards (BUILT, STAGED, LOADED…), and the headline WE BRING MORE OF THE JOB TOGETHER. The brief headline is OUR CAPABILITIES. YOUR COMPETITIVE ADVANTAGE.
- Step cards become corrected boxes: the number as a node square on the outline corner, the title in Brother Bold, the line in Medium.
- The network line becomes rounded elbows with node squares where it meets each card. The non-repeating trace from the Network Carousel R5A Add-On draft stays.
- Photos become rounded slots with offset outlines. The pop-out from that draft can stay inside the new slot shape.
- Fix the headline to the brief.

**CYL-2 National Network: `[A] S04 Mission Control R3` (330:49), Confirmed (Isaiah's frame)**
- Now: a dot map (228 dots), city labels, video slots, a grid, and 31 square boxes. The Figma still also shows a full-screen diagonal-stripe layer: a slash transition, which the client already said no to.
- **This row should follow the client's Map_Motion design most closely.**
  - Location dots from the spreadsheet's Lat/Long, coloured by Line of Business, with the legend: Components, Millwork, Lumber (= Yard), Install Services.
  - Stat boxes ~550 Locations / 43 States / 29K+ Team Members / 140K+ Customers Served / 10M+ Doors Produced Annually, in their three box styles.
  - A Texas (or regional) zoom inset and the photo collage frame.
- Ask: does the 115 % zoom control belong in the video (it looks like a UI mock)?
- Isaiah owns the frame, so these are notes for him.

**CYL-3 Advanced Manufacturing: `[B] S70 CYL-3C Four Lines` (606:2), Confirmed, live as v004**
- Now: a blueprint ground with a grid (69 grid layers), four Roboto Condensed drawing sheets, 70 Hulu layers with 16 handles, square stat boxes, and the MORE PRECISION. LESS WORK ON SITE. box in Digital Blue.
- The end headline box becomes the corrected Builder Blue box. Its Digital Blue fill is off-role per the correction: Digital Blue is for lines, nodes and stat boxes.
- Stat boxes become map-style stat boxes. VID slots become corrected slots with Limestone tabs.
- Sheet frames lose their handles. The blueprint ground stays (expo never white; background effects stay).

**CYL-4 Design & Estimating: `[B] S72 Real Plan` (617:2), Confirmed, live as v005**
- Now: blueprint plan, Roboto Condensed, 28 handles, 49 Hulu, 28 chips, ring pulses, and red-square label chips on the slots.
- Slots that open from rooms become corrected slots: rounded, flat fill, offset outline, Limestone tab with the room name and size. The red squares go; red is not in this system.
- Chips take the new box style with the Hulu motion kept. Rings can stay as subtle node pulses. The plan keeps its drawing style and blueprint ground.

**CYL-5 Delivery & Installed Services: `S73 CYL-5 F House Build 3D` (mograph code shot, no Figma frame), draft**
- The 3D house stays.
- Overlay fixes:
  - The header DELIVERY & INSTALLED SERVICES and the event chips become Brother chips in the corrected style.
  - The headline WE BRING MORE OF THE / JOB TOGETHER. moves to the corrected box: rounded, offset outline, accent bar.
  - The VID slot gets the new slot treatment.
  - The Hulu borders become the client's offset outlines, still animated (reveal, subtle constant motion).
- The R7 frames S05 CYL-5A, S06 CYL-5B and S07 CYL-5C would need the same pass if they come back.

**CYL-6 People & Expertise: `[B] S04 People Quadrants R5` (550:21), Confirmed**
- Now: four portrait quadrants, Montserrat and Inter, 30 slash layers (the outro slash transition is still in), and 5 gradients.
- **Remove the slash transition** (the client said no slashes; this confirms it).
- Portraits become rounded slots with offset outlines. Name and title follow the **PPT Speaker Slide**: a node square + Brother Bold name, then the title in Regular below. Role chips become Limestone tabs.

**CYL-7 Digital Solutions: `[B] S05 Interface Grid R4` (252:2396), Confirmed**
- Now: a circuit-board line field (104 nodes), three video slots with gradient fills, a white DIGITAL SOLUTIONS box with an underline, and Safety Green outlined MORE CONTROL boxes.
- The circuit field is too busy for the corrected look. Cut it to a few rounded-elbow lines linking the slots, with node squares.
- DIGITAL SOLUTIONS becomes a corrected box, or a big Limestone chip if a light header is wanted. MORE CONTROL / OVER EVERY JOB. goes in the corrected Builder Blue box; the Safety Green outline variant is fine (map design uses it).
- Slots become flat Builder Blue with the app name on a Limestone tab.

### Halo (no 3D, ever)
**HALO-1 Fleet Loop: `[A] S06 R6 Halo Fleet Loop` (296:43), In review (Isaiah's frame)**
- Now: photo/vehicle loop with outlined type, 20 dot layers. Notes for Isaiah:
  - Any type to Brother.
  - Boxes rounded with offset outlines.

**HALO-2 Stat Conveyor: `[B] S04 Halo Stat Conveyor` (259:314), Confirmed**
- Now: Limestone logo band, Accent Blue rounded stat boxes with gradients, Montserrat, and dark gradient photo slots.
- Stat boxes become the map's stat style:
  - Digital Blue fill with Dark Navy Brother text (number Bold, label Medium).
  - An offset outline with a node square on the corner.
- Photo slots become flat with rounded offset outlines. The BUILT FOR HOW YOU BUILD lockup matches the A588 lockup.

### Isaiah's brand-update concepts (owner A, for reference)
These are code shots built with the brand kit `mograph/lib/bfs.jsx`:
- Hallway: S80 Brand Plan Triptych, S81 Capability Carousel, S82 Evolves So Do We, S83 One Project, S84 Wayfinding Welcome.
- Cylinder: S85 National Map, S86 Audience Stories, S87 One Dot System, S88 Every Day Matters, S89 Layers Of The Build.

They should be checked against section 1 as well, mainly the box outline offset, the accent bar and the chip style. S85 National Map should take its points from the new spreadsheet.

## 3. Questions still open
1. Is a condensed technical face still OK for dimension text on drawings (CYL-3 Advanced Manufacturing, CYL-4 Design & Estimating, HALL-1 drawing set), with Brother for everything else?
2. Map: is the zoom control (115 %) meant to appear on screen? Are the map's figures (~550, 43, 29K+, 140K+, 10M+) client-approved?
3. Hallway: follow the foyer wall (Limestone ground) or the correction (Dark Navy)?

## 4. Client notes after the 17 Dec call, cross-referenced (DRAFT: pending Ian's answers; not in memory yet)
| # | Client note | How it fits what we read in the brand files | What it changes in our notes |
|---|---|---|---|
| C1 | Overlapping borders, pictures and text boxes is on-brand and adds depth (Capabilities_Motion) | Matches every file: outline offset from its box (Capabilities), headline line 2 overlapping the photo's top edge (foyer, guide posters), content box overlapping the photo's bottom edge (posters), outline frames crossing panels (registration desk) | Remove the "nothing overlaps" note entirely. Overlap is a tool for depth, used with purpose |
| C2 | Background grids are not always useful: only for Digital Solutions, blueprints and truss-building looks. Don't add them everywhere | Fits Ian's answer 1 (tasteful background effects stay): the grid is one effect, not the default | Grid stays on CYL-7 Digital Solutions, CYL-3 Advanced Manufacturing, CYL-4 Design & Estimating, HALL-1 drawing set, CYL-5 F house build. Other scenes keep glow, drifting squares and nodes but lose the grid layer (pending Ian's OK, question Q2) |
| C3 | The One Dot on the top corner of BUILT (foyer wall) is liked; use it when the layout permits, don't force it, and don't force a text box onto every header. Lines + rectangles connecting content pieces are liked, also not forced | Foyer, A588 and guide posters: the One Dot squircle sits at the top-left of the first headline letter, partly behind it, on **free type with no box**. Registration desk and the guide: thin lines with short thick bars and square nodes link panels | Headers may be free type (no box) with the One Dot on the first letter. Boxes only where they help. Connector lines + rectangles where they link real content |
| C4 | Use the colourways in the new examples to vary text/header boxes, lines, One Dots and tracing rectangles. Notice the header text set in a colour that extends from the subheader box beneath it (V6 guide, Map_Motion, Hat Station) | A588: BUILT FOR HOW in Builder Blue over a Builder Blue box holding YOU BUILD. Hat Station: HATS in Graphite over a Graphite box holding OFF TO YOU in Safety Green. Map_Motion: 10M+ in Digital Blue over a Digital Blue bar holding the label. Guide posters: line 1 in Graphite/Dark Navy, line 2 in white over the photo | New header lockup: line 1 is set in the same colour as the box under it, which holds line 2, so the two read as one shape. Rotate colourways per scene: Builder Blue/Limestone, Graphite/Safety Green, Digital Blue/Dark Navy, Builder Red or Craftsman Red accents. Lines, One Dots and tracing rectangles take the scene's accent |

Practical blocker found while cross-checking (crucial):
- **Brother 1816 is not a font in Figma** (checked 17 Dec: 8,927 fonts available, no Brother). We still have no OTF/TTF files.
- Our glyph outlines are missing letters:
  - Medium: C J K P Q X Z and digits 3 4 5 7 9.
  - Bold: Q V Z and digits 0 2 3 4 5 7 9.
  - Regular: J K Q X Z.
  - No weight has punctuation such as + % : ! ? ( ).
- The client's 17 Dec PDFs add **ExtraBold digits 0–9** (to be merged into the glyph JSON). K Q X Z are still missing in most weights.
- Without the font files, "Brother 1816 everywhere" means outlined vector type with gaps (e.g. EXPERTISE needs X, WORK needs K in Medium).
## 5. More client notes (later)
_(empty)_
