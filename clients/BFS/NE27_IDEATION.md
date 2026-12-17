# BFS NE27: theme ideation (plan task E, text only)

> **Historical record (17 Dec 2026).** This file describes an earlier round and is kept for reference only. Current state lives in `NE27_STATUS.md` (status board), `NE27_ORG_AUDIT.md` (where everything is) and `NE27_BOARD_NOTES.md` (open review notes). Since 17 Dec, rows are named HALL-1…5, CYL-1…7 and HALO-1/2, not H#/C#.

Layout and animation ideas for each theme, written for the assets we expect: Pedro's footage (Q3), Carney's photos (Q4), validated stats (Q5), sponsor logos (Q6) and app captures (Q8). Each idea reuses a building block that's already built and previewed (plan §4b). The block names below are Figma frames:
- Kit page: Kit S01–S09.
- Hallway page: Hall S01–S21.
- Booth page: Cyl S01–S03, Ring S01.

These are proposals for review, not decisions.

## Ground rules that shape every idea
- **Calm motion.** Nothing vanishes abruptly and there are no fast wipes. The border leads every entrance and exit (Kit S01–S06).
- **One system at every scale:** header box with One Dot, Hulu-style border with square corner nodes, Builder Tab, Digital Blue rules and nodes.
- **Cylinder** (3840×1080 placeholder, two-sided, seamless):
  - Each idea runs as two mirrored halves, or as one half that trades places with the other (Cyl S03).
  - Text stays above the bottom 15 %.
  - No large white fields.
  - Each theme returns to the U.S. map (Cyl S01) at the end, so the 5-minute loop has a home base.
- **Hallway** (West 7296 + South 4800):
  - Each face works on its own, and content keeps clear of the door dead zones.
  - Every theme starts from, and returns to, the sponsor logo slide (Hall S04 / S08), using the transitions Hall S09–S16.
  - Each theme gets its own intro (Hall S17–S21).
- **Statistics:** counting numbers are built as odometers (a masked strip of digits that slides) or as crossfaded layers, never as animated text. National figures and single-facility figures get different looks:
  - National figures: big Accent Blue stat boxes.
  - Single-facility figures: small Builder Blue "chat-bubble" boxes pinned to a map node.

## Type check: which headlines Brother 1816 can set today
Line 1 is Medium and line 2 is Bold, per the brand guide. Glyph JSON v2 (6 Dec) fixed an extraction error: Bold now has K and X (still no Q, V or Z), Regular has R and all digits, Medium still has no C, J, K or P.

| Theme | Headline | Sets cleanly? | Until the OTFs arrive (Q9) |
|---|---|---|---|
| E1 | MORE PRECISION. / LESS WORK ON SITE. | No (Medium lacks P, C; no K anywhere) | Montserrat stand-in |
| E2 | SOLVE IT ON PAPER. / NOT ON THE JOBSITE. | No (Medium lacks P; Bold lacks V) | Line 1 in ExtraBold, or a stand-in |
| E3 | WE BRING MORE OF THE / JOB TOGETHER. | Yes | Built (Hall S19) |
| E4 | EXPERTISE / BEYOND THE PRODUCT. | No (no X anywhere) | Montserrat stand-in |
| E5 | MORE CONTROL / OVER EVERY JOB. | No (Medium lacks C; Bold lacks V) | Line 1 in Bold, line 2 in ExtraBold, or a stand-in |
| E6 | AS THE WAY YOU BUILD EVOLVES, / SO DO WE. | Yes, with that split | Built (Hall S17) |
| E7 | THERE IS NO / ONE WAY TO BUILD. | Yes | Built (Hall S18) |
| E9 | NATIONAL RESOURCES. / LOCAL EXPERTISE. | No (no X anywhere) | Montserrat stand-in (Hall S20) |

Five of the eight need the real font files, which makes Q9 (the Brother 1816 OTFs from BFS) worth chasing now.

---

## Cylinder (`BFSNE27CYL`)

