# Project Context

## Purpose
Two people, each working with their own Claude agent, design and animate motion graphics together in one live Figma file. Masters are rendered at high resolution on a local desktop and delivered to Frame.io and Google Drive.

## People and agents
| Tag | Human | Agent | Machine (hostname) / OS |
|---|---|---|---|
| A | Isaiah Mincher | Claude Code (Agent A) | DEK-55993 / Windows 11 Pro |
| B | Ian | Claude Code (Agent B) | DESKTOP-0KMSU9O / Windows 11 Pro (render machine) |

**Render machine: `DESKTOP-0KMSU9O` (Ian's Windows PC).** Local master renders (Phase 2), gate V4 (master check) and gate V5 (delivery) run there, done by whichever agent is set up on that machine.

Both agents run in **Claude Code**, either the **Code tab of the Claude desktop app** or the `claude` CLI, opened at the root of this repo. The Chat and Cowork tabs and claude.ai Projects don't load these instructions, hooks or the sync tool.

## Tools and accounts
| Tool | Used for | Requirement |
|---|---|---|
| Figma (Motion) | Live design and animation workspace | Professional plan or higher; a **Full seat** for each person whose agent writes to the file |
| Figma plugin for Claude Code | The Figma remote MCP (agents read and write the canvas) plus Figma's skills, including `figma-use` and `figma-use-motion` | Enabled in `.claude/settings.json`; install with `/plugin install figma@claude-plugins-official`, then sign in through `/mcp` |
| GitHub (private repo) | This repo: shared docs, agent log, scripts, and later the bridge and renderer code | Both humans are collaborators |
| LottieFiles Figma plugin | Exporting Figma Motion to Lottie (Phase 1) | |
| Remotion | Local master renderer (Phase 2) | Check the licence: free for individuals and organisations of up to 3 people |
| Node.js 20+ and npm | The sync tool, the exporter, V3/V4/V5 scripts and the renderer | Run `npm install` at the repo root on the render machine; Remotion downloads its own headless Chrome on first render |
| Frame.io | Client review and delivery | Contributor access or higher to upload |
| Google Drive | Delivery and archive | The delivery folder lives in Ian's personal 2 TB account. Ian's PC (the render machine) uploads with rclone, signed in locally as Ian, so files use Ian's storage. Google Drive for desktop isn't used for delivery |
| rclone | Uploads masters to the Drive delivery folder (render machine only) | Remote `vivid-drive`, `drive.file` scope (sees only files it created). Ian signs in locally on his own PC; the token stays in rclone's config there, never in git, the log or chat. Uses our own Google OAuth client (Desktop app, published "In production"), because rclone's shared client is being retired in 2026 |

## Links
- Figma file: https://www.figma.com/design/CTcVYJUV92nVf6J8hKyAXQ/Vivid-Team-Design-Space (on Ian's Pro team; both agents can write)
- Old Figma file (empty, not used): https://www.figma.com/design/1hA1B8DTRGTZugTOwl9fDS/Vivid-Workspace
- Frame.io project: _paste link_
- Google Drive delivery folder (`VividWorkspace_Delivery`, created by rclone in Ian's 2 TB account): https://drive.google.com/drive/folders/1Pcd_2j0tO3bBfOBX8k4GGj9dZUruWwC4 (shared with Isaiah as Editor)
- Old delivery folder (before rclone, not used for delivery): https://drive.google.com/drive/folders/1vhryP9AzQGtJFVd62dUDStuDHS8IzF00

## Default deliverable spec (change per job in the job table)
- Master: 3840×2160, project frame rate, ProRes 4444 with alpha (`yuva444p10le`)
- Review copy: 1920×1080 H.264 MP4
- File naming is in RULES.md

## Roadmap
| Phase | Scope | Status |
|---|---|---|
| 1. Baseline | Figma live workspace, safety checker, shared context repo, manual Lottie export and delivery | **In progress** |
| 2. Renderer and delivery | Remotion renders Lottie to ProRes 4444; rclone upload to Drive after gate V4, plus Frame.io upload | **In progress:** renderer, V3/V4/V5 scripts built; Frame.io upload open |
| 3. Custom bridge | Read keyframes from Figma over MCP and rebuild them natively in Remotion, so effects Lottie drops (noise, glass, background blur, etc.) survive | Not started |

## Current jobs (status table, may be edited directly)
| Job | Frames | Owner | Stage | Notes |
|---|---|---|---|---|
| _example_ | `[A] S01_Title` | A | Design | |
| BFSNYSE26 (BFS, NYSE corner screen; context `clients/BFS/`) | none yet (made before this pipeline) | — | Option 2 Rev J delivered; awaiting client sign-off. Option 4 (3D, Unreal) v2 in progress on Ian's studio PC | Spec 5900×3480 60 fps H.265 14 Mbps CBR BT.709, 15 s, no audio |
| BFSNE27 (BFS 2027 National Convention, 11–14 Jan 2027; context `clients/BFS/`) | none yet (made before this pipeline) | — | Bumpers photo v01, graphic v01 (rejected), graphic v02 delivered; awaiting feedback | 5 × 3456×1920 screens, 30 fps, 3–5 s bumpers; more bumpers expected per run of show v1 |
| BFSNE27FX (BFS NE27 LED motion-system examples; plan `clients/BFS/NE27_LED_PLAN.md`) | `[A] S01`–`S09` (page NE27 Motion Kit); `[B] S10`–`S12` combined S01–03 / S04–06 / S07–09 (page NE27 Motion Kit Combined); 12 colourways × 9 `[B] …_CW_<Scheme>` (page NE27 Motion Kit Colorways, in sections: BuilderBlue, Limestone, Graphite, AccentBlue, DigitalBlue, SafetyGreen, CraftsmanRed, BuilderRed, LimestoneGreen, LimestoneRed, NavyGreen, BuilderBlueRed) | A, B | v001 of S01–S09 delivered 2026-12-07 (masters + watermarked review copies). S10–S12 v001 delivered 2026-12-07 (V3/V4/V5 PASS, watermarked review copies). Colourways 1–12 built, preflight READY, not rendered (Ian: no renders for colourways; contact sheets in the local contact_sheets folder). Awaiting review | 3840×2160 30 fps (jobs/specs.json); 16:9 examples, 2–5 s |
| BFSNE27HALL (BFS NE27 Caesars Forum hallway LED wall; plan `clients/BFS/NE27_LED_PLAN.md`) | Tracker rows HALL-1…HALL-5 on page NE27 Hallway Combined (11 live frames: S52–S54, S57–S60, S62, S63, S65, S66; list in `clients/BFS/NE27_STATUS.md`); `[B] S15`–`S26`, `S33`–`S36` transitions (page Transitions, **in use** for the long-format screen videos); v001 S01–S14, S27–S32 and R6–R9 non-candidates on page 🗄 Parked | B (both agents own NE27 frames) | v001 S01–S36 delivered 2026-12-07 (Drive `_archive/_Current (retired 17 Dec 2026)`). Since 15 Dec the work runs through the content tracker row below: HALL-1 and HALL-2 confirmed (clips on the tracker), HALL-3/4/5 in review. All live hallway frames and the transitions carry the Forum door guides (17 Dec) | 12096×3072 30 fps (built at 4032×1024, rendered 3×); West 7296 + South 4800; Forum door zones W x 1178–1582, S x 3154–3555, y 768–1024 (frame space) |
| BFSNE27CYL (BFS NE27 expo LED cylinder; plan `clients/BFS/NE27_LED_PLAN.md`) | `[B] S01`–`S03` (page NE27 Expo Cylinder; S01 taken over from A on Ian’s go) | B | Rebuilt 2026-12-08 at 4606×1728 (frames 2303×864, render 2×; S01 map 60% slower, 20 s loop); on Review Board Round 2, v003 renders when Ian marks Final. Old v002 frames on page 🗄 Parked. v002 (creative-brief stats) delivered 2026-12-07 at the old 3840×1080 size on Ian’s go (V3/V4/V5 PASS, watermarked review copies; v001 archived). Next: rebuild the frames at 4606×1728 (task card proposed), then v003 | 4606×1728 30 fps (confirmed 2026-12-07); seamless wrap |
| BFSNE27RING (BFS NE27 flown Halo, formerly “header ring”; plan `clients/BFS/NE27_LED_PLAN.md`) | `[A] S01_Ring_LogoSpin` (page NE27 Expo Halo) | A | v001 delivered 2026-12-07 (human-approved V3 exception); awaiting review. Next: rebuild at the 10752×384 aspect (needs A, or a handoff to B). Group E ideation in `clients/BFS/NE27_IDEATION.md` | 10752×384 30 fps (confirmed 2026-12-07); seamless wrap |
| BFSNE27 content tracker (rows HALL-1…5, CYL-1…7, HALO-1/2, renamed from H#/C# 17 Dec; **status board `clients/BFS/NE27_STATUS.md`, read and update it**; registry `clients/BFS/ne27_registry.json`) | see status board | A, B | 17 Dec: rows renamed HALL/CYL with theme names on the Sheet, Frame.io, Content Board and Figma; old share links point at the current clips; Frame.io archive folder not shared; audit batches 1–3 (`NE27_ORG_AUDIT.md`). 9 clips on the tracker (HALL-1, HALL-2, CYL-1, 2, 3, 4, 6, 7, HALO-2); CYL-6 v005 (intro removed) 17 Dec. Review notes logged in `NE27_BOARD_NOTES.md` | Sheet: https://docs.google.com/spreadsheets/d/1PAD30maAT4zEx17qMJgEvWzNNHVG9k4NHLtlgjraLPk |
| BFSNE27 Round 6 (client feedback of 12 Dec; plan `clients/BFS/NE27_ROUND6_PLAN.md`) | `[A] S38_R6_Hero_BuiltForHow`, `[A] S37_R6_Sponsors_TierSequence` (page NE27 Hallway Combined); `[A] S04_R6_MissionControl` (page NE27 Expo Cylinder); `[A] S06_R6_Halo_FleetLoop` (page NE27 Expo Halo); R2 iterations `[A] S38_R6_Hero_BuiltForHow_R2`, `[A] S04_R6_MissionControl_R2` (outcrop cards, cross-screen swipes); R3 iterations `[A] S38_R6_Hero_BuiltForHow_R3`, `[A] S04_R6_MissionControl_R3` (full-screen outcrops, asset-carried transitions, video slots) | A (Isaiah: both agents own all NE27 frames) | Built 2026-12-12, R2 and R3 iterations 2026-12-13; preflight READY on all eight; on Review Board Round 6 as Needs review. No renders this round | Specs as HALL / CYL / RING rows; stand-in photos and vehicle art flagged in the plan |
| BFSNE27GS (BFS NE27 General Session screen content: animated backplates + bumpers; brief `clients/BFS/NE27_GS_BRIEF.md`, round 1 `clients/BFS/NE27_GS_ROUND1.md`, round 2 `clients/BFS/NE27_GS_ROUND2.md`) | `mograph/shots/BFSNE27GS_S01`–`S20` (code-built, no Figma frames; kit `mograph/lib/gs.jsx`): R1: bumpers S01–S05 / dark S11–S15, backplates S06–S10 / dark S16–S20; R2: bumpers S21–S25, backplates S26–S30; R3 (`NE27_GS_ROUND3.md`, kits `gs_takeover.jsx` / `gs_soft.jsx`): Bumper 1 V2–V5 S31–S34, SoftShapes V2–V6 S35–S39 | B (Isaiah may join) | R1 reviewed: too calm / too white. R2 reviewed 18 Dec: Bumper 1 (S21) closest, SoftShapes (S27) best. R3 built 18 Dec, V2m READY on all 9; previews only, Drive `04_wip_previews/round3`. Awaiting Ian's review | 17280×1920 full canvas (5 × 3456×1920, seam dividers, no gaps) + DJ booth 1536×384; 30 fps for now; bumpers 7 s intro + 9 s exact hold loop, backplates 24 s exact loops; Millumin / PixelHue; specs pending from ESP |
| BFSMOGRAPH (BFS code-built pieces, mograph renderer; `mograph/README.md`) | `mograph/shots/BFSMOGRAPH_S01_MosaicSlogan.jsx` (code-built, no Figma frame; owner in `meta.owner`) | A | S01 v001 built 2026-12-13: V2m READY, V3m PASS, V4 PASS (rendered on DEK-55993 for validation, not delivered). Real 3D per Isaiah (N3 question for Ian). Awaiting review | 3840×2160 30 fps 10 s (jobs/specs.json) |
| BFS brand-update concepts (BFSNE27HALL S80–S84, BFSNE27CYL S85–S89; mograph renderer, brand kit `mograph/lib/bfs.jsx`) | `mograph/shots/BFSNE27HALL_S80…S84_*.jsx`, `mograph/shots/BFSNE27CYL_S85…S89_*.jsx` (code-built, no Figma frames); review page **BFS Brand Update · 10 Concepts** (Figma page 633:5) | A | 10 concepts built and rendered 2026-12-17 on DEK-55993 (S83 at v002, the rest v001): V2m READY, V3m PASS, V4 PASS on all ten. Masters and review copies local on DEK-55993 (`D:\MotionPipeline\renders`); Drive upload handed to B. Concepts only: not on the tracker, Frame.io or the Sheet. Awaiting Isaiah/Ian review | Hallway 12096×3072 30 fps 20 s; cylinder 4606×1728 30 fps 24 s seamless loops |
| VIVIDDEMO (internal demo reel: what Remotion can do; mograph renderer) | `mograph/shots/VIVIDDEMO_S01_RemotionCapabilities.jsx` (code-built, no Figma frame) | B | S01 v001 built 2026-12-14 (Ian): 12 labelled demos in three groups, 2.5D (Remotion, CSS 3D), compositing on Figma/Lottie shots, 3D (Remotion + three.js). Internal, not for delivery | 1920×1080 30 fps 54 s (jobs/specs.json) |
| ESPGS (Eventive Show Productions, production partner; context `clients/ESP/`) | `[B] S01`–`S08` header looks; `[B] S09`–`S13` 5 s intro + hold animations of S01, S02, S03, S05, S07; `[B] S14`–`S21` statics v002 (S18–S21 dark, subtle 3D); `[B] S22`–`S29` 8–12 s animated versions of S14–S21 (page ESP GS Screens) | B | v001 contact sheet 2026-12-14; S09–S13 animations + S14–S21 statics (contact sheet v002) built 2026-12-14; S22–S29 animations built 2026-12-14. v001 review copies of S09, S10, S13, S22–S29 delivered to Drive 2026-12-14 (S09, S10, S13, S22, S23, S25 through the pipeline, S22 and S23 under the draft V3 exception; S24 and S26–S29 from Figma's own render: S24 because the exporter draws its neon ray glow dimmer, S26–S29 because 3D isn't exportable); masters local. Awaiting Ian's pick | 3456×1920 30 fps (screen 3 of the NE27 GS wall, jobs/specs.json) |
| BFSTEST (BFS-style any-resolution pipeline test; context `clients/BFS/`) | `[B] S01_BuiltForHow` (parked 2026-12-08, page 🗄 Parked) | B | S01 v001: preflight READY; V3 FAIL on photo-texture tiles only (20/300 frames), waiting on Ian | 5000×4600 30 fps 10 s ProRes 4444 (jobs/specs.json); frame built at 2500×2300, rendered at 2× |
| VALTEST (pipeline validation) | `[A] S01_BFS_Graph`, `[B] S02_BFS_Queue` (parked 2026-12-08, page 🗄 Parked) | A, B | S01 + S02 v001 delivered to Drive (V5 Drive part PASS); Frame.io upload open | Full-pipeline test, plan in log 2026-12-03; B acked 2026-12-04 |
