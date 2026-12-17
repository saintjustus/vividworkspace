# BFS: asset library and retrieval

## 1. The Drive asset library (one folder for everything)
**`VividWorkspace_Delivery/_clients/BFS/`** in Ian's Google Drive, inside the folder shared with Isaiah. Open it with Google Drive for desktop (rclone's `drive.file` scope can't see it; see `clients/README.md`). It's the merged "BFS Context Package" handed over on 3–4 Dec, plus the client files that were only in Ian's Dropbox. About 866 MB, 407 files. `manifest.csv` there lists the original package files with sizes and pixel/video specs.

| Folder | Contents |
|---|---|
| `00_START_HERE.md` | The original package's start page (its rules and history are carried into this repo folder, which is the canonical copy) |
| `01_brand_identity/brand_guide/` | `68850-26-BFS-BFHYB_Branding_Update-V6.pdf` + 17 page renders; **`BFHYB Branding Basic - V1.pdf`** (the source of the missing Brother 1816 glyphs) |
| `01_brand_identity/logos/`, `emblem/` | BFS logo SVG/PNGs (horizontal, vertical, mark; colour and reversed); BLDR LISTED NYSE emblem (use `*_full.svg`) |
| `01_brand_identity/typography/` | `brother1816_glyphs.json` (outlines), the embedded CFF subsets, the lockup glyph runs |
| `01_brand_identity/brand_references/` | Investor Day 2026 **Corridor Screen PSD** (3072×1024: the source of the Option 2 layout and the agency cut-outs), **Broad Street PSD** (5760×1080), the Investor Day **social post** mp4 (tagline-reveal reference), Media Cube and billboard artwork |
| `01_brand_identity/brand_references/NE27_client_files_2026-12-17/` | Client files sent 16–17 Dec: **`BFS-National_Event_2027-Capabilities_Motion.jpg` (our original vs the client's corrected style, the reference for every NE27 screen)**, `Map_Motion.jpg` (client map design), foyer wall, wayfinding cube, hat station, A588 event lockup, PPT speaker slide, registration desk + aisle sign PDFs. Notes: `NE27_CLIENT_STYLE_17DEC.md` |
| `01_brand_identity/brand_guide/BFHYB Brand Design Update V6.pdf` | The brand update guide as the client sent it 17 Dec (differs from the 68850-26 V6 file above) |
| `01_brand_identity/brand_guide/pages_V6_current_2026-11-06/` | 150 dpi page images of the **current** Brand Design Update V6 (16 pages), so any agent can read it without a PDF tool |
| `01_brand_identity/brand_references/NE27_client_files_2026-12-17/pdf_page_renders/` | Page images of the registration desk (7) and floor aisle signs (11) PDFs |
| `03_assets/map_data/` | **Location data for the map scenes only, not design references:** `BFS_LocationData_12.16.2026.xlsx` (567 locations, Line of Business, Lat/Long) and `2194-25-BFS-New_Capability_Maps_August_26-V1.ai` (8 region layers, 3 divisions, location layers; render in `ai_renders/`), plus Ian's screenshot of the market colours `BFS_markets_map_screenshot_from_Ian_2026-12-17.png` |
| `02_projects/docs/` | Text history (NYSE README versions v0–v3, Rev F notes, NE27 doc, Option 4 status) and the NE27 run of show `BFS27_ROS_v1_2026-11-13.pdf` |
| `02_projects/approved_style_frames/` | Full-res end frames of the finals. **Rev J is the house style** |
| `02_projects/iteration_frames/` | A 4-frame sheet for every iteration (33), plus `R0-R3_exploration/` (concept boards A/B/C, R1 and R2–R3 contact sheets) |
| `02_projects/storyboards_and_stills/` | Storyboards, Rev D layout options, contact sheets, Option 1 stills |
| `03_assets/photos_source/` | 11 BFS "Capabilities" originals (Denver, Salt Lake; up to 8256 px) + agency hero/square crops |
| `03_assets/cards/` | 13 prepared card photos, subject cut-outs and `cards.json` (photo, size, focus point, cut-out placement) |
| `03_assets/plates/` | NYSE TKTS plate + solved camera and plate map; NE27 ballroom plate (original, clean, and the layered `BFS_NE27_PixelCounts_layers.tif`) |
| `03_assets/references/` | Client mock-ups (Rev I layout, SiliconView billboard, hand-drawn storyboard), tool stills, NYSE concept stills, Times Square photos and the NYSE spec sheet, previous NE bumpers, `ne27_convention_booth/` (booth screen layout, cylinder motion example) |
| `04_pipeline_source/` | The code-driven renderer used so far (`PIPELINE.md`, `setup_workspace.sh`, `workspace/`), the Option 4 crane handoff kit, misc scripts |
| `05_latest_renders/` | Delivered finals: NYSE Option 2 Rev J, NYSE Option 1 Z4, NE27 photo v01, NE27 graphic v02 |

### Photos (03_assets/photos_source)
| Photo | Subject | Used for |
|---|---|---|
| Denver 001 | BFS trucks lined up in the yard | card `fleet`; NE27 C hero |
| Denver 010 | warehouse worker in hi-vis, arms crossed | card `worker`/`hero`; NE27 A hero |
| Denver 017 | forklift in a warehouse | card `whfork` |
| Denver 029 | aerial of the yard | |
| Salt Lake 002 | BFS Kenworth truck + worker in hi-vis | card `truck` |
| Salt Lake 008 | crew raising a wall, low angle | card `crew` |
| Salt Lake 011 | truck in the lumber yard | |
| Salt Lake 012 | aerial of a framed house | card `house` |
| Salt Lake 018 | aerial of trusses on asphalt | |
| Salt Lake 019 | aerial of a forklift carrying an A-frame truss | card `truss`/`fork` |
| Salt Lake 027 | forklifts in the yard | card `yard` (cut-out rejected) |

Card tags: `nailer`, `truck`, `fork`, `wall`, `crane`, `kitchen` are agency PSD cut-outs; `worker`, `crew`, `fleet`, `whfork`, `yard` are our mattes (rembg + pymatting); `factory` photo only; `house` photo + line art.

## 2. Originals that aren't in the library
**The client's `transfer` folder** (the brand "assets folder" BFS supplied) holds the original logos (AI/SVG/PNG), the emblem (Media Cube `.ai`), the Investor Day PSDs including **Install Services** (too large to copy before), the social mp4 and the NYSE spec PDF. Its **`upres photos/`** subfolder holds the hi-res originals used from Rev A on: **Portland 300** (two builders in a kitchen, with PSD masks), **FL Day 3 670** (crane lifting a wall panel), the Install Services composite, the woman with the nailer and the truck in hi-res, Salt Lake 019. `transfer/BFS_NYSE_Project/` was the NYSE delivery folder (Option 4 deliverables go in `04_Option4_Crane3D/deliverables_<preset>/<07|15>s/`). It was on Ian's studio PC and was moved; **ask Ian where `transfer` lives now.**

**Ian's Dropbox** (`PM/Previous Shows/'26 NYSE Video Content`, `PM/Active Shows/'27 BFS @ Caesars Forum`): deal memos, contracts, invoices (business only: never copy them into the library or the repo), and the NYSE spec PDF. Its old R1–R3 and Rev F render copies were deleted on 4 Dec.

## 3. Option 4 Unreal project (Ian's studio PC)
Engine `D:\UE_5.8`; project `Documents\Unreal Projects\nysecrane` (level `/Game/Main`, outliner `NYSE`, camera `Cam_SweetSpot`, sequences `LS_Opt4_Crane_07s` / `_15s`). Scripts `Tools\BFS_Option4\scripts\`, keys `Tools\BFS_Option4\anim\seqkeys_{07,15}_v2a.json`, renders `Saved\MovieRenders\`. MCP bridge `Tools\MCP\unreal_bridge.py` (register with `SETUP-CLAUDE-MCP.cmd`, start with `START-NYSECRANE.cmd`, listens on `127.0.0.1:8000/mcp`; it can't import files, so imports run as editor scripts). Denoising on the Quadro RTX 8000: OIDN for masters, OptiX for 2K previews only, NNE disabled (hangs the GPU).

## 4. Known gaps and what to ask for
| Need | Get it from |
|---|---|
| Complete Brother 1816 | Ask BFS for the licensed OTFs (clearance exists, 7 Nov). Done meanwhile: `brother1816_glyphs.json` v2 (6 Dec) merges the Basic V1 subsets (Bold K/U/X, Regular R) with V6; tool `scripts/bfs/cff/`. Still missing: Bold Q V Z and most digits, Regular J K Q X Z, Medium C J K P Q X Z |
| Rebuild NYSE Option 2 Rev J as an editable file | `transfer/upres photos/` + the Rev J numbers in HISTORY.md |
| Surveyed NYSE screen height | NYSE (current solve 8.5 m ±0.5) |
| NE27 per-screen playback files | Show playback format and fps from the producer (composites were 30 fps) |
| NE27 booth screen sizes | The booth/stage producer |
| Any speaker title | investors.bldr.com, checked before rendering |

## 5. Archive clean-up (3 Dec)
The handover arrived split by upload into `BFS_Context_Package` 1–4 and `BFS_Render_Archive` 1–5 under `VividWorkspace_Delivery/CLIENT CONTEXT AND ASSETS   BUIILDER FIRST SOURCE/`. All 495 files in its manifests arrived intact (sizes checked). The four package parts were merged into the library above (398 files moved, nothing lost). Added from Dropbox: Branding Basic V1 PDF, the layered NE27 plate, the booth screen layout and cylinder example, the run of show, and concept still 06 Exact Fit. Extracted from the archive zips before clean-up: the R0 concept boards and the R1/R2–R3 contact sheets.

On 4 Dec, with Ian's OK, the render archive, the duplicate PSDs, NE27 graphic v01 and the old Dropbox render copies went to the trash, and the old upload folder was removed (details in HISTORY.md, last section). The library now holds 407 files, about 866 MB.
