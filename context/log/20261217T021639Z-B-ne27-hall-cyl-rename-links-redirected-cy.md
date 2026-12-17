---
id: 20261217T021639Z-B-ne27-hall-cyl-rename-links-redirected-cy
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-17T02:16:39.051Z
---
# NE27: HALL/CYL rename, links redirected, CYL-1 sine wave on Board, CYL-6 v005, audit batches 1-3 done

Ian's instructions (17 Dec): rename H→HALL, C→CYL with theme names everywhere; redirect old share links; Transitions stays IN USE (long-format screen videos later); C1 sine-wave version on the Board as a possible Confirmed; C6 remove the intro transition; then do the three audit fix batches.

**Rename:** Sheet column A, Frame.io (9 current, 5 archived files, 11 row shares), Content Board (~90 labels), Figma frame names and captions, Drive upload folders, local clips. Review Board archive kept with old names. Short links unchanged.

**Links:** each row share holds the current clip; the old CYL-3 link gY8QUsSg shows v003; the archive folder isn't shared.

**C1 (CYL-1):** R2 sine wave (210:18, Parked) copy 552:5 in the CYL-1 Confirmed band, captioned POSSIBLE CONFIRMED.

**C6 (CYL-6):** new frame [B] S04_CYL-6_PeopleQuadrants_R5 (550:21, Ideation Examples). Every key shifted −3.6 s, intro slash keys removed, 12.4 s. Preflight READY: 0 BLOCK, 5 WARN, all drop shadow. Clip CYL-6 People & Expertise v005 on f.io/7r-UhKfz; v004 archived. The outro slash transition is still in (asked Ian).

**Batch 1:**
- Sheet: HALL-1 and HALL-2 Awaiting Assets; HALL-5 In progress; CYL-1 left Awaiting Assets (Ian to pick R4 or R2).
- HALL-2 clip renumbered v004.
- Drive: both temporary client folders, draft v1 and the NE27 _Current folders moved to _archive/.

**Batch 2:**
- Parked: hallway S38 R3, S39–S44, S48–S51, S55, S56; cylinder S01 map R2; CYL-6 R4; Halo S01/S02/S03/S05 (new HALO section). New empty SCRAP section.
- Board: stale HALL-1/HALL-2 To review copies removed; status lines match the Sheet.
- Forum guides added on S52, S58–S60 and all 16 transitions.
- Historical banners on old round docs; PROJECT.md rows updated.

**Batch 3:**
- clients/BFS/ne27_registry.json written.
- scripts/ne27-audit.mjs added (how-to in scripts/README.md). First run: 0 FAIL, 0 WARN; 27 hallway frames have guides and no text over a door at rest.
- Motion door check: HALL-1 clear. HALL-2 holds are all background photos, no text.
- 9 clips backed up to renders/BFSNE27_Tracker/ and Drive BFSNE27_Tracker/ (rclone check: 0 differences). Drive uses 25.2 GiB of 2 TiB.

**For the tracker chat:**
- HALL-3 still has S53 and S57 on the working page next to S66.
- Next hallway shot is S67.
- When a row changes, update the registry and run the audit.
