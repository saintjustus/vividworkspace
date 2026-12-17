# NE27 content status board (one row per tracker theme)

**Every agent and chat: read this before NE27 work, and update your row when something changes** (new primary design, new clip, link change, parked frames). Commit, then log with `ctx.mjs log`. Last updated 17 Dec 2026 by Agent B (rename to HALL/CYL/HALO, audit batches 1–3, no-live-push and drift rules).

Live tracker (client-facing Sheet, owner ian@vividlv.com): https://docs.google.com/spreadsheets/d/1PAD30maAT4zEx17qMJgEvWzNNHVG9k4NHLtlgjraLPk
Frame.io: Brandon's Account › BFS National Event 2027 › **Content Tracker** (current clips only; the public share shows this folder). Older clips are in the project-root folder **`_Archive (not shared) - NE27 tracker previous versions`**, which no share links to.
Machine-readable list of every row, frame, clip and link: `clients/BFS/ne27_registry.json`. Where everything lives and why: `NE27_ORG_AUDIT.md`.

## Row IDs (Ian, 17 Dec 2026)
Rows are named **HALL-1 to HALL-5** (Hallway LED wall), **CYL-1 to CYL-7** (Expo cylinder) and **HALO-1, HALO-2** (flown Halo), and every visible name carries the theme too: `CYL-3 Advanced Manufacturing v003.mp4`. The old IDs H1–H5 and C1–C7 map one to one (H1 → HALL-1, C3 → CYL-3). Older docs, logs and the Review Board archive still use the old IDs; they weren't rewritten. Figma frame names keep their shot number and add the row: `[B] S08_CYL-3_HouseFrame_BlueprintAssembly`.

## Next phase: concept to final (on hold, 17 Dec)
`NE27_FINALS_PLAN.md` is **on hold**: it misread Ian's ask. Ian wants the bare-bones, rough-looking clips brought up to the richness of our other finals, not one style copied everywhere. Agent B is collecting clarifying questions; the real plan comes after the client design review call. No 3D on the Halo or sponsors; 3D on the others only after frames are final.

**Polish work in progress (17 Dec, Agent B, nothing pushed):** variation A (add-on-top) example on CYL-1 is `[B] S68_CYL-1_EnterpriseCap_NetworkCarousel_R5A_AddOn` (582:2, NE27 Expo Cylinder), a copy of R4, which is untouched. v3 follows Ian's notes: particles behind the photos, Hulu animated smoothly and subtly on text and header boxes only, picture frames and styled slots treated alike (navy keyline, no Hulu). Still open on S68: the trace-line redraw (no repeated jigsaw) and the old headline inherited from R4. Beat sheets B/C for HALL-4, CYL-1, 3, 4, 5, 6 are in `NE27_REWORK_BEATS.md`; their rough storyboards are on page **NE27 Storyboards (draft)**. Waiting on Ian to pick which variations to build.

