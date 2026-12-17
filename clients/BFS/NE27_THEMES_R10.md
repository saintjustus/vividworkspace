# NE27 theme examples, Round 10 (17 Dec 2026)

From Ian's chat notes of 17 Dec (Agent B). Page **NE27 Hallway Combined**, column x 35700, 4032×1024 (renders 12096×3072). Figma only; the sponsor video is a Figma export, not a pipeline render.

| Frame | Theme | What | Status |
|---|---|---|---|
| `[B] S65_HALL-5_Sponsors_BannerCycle_R10` (543:2, y 10400) | H5 | Ian: no logos beside the doors (that strip is for the banner); likes all three banners, wants one video cycling through them. S61's tiers and logos re-laid so every logo sits above the door line (logo area ends y 728; caps in `NE27_SPONSOR_LOGO_SPEC.md`): West 11 scenes, South 14. Banner per tier, crossfading at the tier changes: ruler + corner bracket (Diamond, Silver), roofline + lumber (Platinum, Bronze), light sweep + dot field (Gold, Outside Booth). 70 s. Video: Figma export 4032×1024 30 fps, `HALL-5 Sponsor Recognition S65 BannerCycle v001 (Figma export 4032x1024).mp4` in Drive `BFSNE27HALL/_review/` | Preflight READY (0 BLOCK, 68 WARN raster logos); needs review. Replaces S61 on the board |
| `[B] S66_HALL-3_Breadth_CoastToCoast_R10` (547:2, y 11700) | H3 | Ian: step back; recreate the C2 National Network layout, transitions and movement for the hallway, keep COAST TO COAST, nothing critical in the doorways. Rebuilt from C2's Figma frame `[A] S04_R6_MissionControl` (305:43, the source of the confirmed MissionControl3D v007): each cylinder half became a face (West from the left half, South from the right), widened and scaled 1024/864, same 30 s timing. Ian: "keep it exactly the same for now, just add the stage names for as many stops that we have": stop 1 (was FLORIDA) = DESIGN & FRAMING + "PLANS · TRUSSES · WALL PANELS"; stop 2 (was ORLANDO) = WINDOWS & DOORS + "SIDING · MILLWORK · FINISHED INTERIORS" (stand-in sub-lines). Door-safe changes: TO COAST lifted, stop-2 words and sub-lines above y 728, West headline in two rows, South headline at 82%. Takeover photo is C2's truck stand-in | Preflight READY (0 BLOCK, 2 WARN photos), door check clean; needs review |

Notes
- The S66 map, zooms and photo takeover are C2's; the stage names are on the map stops only, as Ian asked. Edit later.
- A Remotion 2.5D pass like C2's v007 can be done from S66 later (`render/25d/`), if Ian wants the same stylisation.

Housekeeping, 17 Dec (Ian's audit decisions, HALL/CYL naming): HALL-3 / HALL-5 frames renamed (`_H3_` → `_HALL-3_`, `_H5_` → `_HALL-5_`); Forum-spec door guides (`W_GUIDE_DoorCutout` x 1178–1582, `S_GUIDE_DoorCutout` x 3154–3555, y 768–1024, hidden) on S53, S57, S62, S63, S65, S66 (old estimated dead-zone guides removed); parked on 🗄 Parked › HALLWAY (x 23000, label "HALL-3 / HALL-5 earlier rounds"): S37 (R6 sponsors), S45–S47 (R7 HALL-3), S61 (R9 tier grid, superseded by S65), S64 (banner C, inside S65). Content Board HALL-3 / HALL-5 blocks relabelled. Drive file renamed (same file id).

## R11, 17 Dec: HALL-5 one slide per tier (left screen)
`[B] S67_HALL-5_Sponsors_OnePerTier_West_R11` (565:2, Hallway Combined x 35700 y 13000), from S65 (kept). Ian: focus only on the large left (West) screen, fit more per slide, shorten the video, make Diamond more premium.
- One slide per tier, 47.5 s: Diamond 1.2–10.2 s (7 logos, white cards 480×172 with a Builder→Digital Blue top bar, soft shadow, Digital Blue light sheen sweeping each card twice); Platinum 10.4–17.4 (7, logo box 340×100); Gold 17.6–24.6 (8, 300×88); Silver 24.8–31.8 (16 in 2 stretched rows, 216×80); Bronze 32.0–40.0 (31 in 4 stretched rows, 196×62); Outside Booth 40.2–47.0 (11, 216×76). Text stand-in names sized by tier (40/34/30/21/20/22 px).
- Banners keep their tier pairing (ruler: Diamond, Silver; roofline: Platinum, Bronze; light sweep: Gold, Outside Booth), retimed.
- Right (South) face hidden, not reworked (Ian: don't worry about the right side). S63 parked (dropped off the board).
- Preflight READY (0 BLOCK, 41 WARN: card shadows, raster logos); lowest logo/card bottom y 722 (limit 728). Video: `HALL-5 Sponsor Recognition S67 OnePerTier West v001 (Figma export 4032x1024).mp4`, Drive `BFSNE27HALL/_review/` (file id 1dGojU-63SFvvsRevmKuUdJvVuN8rORF4).
