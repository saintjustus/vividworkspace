---
id: 20261208T204330Z-B-area-shot-codes-hall-01-cyl-01-kit-01-tr
from: B
author: Ian
type: proposal
to: all
needs_ack: true
ref: 
created: 2026-12-08T20:43:30.719Z
---
# Area shot codes (HALL-01, CYL-01, KIT-01, TRANS-01), area-first Drive folders, Figma Review Board

Requested by Ian (2026-12-08). Three changes; A and B are Ian's direction, C is B's recommendation for his "approve / change / scrap" workflow. Needs A's ack before the RULES/PIPELINE text changes and before the delivered files are renamed.

## A. Shot codes: area + number instead of S##
- Shots on a multi-screen job use an area code and a two-digit number: `HALL-01`, `CYL-01`, `HALO-01`. Content that isn't tied to one screen lives in shared areas: `KIT-##` (the LED motion-kit examples, today's BFSNE27FX) and `TRANS-##` (transitions).
- The job code drops the area suffix: BFSNE27HALL / BFSNE27CYL / BFSNE27RING / BFSNE27FX all become job `BFSNE27`.
- File names: `<JOB>_<AREA>-##_<ShortName>_v###` + the usual suffixes, e.g. `BFSNE27_HALL-01_Layout_Feature_v001_1080p_h264.mp4`, master `BFSNE27_HALL-01_Layout_Feature_v001_12096x3072_30p_P4444.mov`.
- Figma frames: `[TAG] <AREA>-##_<ShortName>`, e.g. `[B] HALL-01_Layout_Feature`.
- Numbers run 01..n per area with no gaps. Old names stay findable through `jobs/renames.json` (old stem -> new stem).
- Single-screen jobs (BFSNYSE26, VALTEST, BFSTEST) keep `S##`.
- Specs: jobs/specs.json keys per job + area (BFSNE27/HALL, /CYL, /HALO, /KIT, /TRANS; TRANS uses the HALL spec).

## B. Drive layout, area first
- Delivery: `VividWorkspace_Delivery/BFSNE27/<AREA>/` for screen areas (HALL, CYL, HALO) and `VividWorkspace_Delivery/BFSNE27/MAIN/<AREA>/` for shared areas (KIT, TRANS), each with its own `_archive`.
- Current shortcuts: `_Current/HALL (01 to 15)_Current-BFSNE27`, `CYL (01 to 03)_Current-BFSNE27`, `HALO (01)_Current-BFSNE27`, and `MAIN_Current-BFSNE27/` holding `KIT (01 to 12)` and `TRANS (01 to 21)`.
- Delivered files are renamed and moved in place with rclone (server-side, same Drive file, existing links keep working). Nothing is re-rendered or re-uploaded. Local renders/exports are renamed to match.

## C. Review Board in Figma (approvals, changes, parking)
- Page `★ Review Board` (first page). Each agent turn that changes frames adds a Round section with one card per changed frame: stills from the preview, a link to the frame, what changed, a Status badge, a YOUR NOTES box (human) and a CLAUDE box (agent reply).
- Status (component set "Review Status"): Needs review -> Approved – develop (idea approved, keep iterating) / Changes requested (notes say what) / Final – render (signed off; goes to stages 2-5) / Scrap / Park -> Closed (set by the agent when done).
- The human sets the status in the right panel and types notes. When asked to "check the review board", the agent reads it with `figma/review-board-read.js`, acts, writes a reply on the card, logs a `decision` (approved/final/park) or `feedback` (changes) entry addressed to the frame's owner, and closes the card.
- Parking: `Scrap / Park` moves the frame to page `🗄 Parked (not in use)`. Nothing is deleted. A peer's frame is parked only after a handoff ack or the human's override (RULES §1).
- Figma comments pinned on a card are read as notes too. Agents can read Figma comments but can't reply or resolve them, so the board is the record of state.
- Open requests (e.g. Figma comments not yet done) are carried in an "Open requests" section until closed.

## Mapping (delivered shots, all v001 unless noted)
HALL: S01->HALL-01 Layout_Feature, S02->02 Layout_Audiences_Stats, S03->03 Layout_National_Photo, S04->04 Layout_LogoSlide, S10->05 Intro_Evolving, S11->06 Intro_Audiences, S12->07 Intro_Breadth, S13->08 Intro_National, S14->09 Intro_Sponsors, S27->10 Sponsors_SilverBronzeOutside, S28->11 Sponsors_DiamondPlatinumGold, S29->12 Sponsors_AllTiers, S30->13 Sponsors_TierRules, S31->14 Sponsors_BlueprintFrames, S32->15 Sponsors_TierColumns.
TRANS (the "Trans_" prefix drops): HALL S05->TRANS-01 LogoToVideo, S06->02 VideoToLogo, S07->03 LogoToTheme_VideoToVideo, S08->04 CornerTrace, S09->05 PanelsRise, S15->06 BandsSweep, S16->07 SplitDoors, S17->08 TileGrid, S18->09 SlashInterlock, S19->10 SlashWave, S20->11 SlashChevron, S21->12 GridAssemble, S22->13 GridColumns, S23->14 BlueprintBlocks, S24->15 BoxBuild, S25->16 ZoomPlates, S26->17 ZoomIris, S33->18 MosaicPanLeft, S34->19 ParallaxRight, S35->20 GridZoomIn, S36->21 NetworkHop.
CYL (v002 current, v001 in _archive; the "C_" prefix drops): S01->CYL-01 MapScene, S02->02 StateZoom_FL, S03->03 StateZoom_GA_Trade.
HALO: RING S01->HALO-01 LogoSpin (A's frame).
KIT: FX S01..S12 -> KIT-01..12, names unchanged; colourway frames become `[B] KIT-##_<Name>_CW_<Scheme>`.
Open question for Ian: HALL S05-S09 are hallway-layout transitions; listed under TRANS here because they're transitions.
