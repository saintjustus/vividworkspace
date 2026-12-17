# NE27 organisation audit: Figma, Frame.io, tracker Sheet, Drive (16 Dec 2026)

> **Status 17 Dec 2026:** Ian approved the plan. All three fix batches are done (section 5). Rows are now named HALL-1…5, CYL-1…7 and HALO-1/2. The live picture is `NE27_STATUS.md` (people) and `ne27_registry.json` (machines). Sections 1–2 describe the state before the fixes.

Agent B audited every place NE27 content lives, at Ian's request. Ian's concern was this: an agent checked "the hallway files" for door compatibility, but it didn't check all of them, because nothing says where they all are. This file covers:
1. where everything is today;
2. the gaps found, worst first;
3. a proposed system so people, agents and the client all see the same picture;
4. the fixes, grouped by whether they need Ian's OK.

Nothing was changed during the audit. Every check was read-only. Frames keep moving after the audit: on 17 Dec, for example, H3 got a new direction (rebuild C2's layout for the hallway), which retires S57. The registry in 3.2 is what keeps this list current.

---

## 1. Where things are today

### Four systems, four different keys
| System | What it is organised by | Example: the confirmed C3 piece |
|---|---|---|
| Tracker Sheet (client-facing) | Tracker row (H1…H5, C1…C7, HALO-1/2) | Row C3, "▶ Watch v003" |
| Frame.io › Content Tracker | Row + clip version | `C3 Advanced Manufacturing v003.mp4` |
| Figma | Page + shot number + round | `[B] S08_C3_HouseFrame_BlueprintAssembly` (Expo Cylinder), built from hallway `S55` |
| Drive delivery folder | Job code + shot number | nothing (no C3 tracker clip on Drive); the old `BFSNE27IDEA_S01_E1_PrecisionScan_v002` is still at the top of the IDEA folder |

Only the prose in `NE27_STATUS.md` connects these four keys. This is the main source of the confusion.

### Figma: 15 pages, about 400 top-level frames
| Page | Frames | What's there |
|---|---|---|
| ★ Content Board | 14 theme blocks | Review copies: Confirmed band + To review band per row |
| NE27 Hallway Combined | 28 (4032×1024) | 2 confirmed (S52 H2, S54 H1), about 10 in review (S47, S53, S57 H3; S58–S60 H4; S61–S64 H5), and **about 14 that are no longer candidates** (S39–S46, S48–S51, S55, S56; plus [A] S37 R6 and [A] S38 R6 R3) |
| Transitions | 16 (4032×1024) | S15–S26, S33–S36 hallway transitions from 7 Dec. **Not mentioned on the status board or tracker.** S18–S20 are slash transitions, which the client said no to (C6 note: "client doesn't like the slashes") |
| NE27 Expo Cylinder | 6 | S08 (C3 confirmed), S04 R3 (C2), S05–S07 (C5 candidates), S01 map R2 (not tied to any row) |
| NE27 Ideation Examples | 5 | C1, C4, C6, C7 primaries (S03, S02, S04, S05 R4) |
| NE27 Expo Halo | 6 | S04 (HALO-2), [A] S06 (HALO-1); S02, S03, S05 not in use; [A] S01 at the old 1920×160 size |
| 🗄 Parked | 78 | HALLWAY 52, CYLINDER 23, OTHER 3. "Superseded", "earlier round, not rejected" and "scrapped" are all mixed together |
| Review Board archive | 76 (13 hallway-size) | Rounds 1–6 copies |
| NE27 Static Assets / Animated Assets | 55 / 2 | Glyph outlines, logos, photo cut-outs; 2 animated line loops. **Not on the status board** |
| Motion Kit / Combined / Colorways | 9 / 3 / 108 | BFSNE27FX job (1920×1080) |
| ESP GS Screens, Pipeline Tests | 31 / 4 | Other jobs |

**Hallway-size frames sit on five pages:** Hallway Combined 28, Transitions 16, Content Board copies, Review Board archive 13, Parked about 30. The status board's page table lists only the first, and it's out of date: it doesn't list S57–S64. An agent told to "check the hallway" checks one page and misses Transitions.

### Frame.io (Brandon's account › BFS National Event 2027)
- **Content Tracker** (current clips): C1 v004, C2 v007, C3 v003, C4 v004, C6 v004, C7 v004, H1 v004, H2 v001, HALO-2 v001.
  - `_Previous versions` is a subfolder **inside** it, holding H1 v003, H2 v003, H3 v002 and C3 v002.
- **2027 Content Drafts:** dated round folders (12.7 Renders, 12.11 Content Theme Demos, 12.14 Content, GS Content Drafts).
- **18 public shares**, including:
  - one for the **whole Content Tracker folder** (f.io/f6q5egt3);
  - old round shares (12.7 Renders, Dec 8, 12.11 Content Theme Demos, Dec 14, Nov 23);
  - the superseded C3 v002 share (f.io/gY8QUsSg).

### Tracker Sheet ("BFS NE27 Content Tracker draft v2", tabs Tracker + How to use)
- Video links match Frame.io for all 10 rows that have clips.
- Status (column G) allows only these values: In progress / Awaiting Assets / Needs Review / Complete.
- "Reviewed?" is FALSE on every row, and no client assets have been delivered.

### Drive (VividWorkspace_Delivery, Ian's 2 TB; 25 GiB used)
| Folder | What's in it |
|---|---|
| `BFSNE27HALL` | S01–S36 v001 from 7 Dec only. **None of it is current.** No tracker clip (H1 v004, H2 v001) is on Drive |
| `BFSNE27CYL` | Map scene S01–S03 v003 (old round), `_review/` holding MissionControl3D v007 (C2), `_archive/` |
| `BFSNE27IDEA` | S01–S05 (S01 E1 is now superseded), `_archive/` |
| `BFSNE27RING` | S01 v001 at the old 3840×320 size |
| `_Current/Current-*` | Seven "Current" folders. They mirror the old rounds; Current-BFSNE27IDEA still holds S01 E1 and S06–S08, which are archived elsewhere |
| `_Client_BFSNE27_2026-12-08 (temporary)`, `…-12-11 (temporary)` | Old client review sets, still there |
| `BFSNE27_Client` | `Uploads/<row>/` client upload folders (empty), plus the stale `BFS NE27 Content Tracker (draft v1).xlsx` |
| `_clients/BFS` | Asset library from before the pipeline (NYSE, bumpers). Its `05_latest_renders` holds no NE27 LED content |

### Local (Ian's PC) and repo
- `MotionPipeline/renders`: 88 GB in one flat folder, every version of every job, on one disk. Tracker clips sit in `renders/<JOB>/` under tracker names. This means two naming schemes for the same work.
- Repo `clients/BFS`: 9 NE27 docs.
  - Current: STATUS, LED_PLAN, HOUSEFRAME_REFS, SPONSOR_LOGO_SPEC, THEMES_R9.
  - Historical, but nothing labels them so: ROUND6_PLAN, THEMES_R7/R8, IDEATION, UNCHECKED_THEMES_TASK. UNCHECKED_THEMES_TASK still says H5 is approved and points to "★ Review Board".

---

## 2. Gaps found (worst first)

### A. Things the client can see that are out of date
1. **The public Content Tracker folder share exposes old clips.** f.io/f6q5egt3 shares the whole folder, and `_Previous versions` sits inside it. So anyone with the link sees H1 v003, H2 v003, H3 v002 and C3 v002 beside the current clips.
2. **Superseded clip links still work.** C3 v002 (f.io/gY8QUsSg) is still public. Retiring a clip moves the file but leaves its share on.
3. **Old round links still work.** 12.7 Renders, Dec 8, 12.11 Content Theme Demos and Dec 14 are public folder shares of earlier rounds. Nov 23 and two reference shares also have downloads on. Some may be Brandon's, so Ian should decide on these.
4. **Sheet Status doesn't match reality.**
   - H1, H2 and C3 are confirmed, but the Sheet says "In progress".
   - C1 sits in the Confirmed band on the Content Board, while the status board says "Needs review" and the Sheet says "Awaiting Assets".
   - HALO-2 is Confirmed on the board, "In progress" on the status board and "Awaiting Assets" on the Sheet.
   - The status board has one State column that mixes two things: concept state and asset state.
5. **Drive tells an out-of-date story.** Folders named "Current" hold the 7 Dec round. The two "(temporary)" client folders and the draft v1 xlsx are still there. Nothing from the tracker rounds is on Drive.

### B. Things that make agents miss work or redo it
6. **No complete list of hallway frames** (see the table in section 1). Transitions, the Board copies and the R9 frames aren't in any list an agent reads.
7. **Door guides aren't consistent, and the 16 Dec fix was never applied.**
   - Only S54–S56 carry the Forum-spec guides (West 1178–1582, South 3154–3555).
   - S39–S53, S57 and all 16 transitions still carry the old estimate. Its South guide starts at 3163, 9 px (27 px at full size) inside the real door.
   - S37 and S61–S64 use a wider sponsor guide set, which is safe.
   - S38, S58, S59 and S60 have no door guides at all.
   - Audit result: **no text sits over a door at rest in any of the 44 hallway-size frames.** But that only checks the resting state. Text that moves or holds mid-animation has been checked over time only for S52 and S54–S56.
8. **Working pages break the "one primary per theme" rule.**
   - Hallway Combined has about 14 frames that are neither confirmed nor in review.
   - The Halo page holds unused S02, S03, S05 and the old-size S01.
   - Cylinder S01 map R2 has no row.
9. **The Content Board's To review bands are stale.**
   - H1 still lists S40, S41 and S51, and H2 lists S43 and S44, even though both themes are confirmed.
   - H5 shows three of the four R9 frames; S64 is missing.
10. ~~**Review notes have no "done" marker.**~~ **Fixed 17 Dec by Ian's new rule:** notes are copied word for word into `NE27_BOARD_NOTES.md` with a status (Done / Open / Waiting), logged, and the box is cleared. C1 (sine wave) and C6 (no built-in transitions; straight vertical splits) are recorded there as **Open**; C2 is **Waiting** on BFS.
11. **Three numbering systems with no lookup table.**
    - Shot numbers restart on every page: hallway S01–S64, cylinder S01–S08, ideation S01–S05, Halo S01–S06.
    - Round numbers (R#) are separate again, and so are clip versions (v###, per row).
    - Examples: C3 v003 = cylinder S08, built from hallway S55. C1 v004 = IDEA S03 v004; its Frame.io "Source Filename" still says "C5 Delivery & Installed Services".
12. **Stale docs, and a PROJECT.md row that reads as current.** BFSNE27HALL says "All S01–S36 now in Drive `_Current`".
13. **Two chats work the same board at once** (the house-frame chat and the tracker chat). Each updates only its own row, so shared parts like the page table go stale.

### C. Backup and versioning
14. **Tracker clips have only two copies:** Frame.io (on Brandon's account) and this PC. They aren't on Drive.
15. **Confirmed frames get edited in place.** For example, S52 was slowed after it was picked. The old state can only be recovered from Figma's unnamed autosave history; there are no named Figma versions at milestones.
16. **Local renders are one flat 88 GB folder** on one disk, with old versions never moved aside.
17. **Agents can't see client uploads through rclone.** Its drive.file access only shows files rclone itself made, so agents have to check the Drive mount (`G:`) instead. No uploads have arrived yet.

---

## 3. Proposed system

### 3.1 One key and one set of state words everywhere
Every piece of work is named by its **tracker row and clip version**: `C3 v003`. The Figma shot number stays (it's the frame's unique handle), but the frame name always starts with the row, e.g. `S08_C3_…`. That's already the habit, so the rule just makes it official.

The same **five state words** are used in all systems:

| State | Meaning | Figma | Content Board | Frame.io | Sheet Status | Drive |
|---|---|---|---|---|---|---|
| **In progress** | Being built, nothing to review yet | Working page | Not yet | Nothing | In progress | Nothing |
| **In review** | Candidates (latest 3 max) | Working page | To review band | Not on the tracker unless a clip is sent | Needs Review (only when a tracker clip awaits BFS) | Nothing |
| **Confirmed** | Ian picked it; tracker clip exists | Working page, one per row | Confirmed band | Content Tracker, latest v### only | Awaiting Assets (or Needs Review while BFS still has to see it) | `BFSNE27_Tracker/<row>/` current clip |
| **Parked** | Previous version or earlier round. Kept, could come back | 🗄 Parked › area › **Parked** | Removed | `_Archive (not shared)` | n/a | `<row>/_archive/` |
| **Scrap** | Rejected, never reuse | 🗄 Parked › area › **Scrap** | Removed | `_Archive (not shared)` | n/a | `<row>/_archive/` |

Finished masters later get **Final**: Sheet "Complete", masters delivered through the normal pipeline.

### 3.2 One registry that lists everything
Add `clients/BFS/ne27_registry.json`, the machine-readable source of truth. Per row, it holds:
- the state;
- the Figma frame ids of the confirmed frame and the candidates (page, id, name);
- the Board copy ids;
- the current clip (version, Frame.io file id, share link);
- the Drive path;
- the parked frame ids.

It also holds a **list of every hallway-size frame**, with state and page, that isn't parked. `NE27_STATUS.md` stays the human view.

Any check (door zones, preflight, naming) reads the registry, so it always covers every frame. Nobody has to know which pages to look on.

### 3.3 One checklist per state change, plus an automatic audit
When a theme changes state, "done" means every box below is ticked. **Boxes 2–4 change live client links, so they wait for Ian's or Isaiah's instruction (Ian, 17 Dec).** Until then the change stops at box 1 plus box 5. The audit's drift check lists every row where Figma has moved on but the live clip hasn't:
1. **Figma:** frame renamed and moved, old one parked (or scrapped), Board copy refreshed, named Figma version saved (`save_file_version`, e.g. "NE27 C3 confirmed 16 Dec").
2. **Frame.io:** clip uploaded with notes, share created. The old clip goes to `_Archive (not shared)` and **its share is disabled**.
3. **Drive:** clip copied to `BFSNE27_Tracker/<row>/`, old one moved to `_archive/`.
4. **Sheet:** Video link and Status updated.
5. **Repo:** registry + status board row updated, plus the page table if frames moved. Log `--to all`, then push.

The audit (`scripts/ne27-audit.mjs` plus a read-only Figma script) compares the registry against Figma, the Board, Frame.io, the Sheet and Drive. It prints every mismatch and runs the door check on every listed hallway frame. Agents run it at the start of NE27 work and before saying "done".

### 3.4 Door check that covers motion too
Two parts:
- **Static check on every non-parked hallway frame:** no visible text over a door at rest. All 44 passed today.
- **Time-sampled check on every confirmed frame and tracker candidate:** export at 5 fps and look at the door zones on each frame. Text may pass through a door, but must not hold there.

Every hallway frame carries the same Forum-spec guides (`W_GUIDE_DoorCutout` 1178–1582, `S_GUIDE_DoorCutout` 3154–3555, y 768–1024).

### 3.5 Review notes (in place since 17 Dec)
Follow `NE27_BOARD_NOTES.md`: read every Board notes box, copy each note there word for word with its date, theme and status, log it, push, then clear the box. Agents work from the Open rows in that file, not from the board.

### 3.6 Backup
- Every tracker clip exists in three places: Frame.io, Drive (`BFSNE27_Tracker/<row>/` with `_archive/`) and local `renders/BFSNE27_Tracker/<row>/`.
- A named Figma version is saved at each round built and each confirm.
- A confirmed frame is never edited in place without first saving a named Figma version.
- Local superseded renders move to `renders/_archive/<JOB>/`.

---

## 4. Fixes

### Batch 1: what the client sees (needs Ian's OK)
1. Move `_Previous versions` out of the shared Content Tracker folder, to a project-root folder named `_Archive (not shared)`.
2. Disable the superseded C3 v002 share (reversible).
3. Ian decides on the old round shares (12.7 Renders, Dec 8, 12.11 Content Theme Demos, Dec 14, Nov 23): keep, or disable.
4. Set Sheet Status from the mapping in 3.1:
   - H1, H2, C3 → Awaiting Assets;
   - HALO-2 → Awaiting Assets;
   - C1 stays Needs Review until its headline is fixed, so it leaves the Board's Confirmed band;
   - H3, H4 → In progress, until a clip is sent;
   - H5 → Needs Review only once its clip exists.
5. On Drive: move the two "(temporary)" client folders and the draft v1 xlsx into `_archive`. Retire or rebuild `_Current` from the registry.

### Batch 2: internal tidy (safe and reversible; Figma moves only, nothing deleted)
6. Park the about 14 non-candidate hallway frames, the unused Halo S01/S02/S03/S05 and cylinder S01 map R2. Split Parked into **Parked** and **Scrap** subsections. Transitions: **in use** (Ian, 17 Dec): they go between the final versions in each screen's long-format video, so nothing there is parked.
7. Content Board: clear the stale To review copies (H1: S40, S41, S51; H2: S43, S44) and add S64 to H5.
8. Door guides: put the Forum-spec guides on every non-parked hallway frame, the transitions included (S39–S53, S57; add them to S38 and S58–S60).
9. ~~Review notes~~ (done by the 17 Dec notes rule; C1 and C6 are Open in `NE27_BOARD_NOTES.md`).
10. Add "Historical" banners to ROUND6_PLAN, THEMES_R7/R8, IDEATION and UNCHECKED_THEMES_TASK. Fix the PROJECT.md BFSNE27HALL row and the status board page table: add Transitions, Static/Animated Assets and S57–S64.

### Batch 3: the new system
11. Write `ne27_registry.json` from this audit, and split the status board's State into **Concept** and **Assets** columns.
12. Write the audit script and the time-sampled door check.
13. Create Drive `BFSNE27_Tracker/<row>/` folders. Copy in the 10 current tracker clips (backup), and back-fill local `renders/BFSNE27_Tracker/`.
14. Save a named Figma version now ("NE27 audit baseline 16 Dec").
15. A proposal for the shared docs: the tracker folders in PIPELINE stage 5, the five state words, and the state-change checklist. This needs Agent A's ack and a human OK, because it changes `docs/`.

---

## 5. What was done (17 Dec 2026, Agent B, on Ian's go)

**Rename (Ian):** H# → HALL-#, C# → CYL-#, and every visible name carries the theme name (`CYL-3 Advanced Manufacturing v003.mp4`). Done on the Sheet (column A, one ESP note), Frame.io (9 current files, 5 archived files, 11 row shares), the Content Board (about 90 labels), Figma frame names and captions (Hallway Combined, Expo Cylinder, Ideation Examples, Parked), the Drive upload folders and local copies. Review Board archive left with the old names on purpose (historical). Frame.io short links didn't change.

**Old links (Ian: redirect if possible):** every row share now holds the current clip, so old links show the new version. The old CYL-3 v002 link (gY8QUsSg) now shows v003. The archive folder is outside the shared folder, so the public folder share shows current clips only.

**Batch 1:** done.
- `_Previous versions` moved to the project-root folder `_Archive (not shared) - NE27 tracker previous versions`.
- Sheet Status set by the 3.1 mapping. Two exceptions, both waiting on Ian: CYL-1 stays Awaiting Assets while he picks R4 or the sine-wave R2, and HALL-5 is In progress (no clip yet).
- HALL-2's clip renumbered v001 → v004 so versions only go up (v003 was already archived).
- Drive: both "(temporary)" client folders and the draft v1 tracker moved to `_archive/`. The five NE27 `_Current` folders moved to `_archive/_Current (retired 17 Dec 2026)/`; ESPGS and VALTEST shortcuts were left in `_Current`. The client upload folders were renamed to HALL/CYL.

**Batch 2:** done.
- Parked by Agent B: hallway S38 R3, S39–S44, S48–S51, S55, S56; cylinder S01 map R2 and CYL-6 R4; Halo S01, S02, S03, S05 (new HALO section).
- Parked by the tracker chat: S37, S45–S47, S61, S64.
- New, empty SCRAP section, because nothing has been rejected outright yet.
- Content Board: stale To review copies cleared for HALL-1 and HALL-2 ("Nothing to review right now" slots back); status lines match the Sheet; tracker-clip captions carry the new names and links.
- Forum door guides on S52 and S58–S60, and on all 16 transitions (moved from the old 1172–1588 / 3163–3592 boxes).
- Historical banners on ROUND6_PLAN, THEMES_R7, THEMES_R8, IDEATION and UNCHECKED_THEMES_TASK.
- PROJECT.md rows and the status board page table brought up to date.

**C1/C6 notes (Ian):**
- CYL-1: the sine-wave R2 is on the Board as a possible Confirmed.
- CYL-6: R5 has no intro transition; clip v005 on the same link. The outro transition is still in, waiting on Ian.

**Batch 3:** done.
- `ne27_registry.json` written.
- Status board split into Concept and Assets columns.
- `scripts/ne27-audit.mjs` with the read-only Figma check, the cross-system check and the time-sampled door check (how-to in `scripts/README.md`). First full run: 0 FAIL, 0 WARN, with 27 hallway frames checked.
- Motion door check on the two confirmed hallway clips: HALL-1 clear. HALL-2 flagged 5 holds, and all of them are full-bleed background photos, no text or logos (checked by eye).
- All 9 current tracker clips are backed up in `renders/BFSNE27_Tracker/<ID theme>/` and Drive `BFSNE27_Tracker/<ID theme>/` (rclone check: 0 differences).
- Named Figma version saved 16 Dec.
- The docs/ proposal (tracker folders, the five state words, the state-change checklist) is logged to Agent A for ack.

**Still open:**
- Ian's call on CYL-1 (R4 or the sine wave) and on the CYL-6 outro.
- HALL-3's R8 S53 and R9 S57 stay on Hallway Combined while they're in the HALL-3 To review band (latest 3). The tracker chat parks them when they drop off (its decision, 17 Dec). Its audit and motion door check on S65 and S66 came back clean (log 20261217T021842Z-B).

### Drift check (Ian, 17 Dec, after the batches)
Ian: "For changes in Figma don't push to Frame or Drive until you've been instructed to", and call out newer Figma versions that the live clips lag behind. Added to the system:
- `ne27_registry.json`: each clip has `source` (frame, how it was made, code file and commit for Remotion clips, Figma fingerprint).
- `ne27-audit.mjs check --figma` reports DRIFT (between FAIL and WARN, doesn't change the exit code), with how long the Figma frame has been unchanged. `baseline <ROW|all>` records the fingerprint once a clip is made or checked.
- First run: 1 DRIFT, CYL-2 (live v007 = 2.5D render of parked R6 305:43; Confirmed = R3 330:49). The other 8 clips were compared with Figma's export_video by eye and match, so their fingerprints were recorded as the baseline. Board caption 469:11536 now says so.

