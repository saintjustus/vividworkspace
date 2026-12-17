# NE27 content status board (one row per tracker theme)

**Every agent and chat: read this before NE27 work, and update your row when something changes** (new primary design, new clip, link change, parked frames). Commit, then log with `ctx.mjs log`. Last updated 16 Dec 2026 by Agent B (house-frame chat: H1 + C3 confirmed).

Live tracker (client-facing Sheet, owner ian@vividlv.com): https://docs.google.com/spreadsheets/d/1PAD30maAT4zEx17qMJgEvWzNNHVG9k4NHLtlgjraLPk
Frame.io: Brandon's Account › BFS National Event 2027 › **Content Tracker** (old clips in its `_Previous versions` subfolder).

> **Organisation audit, 16 Dec 2026:** `NE27_ORG_AUDIT.md` lists where every NE27 frame, clip and folder is, the gaps found (old clips visible on the public Content Tracker share, a stale Sheet Status, door guides out of date on S39–S53, S57 and the Transitions page, and more), and a proposed fix plan waiting on Ian. Until those fixes land: hallway-size frames are on **NE27 Hallway Combined (28) and Transitions (16)**, not only the first page.

## Rules for keeping it clean
- **One primary design per theme.** When a new design becomes primary, move the old frames (with captions) to Figma page **🗄 Parked (not in use)**, renamed `… (previous version, superseded YYYY-MM-DD: reason)`, and put a dated note on that page.
- **Clips:** only the latest clip of each theme is in Frame.io › Content Tracker, named `<row> <theme> v###.mp4`, Notes field = WIP note + tracker link. Older clips move to `_Previous versions`; old Drive review copies move to the job's `_archive` (rclone move, never delete).
- **Tracker links:** the Video (Frame.io) column holds a **public Frame.io share link with downloads off**, one per clip (no Frame.io sign-in for clients). A theme being remade has no link.
- **Who edits what in the Sheet:** column D (Video) belongs to the tracker/Frame.io chat; asset notes columns (BFS Notes, ESP Notes) to whoever is updating asset requests. Say in the log when you change the Sheet.
- **Content Board (Ian, 16 Dec):** Figma page **★ Content Board (by screen area)** is the review page: big header per screen area (Hallway, Cylinder, Halo), one block per tracker row, a green **CONFIRMED CONCEPT** band first, then a yellow **TO REVIEW** band. Confirmed = Ian picked it (it has a clip on the tracker); "good" in a comment does **not** mean confirmed. To review holds only the latest versions of that theme, max 3; when a newer version lands, drop the oldest copy. Everything on it is a REVIEW COPY: change the original, then refresh the copy. The old round-by-round board is now page **Review Board archive (by round)** (kept, not deleted). Each block has a **REVIEW NOTES** box on its left (text layer `Notes_Text`) where Ian and Isaiah type revision notes: **every agent reads these boxes before revising a theme**. Like the old Review Board (Ian, 17 Dec): copy each note word for word into `NE27_BOARD_NOTES.md` (date, theme, status Done/Open/Waiting), log it, then **clear the box** back to its placeholder. The board only holds new notes; the record and open items live in `NE27_BOARD_NOTES.md`.
- **ESP Notes format (Ian, 16 Dec):** no "TBD". First line is `Asset Ideas: …` (the possible assets from that row's creative brief); any other note goes below it after a blank line.

## Status

| Row | Theme | Primary design (Figma) | Clip in tracker | Frame.io link | State |
|---|---|---|---|---|---|
| H1 | Evolving Capabilities | **Confirmed 16 Dec (Ian): `[B] S54_H1C3_HouseFrame_A_DrawingSet`** (503:2, NE27 Hallway Combined, column x 31200), all-white drawing set (Navy on Limestone), 24 s, preflight READY, door check clean (`NE27_HOUSEFRAME_REFS.md`). Copy in Confirmed on the Content Board. Alternates on the same column: S55 blueprint (rebuilt for C3 as cylinder S08), S56 mixed. Earlier candidates S40, S41, S51 still in To review | H1 Evolving Capabilities v004 (Figma export, 4032×1024) | f.io/WoNCNsim | Confirmed concept |
| H2 | Builder Audiences | **Confirmed 16 Dec (Ian): `[B] S52_H2_Audiences_CarouselTakeover_R8`** (475:2), slowed 1.5× per Ian's H2 note (26 s → 39 s), door cutouts checked against the Forum spec (clear). Copy in Confirmed on the Content Board | H2 Builder Audiences v001 (Figma export, 4032×1024) | f.io/Hw9B5uoq | Confirmed concept |
| H3 | Breadth of Offering | **R9 `[B] S57_H3_Breadth_FlyThrough_R9` (507:5) built 16 Dec** from Ian's H3 board note: 30 s, everything slower, camera drifts in a new direction at each stage (World_Camera group: pan/tilt/turn), S48 light-field depth layers, flat timeline replaced by a perspective 'coaster' track with moving ties and stage riders. Preflight READY (0 BLOCK, 22 WARN). Planned upgrade later in Remotion + three.js. Earlier: R8 S53, R7 S45–S47 (Ian: S46, S47 good) | none | none | Needs review |
| H4 | National Scale & Local Expertise | **R9 built 16 Dec** in S48's 3D light-field look (Ian: build 3 concepts that serve the line): `[B] S58_H4D_National_ConstellationToLocal`, `S59_H4E_National_StreamsToLocal`, `S60_H4F_National_RackFocusToLocal`, all preflight READY, on the Content Board (`NE27_THEMES_R9.md`). Earlier: R7 S48–S50 (Ian on S48: 3D good, no concept) | none | none | Needs review |
| H5 | Sponsor Recognition | **R9 built 16 Dec:** `[B] S61_H5_Sponsors_TierGrid_R9` (512:5) from S37's layout: tier words in Brother 1816 Bold (Builder Blue), strict logo sizes per tier, same size on both faces (South gets more scenes), nothing held over doors; spec in `NE27_SPONSOR_LOGO_SPEC.md`. Border layout examples `[B] S62_..._A_BlueprintRuler`, `S63_..._B_Roofline`, `S64_..._C_LightSweep` (6 s border loops). All four preflight READY. Earlier: S37 R6 (Isaiah), S27–S32 | none | none | Needs review |
| C1 | Enterprise Capabilities | E3 Network Carousel R4 (Ideation, `[B] S03_C1_EnterpriseCap_NetworkCarousel_R4`). This is the former Delivery & Installed Services clip, now Enterprise Capabilities (Ian, 15–16 Dec). **Open: on-screen headline is wrong** (still WE BRING MORE OF THE JOB TOGETHER.; brief says OUR CAPABILITIES. YOUR COMPETITIVE ADVANTAGE.). Ian: fix later, not now | IDEA S03 v004 | f.io/UsiTtCFz | Needs review |
| C2 | National Network | Cyl S04 Mission Control (R6 R3) | CYL S04 MissionControl3D v007 | f.io/SjG1qwQm | Awaiting assets |
| C3 | Advanced Manufacturing | **Confirmed 16 Dec (Ian): `[B] S08_C3_HouseFrame_BlueprintAssembly`** (524:7191, NE27 Expo Cylinder): the hallway S55 blueprint house-frame rebuilt at 2303×864 (render 2× = 4606×1728), seamless wrap, C3 headline only (twice, half a turn apart), 24 s, preflight READY. Copy in Confirmed on the Content Board. Old primary E1 Precision Scan R2 parked 16 Dec (Parked › CYLINDER) | C3 Advanced Manufacturing v003 (Figma export, 4606×1728) | f.io/H6NHKvDV | Confirmed concept |
| C4 | Design & Estimating | E2 Blueprint R4 | IDEA S02 v004 | f.io/xxk69KTt | Awaiting assets |
| C5 | Delivery & Installed Services | **Needs a new video** (the earlier Delivery clip became C1, Ian 16 Dec). Round 7 cylinder S05–S07 built 15 Dec (page NE27 Expo Cylinder, preflight READY) are the candidates | none | none | Needs review |
| C6 | People & Expertise | E4 People Quadrants R4 | IDEA S04 v004 | f.io/7r-UhKfz | Awaiting assets |
| C7 | Digital Solutions | E5 Interface Grid R4 | IDEA S05 v004 | f.io/kyerGqee | Awaiting assets |
| HALO-1 | Halo: Fleet Loop | Halo S06 R6 Fleet Loop | none (not rendered) | none | Needs review |
| HALO-2 | Halo: Stat Conveyor | Halo S04 Stat Conveyor | RING S04 v001 | f.io/O06QLzHN | In progress |

## Figma pages: where to look (cleaned 15 Dec 2026)
Working pages hold **only the current design for each theme plus what is under review now**. Everything older is on **🗄 Parked (not in use)**, never deleted, in three sections: HALLWAY, CYLINDER, OTHER JOBS. Each group has a label saying what replaced it, and each frame name ends "(previous version, parked 2026-12-15: superseded by …)" or "(earlier round …, not rejected)".

| Page | What's on it now |
|---|---|
| ★ Content Board (by screen area) | Review copies of every tracker row: Confirmed Concept + To review (latest only, max 3). Built 16 Dec |
| Review Board archive (by round) | The old ★ Review Board, Rounds 1–6, kept for the record |
| NE27 Hallway Combined | H1+C3 house-frame S54–S56 (column x 31200), H1–H3 Round 8 (S51–S53, column x 26696), H1–H4 Round 7 (S39–S50), H5 [A] S37 R6, hero [A] S38 R6 R3 |
| NE27 Expo Cylinder | C2 [A] S04 R6 R3, C3 confirmed S08 house-frame (x 18609), C5 Round 7 (S05–S07), map home base S01 R2 |
| NE27 Ideation Examples | Cylinder themes, latest round only: C4 E2 R4, C1 S03 R4, C6 E4 R4, C7 E5 R4 (C3 E1 R2 parked 16 Dec) |
| NE27 Expo Halo | unchanged (S01–S06) |
| NE27 Hallway (old split pages, empty) | empty; its [A] S01–S21 West/South frames are in Parked › HALLWAY. Ian (15 Dec): don't merge the pages yet |

Parked on 15 Dec: hallway S01–S14 (v001, 7 Dec, earlier round), S27–S32 (superseded by S37), S38 R1–R2, A's split S01–S21; cylinder S01 R1, S02–S03 state zooms (earlier round), S04 R1–R2; ideation E2/E4/E5/C1 R1–R3, Cutout_Test. **When a new design becomes primary, park the old one into the matching section the same way.**

Round 7 detail: `clients/BFS/NE27_THEMES_R7.md`. Plan and theme table: `clients/BFS/NE27_LED_PLAN.md` §1d.
