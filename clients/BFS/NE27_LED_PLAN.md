# BFS NE27: LED content plan (hallway wall, expo cylinder, header ring)

Draft, 6 Dec 2026. Anything marked **proposed** needs a human OK before it's in force.

Sources: `NE 2027_LED Creative Brief for Ian.docx` (client brief), `Overall Context.docx` (our design directions and task list), `Caesars Forum LED Wall Technical Pricing 2021.pdf` (Encore spec), `BFS_Lobby_Full_v01.mp4` (last year's hallway loop, 640×162 proxy, 3:49), `BFS Screens - 2 LED cirlces, 4 portrait screens.png` (booth render). Brand rules: `clients/BFS/` (YES_NO, BRAND, brand_tokens.json) and the brand guide `68850-26-BFS-BFHYB_Branding_Update-V6.pdf` plus `BFHYB Branding Basic - V1.pdf` in the Drive library (`01_brand_identity/brand_guide/`).

Event: 2027 BFS National Event, Caesars Forum, Las Vegas, **11–14 Jan 2027** (Mon–Thu).

---

## 1. The three displays

### 1a. Hallway LED wall (Forum pre-function, managed by Encore)
| Item | Value |
|---|---|
| Full raster | **12096 × 3072**, one hard 90° corner at **x = 7296** |
| West face | 7296 × 3072 (62'4" × 26'2", 2.5 mm pitch) |
| South face | 4800 × 3072 (39'4" × 26'2") |
| Door dead zones | **From the Forum spec's own pixel map** (`Caesars Forum LED Wall Technical  Pricing 2021.pdf`, 12096×3072 tile map, measured 16 Dec 2026): **West door cutout x 3535–4746, South door cutout x 9462–10664 (South-local 2166–3368), both y 2304–3072** (bottom 768 px, 4 tile rows of 192). In 4032×1024 frame space: West x 1178–1582, South x 3154–3555, y 768–1024. The door opening itself sits inside (West 3716–4573, South 9638–10496). Our old guides (`W_GUIDE_DeadZone` 1172–1589, `S_GUIDE_DeadZone` 3163–3592, y 747–1024) were estimates from last year's loop: West covers the spec; **South starts 9 frame px (27 raster px) too far right** and needs moving to 3154–3555. Spec presets also include a 3840×2160 4K window centred over each door |
| Playback | Resolume Arena. Preferred codec **DXV3** (alpha optional); MOV/MP4/WMV accepted |
| Content deadline | **10 business days before the event**: about **Thu 24 Dec 2026** if 25 Dec and 1 Jan count as holidays. Confirm with Encore (and whether the wall runs before 11 Jan) |
| Content | 5 themes rotating every 10–30 s, **5 min unique loop**, 30 fps |
| Rules | Each face works on its own; crossing the corner is optional. **No repetitive diagonal cross-swipes** (last year). Build each theme as its own sequence until told to combine |

Production notes:
- A full-raster frame (37.2 MP) is larger than H.264 and HEVC level limits allow, so a full-raster MP4 isn't a safe delivery. Plan on **DXV3** (Resolume's free encoder, Alley) from our ProRes master, or ask Encore what they want instead.
- Encore's fee covers up to 3 files per event; extra files cost more. Deliver **one full-raster loop file** (Encore "Option 1") rather than per-theme files.
- A 5-min 12096×3072 ProRes 4444 master is roughly 50–60 GB. Render to a drive with room for it, not C:.

### 1b. Expo cylinder ("Mission Control", 360°, ground-supported)
| Item | Value |
|---|---|
| Resolution | **4608 × 1728 on the vendor's pixel map** (24 × 9 tiles of 192 px; `BFS-Ground Cylinder-4608x1728.png`, Elite, 7 Dec). **Confirmed 28 Dec by Harry Shaub (Elite); the 4606 in the 7 Dec email was a typo.** Our frames were laid out for 4606 (2303 × 864 in Figma). Proposed, waiting on A's check and Ian/Isaiah: no rebuild, redraw at 4608 wide at the render step |
| Playback | Elite Multimedia, Resolume. Prefers **DXV3 in .mov**, but converts everything itself, so any high-quality native output is fine (Harry: "uncompressed", no low-bitrate MP4). 8-bit is his normal start; **30 fps suggested** ("Maybe we start at 30fps"), variable supported. Seamless 360 confirmed 7 Dec |
| Duration | 5 min total; section timings TBD (examples first) |
| Rules | Seamless wrap (content may cross x = 0/3840). Nobody sees all of it at once, so make content **two-sided / loosely mirrored**. **Bottom safe zone**: keep text boxes and key content out of the lowest ~15 %. **No large white fields** (blinding); brand colours, mostly Dark Navy / Builder Blue backgrounds. Flanked by 4 double-sided banner stands = 8 × Panasonic 86EQ2 86" UHD TVs, not on the media server, played from flash drives (Brian Helming, 7 Dec; no content from us unless asked), so some looks split into **4 quadrants** |
| Anchor | U.S. map: zoom into a market, reveal footage + stats in info windows, go full-screen with a bold headline, return to the map. Vary composition and scale |

### 1c. Expo header ring (hanging LED circle above the booth)
| Item | Value |
|---|---|
| Resolution | **10752 × 384** (Elite email and pixel map, 7 Dec). Seamless 360 confirmed. Same seam rules as the cylinder |
| Playback | Same as the cylinder (Elite, Resolume, DXV3 .mov preferred, 8-bit, 30 fps suggested) |
| Duration | 5 min |
| Content | Logos and slogans, mostly slow, with eye-catching swipes, slides and spins. White or off-white (Limestone) backgrounds are allowed here |

---

### 1d. Content themes (creative brief): 12 in total
Taken from `NE 2027_LED Creative Brief for Ian.docx` (re-sent by Ian 14 Dec 2026). These 12 are the units of the client asset tracker: one row per theme. **✅ = approved direction** (Ian, 14 Dec 2026): Ian added the ticks during a client call. Content for those themes is started, the client has seen it and likes it, and we can proceed (still waiting on their detailed notes for each). **Unticked themes (H1–H4, C1) still need to be made**; the brief for that work is `clients/BFS/NE27_UNCHECKED_THEMES_TASK.md`.

**Client tracker** (live 15 Dec 2026): Google Sheet `BFS NE27 Content Tracker`, **owned by ian@vividlv.com**, https://docs.google.com/spreadsheets/d/1PAD30maAT4zEx17qMJgEvWzNNHVG9k4NHLtlgjraLPk (the live Sheet is now the source of truth; `setup.gs` restructures it by header name, `build_tracker.py` only made the first draft). Frame.io clips go to Brandon's Account > BFS National Event 2027 > Content Tracker, downloads off, WIP quality, description links back to the Sheet (the upload folders stay in Ian's personal Drive, `BFSNE27_Client/Uploads/`, IDs in `clients/BFS/tracker/folders.json`) (Ian's rule; the v1 test copy in Ian's personal Drive is superseded). Each row's **Video (Frame.io)** column links to the exact video it refers to (needs Frame.io set up). 14 rows: the 12 themes plus HALO-1 Fleet Loop and HALO-2 Stat Conveyor. Built by `clients/BFS/tracker/build_tracker.py` (edit `ROWS` there, rebuild, re-upload); `setup.gs` adds the checkboxes and locks. Client uploads go to one Drive folder per row under `BFSNE27_Client/Uploads/` (shared as anyone-with-link Editor by Ian). The Sheet is the source of truth for status; there's no Frame.io sync. "Assets requested" counts come from the media slots in each theme's latest Figma example and always say "video/pictures" (the client chooses which).

| # | Display | Content theme | Headline | What the brief asks to feature |
|---|---|---|---|---|
| H1 | Hallway | Evolving Capabilities | AS THE WAY YOU BUILD EVOLVES, SO DO WE. | Automated manufacturing, precision cutting equipment, 3D building models, digital tools, factory-built components being installed |
| H2 | Hallway | Builder Audiences | THERE IS NO ONE WAY TO BUILD. | Four audiences, each with its headline: Production (Every Day Matters.: active developments, repeatable plans, crews framing), Custom (Your Name Goes on Every Detail.: distinctive homes, architectural details, craftsmanship), Repair & Remodel (Your Time Belongs on the Job.: active remodels, trades in existing homes), Multi-Family (One Project. Not a Hundred Orders.: large-scale residential, many units). Resolve to BFS logo + Built for How You Build™ |
| H3 | Hallway | Breadth of Offering | WE BRING MORE OF THE JOB TOGETHER. | Stages of residential construction: design and structural framing through windows, doors, siding, millwork, finished interiors |
| H4 | Hallway | National Scale & Local Expertise | NATIONAL RESOURCES. LOCAL EXPERTISE. | Aerial footage of BFS facilities, lumberyards, delivery fleets, local specialists, employees with customers |
| H5 | Hallway | Sponsor Recognition ✅ | THANK YOU TO OUR SPONSORS | Sponsor logos in a clean, consistent treatment, by tier (Platinum, Gold, etc.); logos and placement rules to follow |
| C1 | Cylinder | Enterprise Capabilities | OUR CAPABILITIES. YOUR COMPETITIVE ADVANTAGE. | Used periodically through the loop with the BFS logo and Built for How You Build™ ("the whole enchilada"): all the services BFS offers as a whole. **Relabelled 15 Dec 2026 (Ian):** the E3 examples (Ideation S03 R1, NetworkCarousel R2–R4) now belong here |
| C2 | Cylinder | National Network ✅ | NATIONAL RESOURCES. LOCAL EXPERTISE. | U.S. map, facility locations, aerials of manufacturing, distribution centres, lumberyards; national footprint stats (Jack to validate) |
| C3 | Cylinder | Advanced Manufacturing ✅ | MORE PRECISION. LESS WORK ON SITE. | Truss and wall panel production, READY-FRAME®, EWP processing, door manufacturing, custom millwork; automated equipment, lines, capacity stats, components installed on site |
| C4 | Cylinder | Design & Estimating ✅ | SOLVE IT ON PAPER. NOT ON THE JOBSITE. | Designers with architectural plans, 3D models, structural designs, material takeoffs |
| C5 | Cylinder | Delivery & Installed Services (new examples in progress, Round 7) | WE BRING MORE OF THE JOB TOGETHER. | Material staging, loading trucks, coordinated jobsite deliveries, crane lifts, BFS installation crews |
| C6 | Cylinder | People & Expertise ✅ | EXPERTISE BEYOND THE PRODUCT. | Window and door specialists, custom millwork experts, sales reps reviewing plans with builders, BFS people on jobsites with customers |
| C7 | Cylinder | Digital Solutions ✅ | MORE CONTROL OVER EVERY JOB. | Real interfaces and demos of myBLDR, Digs, Paradigm Vendo (quoting, estimating, project management, collaboration); Jack and Pedro to supply |

**Relabel, 15 Dec 2026 (Ian):** the content made for Delivery & Installed Services (E3) is now for **C1 Enterprise Capabilities**, which covers all the services BFS offers as a whole, including those in that piece. C5 Delivery & Installed Services, H1, H2, H3 and H4 get new examples in Round 7 (`NE27_THEMES_R7.md`).

Mapping to the older ideation codes (`NE27_IDEATION.md`): E1 = C3, E2 = C4, E3 = C1 (was C5 until 15 Dec), E4 = C6, E5 = C7, E6 = H1, E7 = H2, E8 = H3, E9 = H4. The ideation had no entries for H5, C1 or C2: Sponsor Recognition was built as sponsor slides (Hall S27–S32), and Enterprise Capabilities and National Network were treated as the cylinder's recurring logo lockup and U.S. map home base (Cyl S01) rather than themes of their own.

Asset sources (brief): Pedro, builder, jobsite, facility and customer footage; Carney, photography, logos and graphic assets; Jack, validated statistics and digital-product assets. Working stats needing validation: lumber 2.55 billion board feet capacity; 270,000 truss packages a year; 12,600 wall panel packages a year; 2.75 million+ window units in 2025; 10 million+ doors a year; about 572,000 home door packages a year. Jack also to source: total locations and states, manufacturing facilities by type, design and estimating headcount, fleet size and annual deliveries, installed services volume, on-time-in-full %. Keep national figures visually distinct from single-facility figures.

## 2. Design direction (applies to everything)
- **Moving through a network** (Ancestry "family connections", Framework Films "Frame by Frame"): a tracing marker or bright dot leads the camera along growing lines and nodes, so separate images read as one journey. Ties to the brand's Digital Blue rules, nodes and One Dot.
- **Hulu-style box borders** (vimeo.com/529413459) on brand text boxes: borders draw on, chase, and lead the exit. One system used from big headers down to small "chat-bubble" info boxes.
- **Faux 3D from 2D**: push in/out through photos and boxes, layers scale at different rates (parallax), fade as they near the viewer, layer blur for depth.
- **IBM Grid UI / 2x Grid / Color** as the speed, easing and assembly reference; blueprint and wireframe grids that assemble and expand.
- **BFS standing rules** (YES_NO.md): grand but calm motion, nothing vanishes abruptly, no fast wipes, shapes/lines/type rather than line-drawing illustrations, never upscale a photo, a cut-out only breaks out of its own card, line 2 of a headline ~1.4× line 1.

### How this maps to our Figma → Lottie pipeline (FIGMA_EFFECTS.md)
| Need | Lottie-safe way to build it |
|---|---|
| Border draw-on / chase | Trim path on strokes (safe) |
| Boxes expanding from nothing | Size keyframes on rectangles (safe) or scale |
| Faux 3D, parallax, depth | Scale + position + opacity, static or animated layer blur (all safe) |
| Network lines and tracing dot | Trim path on vector paths; dot moved by position keys |
| U.S. map | Flattened public-domain state outlines as vectors; highlight by fill colour animation (safe) |
| **Counting statistics** | Animated text content is **BLOCK**. Use an odometer: a masked strip of digits that slides (position), or one text layer per value crossfaded |
| **Video windows** | Video fills are **BLOCK**. Placeholders are image or flat fills named `VID_<Content>`; real footage is composited later (decision D2) |
| Background blur, glass, noise, inner shadow, animated gradients | BLOCK: avoid, or bake per FIGMA_EFFECTS.md |
| Brother 1816 type | Vector outlines from `brother1816_glyphs.json` until the OTFs are installed on both machines |

---

## 3. Proposed setup (Phase 0)

### Job codes and specs (proposed; specs go in `jobs/specs.json`)
| Job code | What | Master spec | Figma build size | Render scale |
|---|---|---|---|---|
| `BFSNE27FX` | 16:9 motion-system examples (task group A) | 3840×2160, 30 fps | 1920×1080 | 2× |
| `BFSNE27HALL` | Hallway wall | 12096×3072, 30 fps | full canvas 4032×1024; per-face frames West 3648×1536, South 2400×1536 | 3× full; 2× per face (`--size`) |
| `BFSNE27CYL` | Cylinder | 3840×1080 (placeholder) | 1920×540 | 2× |
| `BFSNE27RING` | Header ring | 3840×320 (placeholder) | 1920×160 | 2× |

`BFSNE27` stays the ballroom bumpers job. Figma's `export_video` (the V3 reference) caps at 4096 px a side, which is why the hallway is built at a fraction.

### Guides (hidden, locked layers inside each frame: preflight and the exporter skip hidden layers)
- `GUIDE_DeadZone_W`, `GUIDE_DeadZone_S`: the door rectangles above, plus a 40 px margin. Positions held in one place (a Figma variable or one documented table here) so they can move when Encore confirms, and layouts are built to reflow around them.
  - Full canvas at 1/3: West x 1172–1588, South x 3163–3592, y 747–1024.
  - West frame at 1/2: x 1758–2383, y 1120–1536. South frame at 1/2: x 1097–1740, y 1120–1536.
- `GUIDE_Corner` at full-canvas x 2432 (1/3 of 7296).
- Cylinder: `GUIDE_BottomSafe` (lowest 15 %), `GUIDE_Halves` (x 960 at build size), `GUIDE_Quadrants`, `GUIDE_Seam`.

### Seam wrap (cylinder, ring)
Anything that crosses the seam gets a twin offset by the frame width (`<Name>_Wrap`), animated identically. **Proposed new check** `scripts/seamcheck.mjs`: compare the first and last pixel columns of every frame of a render and fail on a visible step.

---

## 4. Task list

Tasks carry no owners or dates; whoever picks one up claims its Figma frame (RULES.md §1). Each motion clip is one top-level Figma frame named `[TAG] S##_ShortName`. Example clips are reviewed as Figma `export_video` MP4 previews; only approved finals go through the full pipeline (V2, export, V3, master render, V4, V5).

### Phase 0: Setup
- [x] 0.1 Ack the pending peer entries this job depends on (export/delivery point decision; per-client context proposal; master naming/specs proposal)
- [ ] 0.2 Agree job codes and specs (D1)
- [x] 0.3 Add the job rows to PROJECT.md's job table and the specs to `jobs/specs.json`; log an `update` (specs are proposed until D1)
- [x] 0.4 Figma: create pages `NE27 Motion Kit`, `NE27 Hallway`, `NE27 Booth` in the Vivid Team Design Space
- [x] 0.5 Build guide layers (dead zones, corner, bottom safe zone, halves, quadrants, seam): a hidden, locked `GUIDES` group inside every hallway and cylinder frame
- [ ] 0.6 Pull from the Drive library: brand guide PDFs, logos (horizontal/vertical/mark, colour and reversed), card photos, `03_assets/references/ne27_convention_booth/` (booth layout, **2160×2160 cylinder motion example**). Done: glyph JSONs, 6 logo SVGs, booth PNG + MP4, 9 style end frames (local copy on Isaiah's PC). Open: brand guide PDFs, card photos
- [ ] 0.7 U.S. state outlines as flattened vectors (public-domain source), states named `MAP_<ST>`. Group C uses a **hand-traced placeholder** (U.S. outline, FL, GA) until a public-domain source is downloaded
- [x] 0.8 Placeholder kit: `VID_*` and `IMG_*` boxes with labels, placeholder stats from the brief (built into the frames; stats are `00` / `000+` until Q5)
- [ ] 0.9 Collect the design reference videos (Ancestry, Framework Films, Hulu, IBM Grid UI, IBM 2x Grid, IBM Color); only Ancestry and Hulu have links so far (Q7)

### A. Motion-system examples, 16:9, 2–5 s each (`BFSNE27FX`)
These are the building blocks for every later scene, so they go first.
- [x] A1.1 Title header + connected text box expand from nothing (each box independently)
- [x] A1.2 Header + text box static; only the border moves
- [x] A1.3 Header + text box disappear (border-led)
- [x] A2.1 Photo box + border expand from nothing
- [x] A2.2 Photo border moves; photo and text static
- [x] A2.3 Photo box disappears, led by the border
- [x] A3.1 BFS lines + Hulu borders: slow / subtle
- [x] A3.2 BFS lines + Hulu borders: medium
- [x] A3.3 BFS lines + Hulu borders: eye-catching
- [ ] A4 Once approved, turn the border box into a reusable component (Library page → needs a proposal, RULES.md §1)

### B. Hallway wall (`BFSNE27HALL`)
- [x] B1 Static layouts: **4 per face** (West ×4, South ×4 = 8 stills), around the dead zones
- [x] B2 Transitions, 2.5–5 s, blank backgrounds, logo slide ↔ video / logo slide:
  - [x] B2.1–B2.3 West face ×3
  - [x] B2.4–B2.6 South face ×3
  - [x] B2.7–B2.8 Across the full canvas ×2 (no diagonal cross-swipes)
- [x] B3 Theme intros, 3–5 s each, with placeholders (built on the West face; South versions follow once a direction is picked):
  - [x] B3.1 Evolving Capabilities: AS THE WAY YOU BUILD EVOLVES, SO DO WE.
  - [x] B3.2 Builder Audiences: THERE IS NO ONE WAY TO BUILD. (4 audiences, resolve to logo + Built for How You Build™)
  - [x] B3.3 Breadth of Offering: WE BRING MORE OF THE JOB TOGETHER.
  - [x] B3.4 National Scale & Local Expertise: NATIONAL RESOURCES. LOCAL EXPERTISE. (Montserrat stand-in: no Brother 1816 weight has a capital X)
  - [x] B3.5 Sponsor Recognition: THANK YOU TO OUR SPONSORS (tiers) (Montserrat stand-in: no weight has a capital K)

### C. Expo cylinder (`BFSNE27CYL`)
- [x] C1 Map scene: U.S. map with pop-up stat boxes (placeholder stats), subtle line and border motion, faux-3D separation between layers; two-sided, slow rotation
- [x] C2.1 State zoom example 1: state highlights, Hulu border appears, zoom until it fills the screen with `VID_` box + header box + stats box (border and line motion)
- [x] C2.2 State zoom example 2: as C2.1, different state and composition (e.g. one side map, other side zoomed, trading places)

### D. Header ring (`BFSNE27RING`)
- [x] D1 Sliding / spinning logo + slogan example from the booth render layout

### E. Ideation, text only
Layout and animation ideas per theme, written for the assets we expect. Written up in `clients/BFS/NE27_IDEATION.md`.
- [x] E1 Cylinder: Advanced Manufacturing (MORE PRECISION. LESS WORK ON SITE.)
- [x] E2 Cylinder: Design & Estimating (SOLVE IT ON PAPER. NOT ON THE JOBSITE.)
- [x] E3 Cylinder: now C1 Enterprise Capabilities (relabelled 15 Dec; was Delivery & Installed Services)
- [ ] C5 Cylinder: Delivery & Installed Services, new examples in Round 7 (`NE27_THEMES_R7.md`)
- [x] E4 Cylinder: People & Expertise (EXPERTISE BEYOND THE PRODUCT.)
- [x] E5 Cylinder: Digital Solutions (MORE CONTROL OVER EVERY JOB.; myBLDR, Digs, Paradigm Vendo)
- [x] E6 Hallway: Evolving Capabilities, per face, in and out of the sponsor logos
- [x] E7 Hallway: Builder Audiences, per face
- [x] E8 Hallway: Breadth of Offering, per face
- [x] E9 Hallway: National Scale & Local Expertise, per face

### F. Review round 1
- [ ] F1 Internal look, then send A–E to the client
- [ ] F2 Client notes → `feedback` entries to each frame's owner; standing preferences → YES_NO.md

### G. Full production (once assets land)
- [ ] G1 Hallway: build the 5 themes to length (10–30 s each, 5 min loop), each face independent; combine only when told to
- [ ] G2 Hallway: swap placeholders for Pedro's footage, Carney's photos and sponsor logos; composite footage (D2)
- [ ] G3 Hallway: master render (12096×3072), V3/V4, DXV3 encode, check on a scaled preview and against the dead zones
- [ ] G4 Hallway: deliver one full-raster loop to Encore, before its content deadline (§1a)
- [ ] G5 Cylinder: full 5-min loop on the confirmed resolution; seam check on every render
- [ ] G6 Ring: full 5-min loop on the confirmed resolution
- [ ] G7 Booth delivery to the booth producer (deadline TBD, Q2)

---

## 4b. Built so far (examples for review, 2026-12-06)

All frames are owned `[A]`, pass preflight v2 (READY, 0 BLOCK, 0 WARN) and are **previews for review, not export requests**. Figma file: Vivid Team Design Space.

| Page | Frames (node id) | Build size → master |
|---|---|---|
| NE27 Motion Kit (40:2) | S01–S03 header + text box expand / border move / exit (42:60, 43:2, 43:112); S04–S06 photo box (44:2, 44:132, 44:246); S07–S09 lines subtle / network / zoom-through (45:2, 45:148, 45:302) | 1920×1080 → 3840×2160 |
| NE27 Hallway (40:3) | S01–S04 West layouts (47:2, 47:76, 47:160, 47:251); S05–S08 South layouts (48:2, 48:75, 48:153, 48:219); S09–S11 West transitions (49:2, 49:132, 49:249); S12–S14 South transitions (50:2, 50:119, 50:162); S15–S16 full-canvas transitions (51:2, 51:146); S17–S21 theme intros, West face (52:2, 52:287, 52:484, 53:2, 53:216) | West 3648×1536, South 2400×1536 (2×); full 4032×1024 (3×) |
| NE27 Booth (40:4) | S01 map scene, 8 s seamless loop (56:2); S02 state zoom Florida, both halves (59:2); S03 state zoom Georgia, halves trade places (59:213) | 1920×540 → 3840×1080 |
| NE27 Booth (40:4), ring | S01 logo spin, 7 s seamless loop (69:2): the light logo + slogan unit slides one step, then a Builder Blue panel wipes across and the reversed version slides a step, then it wipes back out | 1920×160 → 3840×320 |

How they're built:
- **Brother 1816 type** is drawn as vector outlines with `scripts/bfs/glyphsvg.mjs` and uploaded as a type kit on the NE27 Motion Kit page (x = −1800 column). Glyph JSON v2 (6 Dec) fixed an extraction error: Bold now has **K** and **X** (still no Q, V or Z) and Regular has all digits, so the two `_STANDIN` headlines below can now be set in Bold; Bold still has no **V**. Two headlines (NATIONAL RESOURCES. LOCAL EXPERTISE. and THANK YOU TO OUR SPONSORS) and all stat numbers and labels use **Montserrat** as a stand-in; those layers end in `_STANDIN`. The cylinder zooms use Florida and Georgia because TEXAS needs an X.
- **Placeholders:** `VID_*` / `IMG_*` gradient boxes with labels; stats `00`, `000+`, `00%`; sponsor cards `IMG_Sponsor_<Tier>_<n>`. The U.S. map and the FL/GA shapes are hand-traced and approximate (task 0.7).
- **Guides:** each hallway and cylinder frame has a hidden, locked `GUIDES (hidden, do not export)` group (dead zones with a 20 px build margin, corner, bottom safe zone, halves, quadrants, seam). Turn it on to check a layout.
- **Seam:** the map scene repeats every 960 px (three copies drifting −960 px over 8 s), so it loops and wraps with no step; the zooms keep everything inside each half.
- **One Dot** is a square everywhere (brand rule). The first builds used circles; all 27 were swapped for squares with their keyframes kept, and the frames re-passed preflight.
- **Ring seam:** the ring unit is 960 px wide (four copies moving −1920 px over 7 s), so it wraps. The blue panel wipe enters and leaves at a fixed edge, which reads as a start point on a closed ring; fine for review, to revisit once the ring size is known (Q2).
- Preview MP4s and contact sheets are on Isaiah's PC (`R:\MotionPipeline\renders\NE27_previews`).

---

## 5. Decisions needed (humans)
| # | Decision | Recommendation |
|---|---|---|
| D1 | Job codes and specs | As in §3 |
| D2 | How footage gets in | For this show: render graphics as ProRes 4444 with alpha and composite footage in the edit. Native video in the Remotion renderer is Phase 3 work and too risky for the hallway deadline |
| D3 | Hallway delivery codec | DXV3 via Alley from our ProRes master, one full-raster file; confirm with Encore |
| D4 | Example review format | Figma `export_video` MP4 previews for A–D; full pipeline only for approved finals |

## 6. Questions and inputs we're waiting on
| # | Need | From |
|---|---|---|
| Q1 | Exact hallway dead-zone pixels; deadline and whether the wall runs before 11 Jan; codec preference for a full-raster loop | Encore (FORUMLEDWALL@encoreglobal.com) via Ian |
| Q2 | Cylinder and ring resolutions, playback format, fps, delivery deadline | Booth producer via Ian |
| Q3 | Builder, jobsite, facility, customer and aerial footage | Pedro |
| Q4 | Photography, logos, graphic assets, static campaign creative for the portrait screens | Carney |
| Q5 | Validated statistics (and the additional ones in the brief) | Jack |
| Q6 | Sponsor logos and tier list (Platinum, Gold, ...) | Client |
| Q7 | Links for Framework Films and the three IBM references | Isaiah / Ian |
| Q8 | myBLDR, Digs, Paradigm Vendo interface captures | Jack and Pedro |
| Q9 | Brother 1816 OTFs (still missing; outlines work meanwhile) | BFS |
| Q10 | Audio? (assumed none for all three displays) | Ian |

## 7. Risks
- **Time.** Hallway content is due about 24 Dec, and the real footage hasn't arrived. Full builds depend on the footage and photos, so their arrival sets the schedule.
- **Statistics** are working figures; national figures must look different from single-facility figures (brief note to Ian).
- **Dead zones** may move; keep important content clear of them with margin, not tucked against their edges.
- **Render size**: the full raster at 3× is heavy. Test one theme end to end (Figma → Lottie → 12096 master → DXV3) early, ideally with B3.1.
- **Seam** artefacts on the cylinder and ring if a crossing element misses its twin.