### E1 Advanced Manufacturing: MORE PRECISION. LESS WORK ON SITE.
Assets: plant footage (truss and wall-panel lines, saws, a crane setting a panel), plant photos, a component-plant count.
- **Open:** from the map (Cyl S01), the component-plant nodes light up in Safety Green one after another, and a trace line runs between them (Kit S08).
- **Zoom:** zoom into one plant (Cyl S02 move). The state shape becomes a blueprint grid (Hall S17 assembly) that draws a wall panel in Digital Blue lines.
- **Footage:** the line drawing fills in as the `VID_Plant` window grows out of it. The drawing reads as the plan and the footage as the real thing.
- **Headline:**
  - Line 1, MORE PRECISION., sits over the footage half.
  - Line 2, LESS WORK ON SITE., arrives on the other half while a crane clip plays there. The two halves read as "in the plant" and "on site".
- **Stats:** one national stat box (number of plants) and one single-facility bubble (panels per day at one plant).
- **Exit:** the border leads, the footage shrinks back into its node, and the scene returns to the map.

### E2 Design & Estimating: SOLVE IT ON PAPER. NOT ON THE JOBSITE.
Assets: estimating and design screen captures, plan drawings, a designer at a desk, a matching jobsite clip.
- **Split cylinder:** one half shows "on paper" (a blueprint grid with plan lines drawing on), the other half "on the jobsite" (footage).
- **Line 1 on the paper half:** a dimension line draws across a plan, and a Hulu border snaps around a highlighted room. The highlighted room becomes the line-1 header box.
- **Line 2 on the jobsite half:** the same room appears built, in footage. Line 2 lands in a header box placed where the plan box was, so the eye connects the two.
- **Trade places:** the halves trade places (Cyl S03), so viewers on both sides see both.
- **Stat (optional):** estimating volume, as a Builder Blue bubble.

### E3 Delivery & Installed Services: WE BRING MORE OF THE JOB TOGETHER.

> **Relabelled 15 Dec 2026 (Ian):** this content is now for **C1 Enterprise Capabilities** (all BFS services as a whole). New C5 Delivery & Installed examples: `NE27_THEMES_R7.md`.
Assets: delivery trucks, a crane, install crews, the Install Services composite (in `transfer`), the delivery-fleet stat.
- **Converging tiles** (Hall S19 idea, rebuilt for 1080 high): six tiles (truck, crane, framing, windows, millwork, install crew) drift in from around the cylinder at different depths and lock into one mosaic on each half. The headline builds beside it.
- **Map variant:** trucks are small Digital Blue squares that travel the network lines (Kit S08 tracer) from yards to jobsites. When one arrives, the tile for that delivery pops up as a chat-bubble box.
- **Exit:** the mosaic tiles separate and fly back out around the cylinder. Wrap twins are needed for any tile that crosses the seam.

### E4 People & Expertise: EXPERTISE BEYOND THE PRODUCT.
Assets: portraits and short clips of BFS people (sales, design, install), years-of-experience or team-member stats.
- **Portrait carousel:** portrait cards slowly circle the whole cylinder like a turntable (period equal to the frame width, as in Cyl S01). Each card has a name/role tab (Builder Tab style) on a Graphite chip.
- **Card focus:** at intervals, one card on each half moves forward. It scales up, the cards behind it gain a layer blur for faux 3D, and a Hulu border draws around it. The headline appears in a header box connected to the card by a short link line (Kit S01 layout).
- **Stats:** national headcount as a large stat box; "years in the market" as a bubble on the focused person.
- **Glyph note:** EXPERTISE needs X. Use the stand-in until Q9.

### E5 Digital Solutions: MORE CONTROL OVER EVERY JOB. (myBLDR, Digs, Paradigm Vendo)
Assets: app screen captures (Q8), device photos, product logos.
- **Device frames:** rounded-rectangle "device" frames built from the same border system, not photos of phones, so they scale cleanly. Each shows a screen capture as an `IMG_` placeholder until Q8 lands.
- **Product sequence:** three products, one at a time per half:
  - The device frame draws on.
  - The screen fills.
  - A Builder Tab names the product.
  - Two or three feature callouts pop out as chat-bubble boxes with leader lines (the Cyl S01 pop-up move).