## Rules for keeping it clean
- **Nothing goes live without an instruction (Ian, 17 Dec):** "For changes in Figma don't push to Frame or Drive until you've been instructed to. This is to avoid changes being pushed to live client links." A Figma change stops at Figma, the Content Board and the repo. Don't upload a new clip to Frame.io, swap a share's file, change the Sheet's Video cell or copy to Drive until Ian or Isaiah says to push that change. "Fix it in Figma" is not that instruction. When a change is ready, say so and wait.
- **Watch for drift (Ian, 17 Dec):** keep up with newer Figma versions. When a confirmed frame has changed but the older clip is still live on Frame.io or the tracker, call it out to Ian and Isaiah so they can decide whether to make it live. `scripts/ne27-audit.mjs check --figma` flags it as DRIFT: each clip in the registry stores the source frame it was made from (plus the code file and commit for Remotion clips) and that frame's fingerprint. When a new clip goes live on instruction, run `baseline <ROW> --figma` so the fingerprint matches the new clip.
- **Drift found 17 Dec:** CYL-2 only. The live v007 is the 2.5D Remotion render of the parked R6 frame (305:43, 30 s), but the Confirmed design is R3 (330:49, 60 s, video slots and stand-in stills). Raised with Ian and Isaiah; nothing pushed. The other 8 clips match Figma (export_video vs clip, by eye, 17 Dec).
- **One primary design per theme.** When a new design becomes primary, move the old frames (with captions) to Figma page **🗄 Parked (not in use)**, renamed `… (parked YYYY-MM-DD: reason)`, into the matching section (HALLWAY, CYLINDER, HALO, OTHER JOBS). Only work Ian or BFS rejected goes in **SCRAP**.
- **Clips:** only the latest clip of each theme is in Frame.io › Content Tracker, named `<ID> <theme> v###.mp4` (versions only go up), Notes field = WIP note + tracker link. The old clip moves to `_Archive (not shared) - NE27 tracker previous versions`, and the row's share link is pointed at the new clip (add the new file to the share, remove the old one), so the link in the Sheet never changes. Local copies: `MotionPipeline/renders/BFSNE27_Tracker/<ID> <theme>/`.
- **Tracker links:** the Video (Frame.io) column holds a **public Frame.io share link with downloads off**, one per row (no Frame.io sign-in for clients). A theme being remade keeps its link until the new clip replaces the old one on the same share.
- **Who edits what in the Sheet:** column D (Video) belongs to the tracker/Frame.io chat; asset notes columns (BFS Notes, ESP Notes) to whoever is updating asset requests. Say in the log when you change the Sheet.
- **Sheet Status words:** In progress (no clip yet) · Needs Review (a clip BFS still has to look at) · Awaiting Assets (concept confirmed, waiting on BFS footage, photos or data) · Complete (final master delivered).
- **Content Board (Ian, 16 Dec):** Figma page **★ Content Board (by screen area)** is the review page: big header per screen area (Hallway, Cylinder, Halo), one block per tracker row, a green **CONFIRMED CONCEPT** band first, then a yellow **TO REVIEW** band. Confirmed = Ian picked it (it has a clip on the tracker); "good" in a comment does **not** mean confirmed. To review holds only the latest versions of that theme, max 3; when a newer version lands, drop the oldest copy, and put back the "Nothing to review right now" slot when the band is empty. Everything on it is a REVIEW COPY: change the original, then refresh the copy. The old round-by-round board is now page **Review Board archive (by round)** (kept, not deleted, old IDs). Each block has a **REVIEW NOTES** box on its left (text layer `Notes_Text`) where Ian and Isaiah type revision notes. Like the old Review Board (Ian, 17 Dec): copy each note word for word into `NE27_BOARD_NOTES.md` (date, theme, status Done/Open/Waiting), log it, then **clear the box** back to its placeholder. The board only holds new notes; the record and open items live in `NE27_BOARD_NOTES.md`.
- **Hallway doors:** every live hallway frame carries the Forum-spec door guides (`W_GUIDE_DoorCutout` x 1178–1582, `S_GUIDE_DoorCutout` x 3154–3555, y 768–1024, in a hidden `GUIDES` layer). Nothing important sits in those zones, sponsors included.
- **ESP Notes format (Ian, 16 Dec):** no "TBD". First line is `Asset Ideas: …` (the possible assets from that row's creative brief); any other note goes below it after a blank line.
- **Shot numbers:** hallway S01–S66 are used (S57–S66 by the tracker chat); the next new hallway frame is **S67**.

## Status

Concept = where the design is (In progress · In review · Confirmed). Assets = what the row waits on.

| ID | Theme | Primary design (Figma) | Concept | Assets | Clip in tracker | Frame.io link | Sheet Status |
|---|---|---|---|---|---|---|---|
| HALL-1 | Evolving Capabilities | `[B] S54_HALL-1_CYL-3_HouseFrame_A_DrawingSet` (503:2, NE27 Hallway Combined), all-white drawing set, 24 s, confirmed 16 Dec (Ian). Alternates S51, S55, S56 and R7 S39–S41 parked 17 Dec | Confirmed | Waiting on BFS footage and photos | HALL-1 Evolving Capabilities v004 | f.io/WoNCNsim | Awaiting Assets |
| HALL-2 | Builder Audiences | `[B] S52_HALL-2_Audiences_CarouselTakeover_R8` (475:2), slowed 1.5× (39 s), confirmed 16 Dec (Ian). R7 S42–S44 parked 17 Dec | Confirmed | Waiting on BFS audience photos | HALL-2 Builder Audiences v004 (renumbered from v001 so versions only go up) | f.io/Hw9B5uoq | Awaiting Assets |
| HALL-3 | Breadth of Offering | **Tracker chat's row.** R10 `[B] S66_HALL-3_Breadth_CoastToCoast_R10` (547:2), built 17 Dec (rebuild of CYL-2's layout for the hallway), 30 s (`NE27_THEMES_R10.md`). R8 S53 and R9 S57 still on the page; R7 S45–S47 parked | In review | n/a until confirmed | none | none | In progress |
| HALL-4 | National Scale & Local Expertise | R9 `[B] S58_HALL-4D_National_ConstellationToLocal`, `S59_HALL-4E_National_StreamsToLocal`, `S60_HALL-4F_National_RackFocusToLocal` (`NE27_THEMES_R9.md`). R7 S48–S50 parked 17 Dec | In review | n/a until confirmed | none | none | In progress |
| HALL-5 | Sponsor Recognition | **R11 `[B] S67_HALL-5_Sponsors_OnePerTier_West_R11` (565:2) built 17 Dec** (Ian: left/West screen only, one slide per tier, each tier a step smaller, Diamond on white cards with a light sheen; 47.5 s; right screen hidden, not reworked). Figma-export video in Drive `BFSNE27HALL/_review/`. Preflight READY. Board: S67, S65, S62 (S63 parked). Earlier: R10 S65 banner cycle (70 s, both screens) | In review | Sponsor logos (some only as EPS/AI) | none | none | In progress |
| CYL-1 | Enterprise Capabilities | `[B] S03_CYL-1_EnterpriseCap_NetworkCarousel_R4` (248:32, Ideation Examples), the former Delivery & Installed Services clip. **Open:** on-screen headline still wrong (brief: OUR CAPABILITIES. YOUR COMPETITIVE ADVANTAGE.; Ian: fix later). **Possible Confirmed (Ian, 17 Dec):** the earlier sine-wave version R2 (210:18, Parked) is on the Board next to R4 | In review (Ian choosing R4 or the sine-wave R2) | Waiting on BFS | CYL-1 Enterprise Capabilities v004 | f.io/UsiTtCFz | Awaiting Assets |
| CYL-2 | National Network | `[A] S04_R6_MissionControl_R3` (330:49, NE27 Expo Cylinder). Map R2 S01 parked 17 Dec | Confirmed | Waiting on BFS locations, themes and assets | CYL-2 National Network v007 ⚠ **drift:** 2.5D render of the earlier R6 frame (305:43), not R3; flagged 17 Dec, not pushed | f.io/SjG1qwQm | Awaiting Assets |
| CYL-3 | Advanced Manufacturing | `[B] S08_CYL-3_HouseFrame_BlueprintAssembly` (524:7191, NE27 Expo Cylinder), confirmed 16 Dec (Ian), 24 s, seamless wrap | Confirmed | Waiting on BFS footage | CYL-3 Advanced Manufacturing v003 | f.io/H6NHKvDV (the old v002 link gY8QUsSg now also shows v003) | Awaiting Assets |
| CYL-4 | Design & Estimating | `[B] S02_CYL-4_DesignEstimating_Blueprint_R4` (247:32, Ideation Examples) | Confirmed | Waiting on BFS | CYL-4 Design & Estimating v004 | f.io/xxk69KTt | Awaiting Assets |
| CYL-5 | Delivery & Installed Services | Needs a new video (the earlier Delivery clip became CYL-1). R7 candidates `S05_CYL-5A`, `S06_CYL-5B`, `S07_CYL-5C` (NE27 Expo Cylinder) | In review | n/a until confirmed | none | none | In progress |
| CYL-6 | People & Expertise | `[B] S04_CYL-6_PeopleQuadrants_R5` (550:21, Ideation Examples), 17 Dec: intro slash transition removed, opens on the four people, 12.4 s. R4 parked 17 Dec. The outro slash transition is still in (question to Ian) | Confirmed | Waiting on BFS people photos | CYL-6 People & Expertise v005 | f.io/7r-UhKfz | Awaiting Assets |
| CYL-7 | Digital Solutions | `[B] S05_CYL-7_DigitalSolutions_InterfaceGrid_R4` (252:2396, Ideation Examples) | Confirmed | Waiting on app captures (Jack, Pedro) | CYL-7 Digital Solutions v004 | f.io/kyerGqee | Awaiting Assets |
| HALO-1 | Halo: Fleet Loop | `[A] S06_R6_Halo_FleetLoop` (296:43, NE27 Expo Halo) | In review | n/a until confirmed | none (not rendered) | none | In progress |
| HALO-2 | Halo: Stat Conveyor | `[B] S04_Halo_StatConveyor` (259:314, NE27 Expo Halo) | Confirmed | Waiting on validated stats and photos | HALO-2 Stat Conveyor v001 | f.io/O06QLzHN | Awaiting Assets |