- **Control idea:** a thin Digital Blue "control line" runs through all three devices as the tracer moves between them. At the end it closes into a loop around the headline.
- **Final beat:** the headline. "OVER EVERY JOB." lands as the three devices settle into a row.

---

## Hallway (`BFSNE27HALL`), per face

Each hallway theme runs 10–30 s on each face. Every theme opens from the sponsor logo slide with one of the transitions, plays its intro, runs a middle section, then returns to the logo slide. The West face (7296 wide) carries the fuller version; the South face (4800) runs a shorter cut of the same beats. A theme may cross the corner only in the full-canvas transitions (Hall S15/S16).

### E6 Evolving Capabilities
- **In:** sponsor logo slide → Hall S11 (the dot leads along the rule) → intro Hall S17 (the grid assembles, the header builds).
- **Middle:**
  - **West:** a "then → now" timeline along the rule. Three to four nodes, each opening a photo box (Kit S04) of a capability as it grew (prefab, digital tools, installed services). The dot travels node to node.
  - **South:** the newest capability only, as one feature video with a header and a stat.
- **Out:** the boxes exit border-first, the rule retracts into the One Dot, and the dot becomes the centre of the logo slide (Hall S14 move).

### E7 Builder Audiences
- **In:** logo slide → Hall S09 (the border expands into the video) → intro Hall S18.
- **Middle:**
  - **West:** the four audience cards (production, custom, remodel, multifamily) each get their turn as the hero. One card grows to a large video window while the others shrink to a filmstrip, then the next card takes over. It ends on all four in a row.
  - **South:** one audience per loop pass, rotating (the 5-minute loop plays the theme several times, so each pass can feature a different audience).
- **Out:** the cards resolve to the logo and BUILT FOR HOW YOU BUILD™ (the end of Hall S18), which is already a logo slide.

### E8 Breadth of Offering
- **In:** logo slide → Hall S16 (panels rise from the corner) → intro Hall S19 (the tiles converge).
- **Middle:**
  - **West:** the mosaic expands. Each tile opens in turn into a short product-category clip (trusses, wall panels, windows and doors, millwork, lumber, install services), with a Builder Tab label. Tiles return to the mosaic between clips.
  - **South:** a 2×3 grid in which one tile at a time brightens and plays, while the others hold dimmed photos.
- **Out:** the tiles fly back out at different depths, and the logo slide is behind them.

### E9 National Scale & Local Expertise
- **In:** logo slide → Hall S15 (the tracer runs the whole wall, the one beat that uses the corner) → intro Hall S20.
- **Middle:**
  - **West:** a U.S. network map across the face, nodes for markets, national stat boxes along the top band (locations, states, plants).
  - **South:** the "local" half. One market at a time zooms in from the map (the Cyl S02 move at hallway scale) to a local video, with a single-facility bubble stat.
  - The two faces play at the same time, so a walker sees national on one face and local on the other.
- **Out:** the local box shrinks back to its node, the network fades to the node field, and the logo slide returns.
- **Glyph note:** LOCAL EXPERTISE needs X; the stand-in is in Hall S20.

---

## Open points these ideas raise
- **Stat wording.** Each stat needs a short label (2–4 words) as well as its number. Ask for both with Q5.
- **Product names.** Confirm the product-category names for E3 and E8 with the client; the placeholders are guesses.
- **Footage durations.** E1, E3 and E4 lean on specific clips (crane, plant line, portraits). Tell Pedro which ones (Q3) so they're shot or pulled at a usable length (3–6 s each).
- **Sponsor placement.** E6–E9 assume the sponsor logo slide is the hallway's home base. Confirm that sponsors appear between every theme rather than once per loop.