## Figma pages: where to look (cleaned 17 Dec 2026)
Working pages hold **only the current design for each theme plus what is under review now**. Everything older is on **🗄 Parked (not in use)**, never deleted.

| Page | What's on it now |
|---|---|
| ★ Content Board (by screen area) | Review copies of every tracker row: Confirmed Concept + To review (latest only, max 3). Relabelled HALL/CYL 17 Dec |
| Review Board archive (by round) | The old ★ Review Board, Rounds 1–6, kept for the record with the old IDs |
| NE27 Hallway Combined (11 frames) | HALL-1 S54 · HALL-2 S52 · HALL-3 S53, S57, S66 · HALL-4 S58–S60 · HALL-5 S62, S63, S65. All carry the Forum door guides |
| Transitions (16 frames) | S15–S26, S33–S36. **In use (Ian, 17 Dec):** these transitions go between the final versions when we make each screen's long-format video. Ian says when we're at that point. Door guides moved to the Forum spec 17 Dec |
| NE27 Expo Cylinder | CYL-2 [A] S04 R6 R3 · CYL-3 S08 · CYL-5 S05–S07 · CYL-1 add-on-top example S68 (582:2, draft) |
| NE27 Storyboards (draft) | 12 rough storyboard sheets `[B] SB_<row><B/C>_<name>`: HALL-4 B/C, CYL-1 B/C, CYL-3 B/C, CYL-4 B/C, CYL-5 B/C, CYL-6 B/C. Planning only, never rendered |
| NE27 Ideation Examples | CYL-1 S03 R4 · CYL-4 S02 R4 · CYL-6 S04 R5 · CYL-7 S05 R4 |
| NE27 Expo Halo | HALO-2 S04 Stat Conveyor · HALO-1 [A] S06 R6 Fleet Loop |
| Static Assets | 54 frames of shared building blocks (logos, audience cards, layout pieces) |
| Animated Assets | 2 frames (ANIM_Lines_Subtle, ANIM_Lines_Network) |
| NE27 Hallway (old split pages, empty) | empty; Ian (15 Dec): don't merge the pages yet |
| 🗄 Parked (not in use) | Sections HALLWAY, CYLINDER, OTHER JOBS, HALO (new 17 Dec) and SCRAP (new 17 Dec, empty until Ian or BFS rejects something). Each group has a dated label saying what replaced it |

Parked on 17 Dec (audit batch 2): hallway S38 R3, S39–S44, S48–S51, S55, S56 (by Agent B) and S37, S45–S47, S61, S64 (by the tracker chat); cylinder S01 map R2 and CYL-6 R4; Halo S01 Ring LogoSpin, S02, S03, S05. Parked on 15–16 Dec: hallway S01–S14, S27–S32, S38 R1–R2, A's split S01–S21; cylinder S01 R1, S02–S03, S04 R1–R2; ideation R1–R3 rounds, Cutout_Test; CYL-3's old E1 Precision Scan R2.

Round detail: `NE27_THEMES_R7.md` to `NE27_THEMES_R10.md` (historical). Plan and theme table: `clients/BFS/NE27_LED_PLAN.md` §1d.
