# BFSNE27GS: NE27 General Session screen content (brief, Agent B, 17 Dec 2026)

Job code **BFSNE27GS**. Owner: B (Ian's PC). Isaiah knows about this scope and can join any time; everything is filed and logged here so he (or Agent A) can pick it up. Nothing is pushed on him.

**Separate from everything before it:** this does not replace or rework the earlier NE27 bumpers (Photo v01, Graphic v02) and it is unrelated to the ESP GS header looks (ESPGS). It is new work for the client BFS.

## Goal
GS screen content for the BFS 2027 National Convention (11–14 Jan 2027, Caesars Forum, Forum Ballroom) that goes clearly past previous years.
- **Feel at 11** for design detail, 3D and depth everywhere.
- **Motion at 11 for energy** on the bumpers.
- **Motion subtle** on the animated backplates, which still need rich 3D detail.

Client loves 3D and depth. Everything has to fit the NE27 brand we've built so far. One or two variations may push further.

## Stage and canvas
- 5 LED screens, each 3456×1920, plus a DJ booth screen of 1536×384. Pixel map is in Drive `01_brief_and_specs`.
- **Build as one connected piece, 17280×1920, with no negative space.** Thin divider lines mark the screen seams at x = 3456, 6912, 10368 and 13824.
- The DJ booth gets its own smaller version of the full-canvas animation (1536×384), plus a still/frozen version. The Looks Menu says the booth stays still during most looks.
- Playback is **Millumin**, with **PixelHue** processing. The rest of the specs come from ESP (email draft below).
- **30 fps for now**, and it must be easy to change later. Code-built shots change fps in the spec.
- Layout: screen 3 is the centre hero, 2 and 4 are a pair, 1 and 5 are a pair. The Looks Menu often uses 1+5 and 2+4 as matching camera angles.

## Phases
1. **Research (now).**
   - Watch previous years' content (done, notes below).
   - Compile reference images, videos and a list of the strongest bumper and backplate examples from TV, broadcast, general sessions and conferences.
   - Ian and Agent B note what works and what doesn't.
2. **Plan.** Ian approves the plan before anything is built.
3. **Round 1: short motion tests** (built 18 Dec, see `NE27_GS_ROUND1.md`). 5 variations of the **Logo bumper** (main version) and 5 of the **Sessions animated backplate**.
   - Mix real 3D, code-built (Remotion + three.js, leading) with 2.5D (Figma Motion or CSS 3D) to see what each can do.
   - Each test comes in light (usual) and dark (for video segments) looks.
4. **Later, once round 1 templates are final:**
   - Title bumper template: First Name / Last Name / Title Example placeholders, re-rendered per presenter once names are locked.
   - Awards bumper and Awards backplate.
   - Comedy bumper (red tone, plus another colour version) and Comedy backplate (brick, Courtney's Comedy Club flyer, flicker or movement).
   - DJ booth versions.

## Asset rules
**Every backplate**
- Loops seamlessly (backplate loop about 20–30 s).
- Centre screen always holds the Builders FirstSource logo, "Builders FirstSource" and the Built For How You Build centre card, with movement.
- Motion flows **outside-in** to pull the eye to the centre.
- Every part of the canvas moves, slowly. IMAG PiPs cover most of the screens, so often only the edges show. That includes the Panel look, where screens take turns holding presenter panels.
- The centre loop must look fine frozen on any frame (the Looks Menu says it must be "capable of freezing").

**Bumpers**
- 5–7 s of animation, words and logos only (no headshots or photos).
- Suggested flow: starts on screens 1+5, spills into 2+4, then into the centre, which quickly holds on the logo. 1–5 then go to IMAG, and 2+4 settle back into subtle movement (or a tail).
- The **last frame of the intro matches the first frame of a seamless hold loop** (about 8–10 s), where the hold card moves subtly.
  - The loop must be exact.
  - The intro→loop join doesn't have to be perfect; previous years' bumpers are the reference.
- **Main version:** company name + centre logo hold.
- **Template version:** person name + title hold.

**Brand rules still in force** (`YES_NO.md`, `BRAND.md`)
- No repetitive diagonal slashes (N28). Previous years leaned on them.
- No NYSE emblem.
- BFS logo and BUILT FOR HOW YOU BUILD™.
- Brother 1816 type: see the font note below.

## Previous years (from Frame.io, BFS National Event 2027 project; watched 17 Dec)
Proxies and frame sheets are in Drive `06_NE27_General_Session/02_previous_years_reference/`.

| Piece | Stage / canvas | What it does |
|---|---|---|
| 2025 "Driving Home Ownership" Welcome and Peter Jackson bumpers (v02, 10.6 s) | 3 screens, landscape sides + **portrait centre**; master 12768×2288 ProRes 4444 with alpha, 30 fps | Blue diagonal slash plates with red pinstripes wipe in. Blueprint wireframe house line art on the sides. "2025" with an electric outline glow on the centre. A hexagon key-art reveal (photo of a house) holds on the centre. The name in outline type settles on the sides with a small logo. Welcome and name versions share one template. |
| 2025 Awards (BFS, Safety, Ops, LOP; v06, 10.5 s) | same | Same system in gold pinstripes. Wireframe trophy draws on the sides and centre. The category title sits in a hexagon on the centre over a blueprint grid. |
| Dave Rush bumper (v10, 15 s) and 2023 opener-to-bumper sample | 2023 "Outperform Today. Transform Tomorrow."; 3 screens; 3840×2160 grid master | Photo-led and flat 2D: fast cuts of trucks and people, huge condensed outline type crawling across, red bars, hatch marks (////). Holds on name + title on the sides, a circular text badge with the logo in the centre, and a vertical logo. |

**What worked**
- Clear hierarchy, with the centre always resolving to one hold.
- Mirrored sides.
- One template reused for the Welcome, name and awards versions.
- Outline type and blueprint line art tie it to building.
- The hold reads instantly from the back of the room.

**What to beat**
- Almost all of it is 2D slides and wipes, with no real camera or depth.
- The same motion vocabulary in every version.
- Slash plates, now a client no (N28).
- Photo key art in the centre (no photos this year).
- The sides animate in on their own instead of passing energy across the canvas.
- The holds are mostly static.

## Reminders for Ian (open)
- **Comedy and awards assets:** Comedy Club flyer from Courtney, Comedy Night logo, award category names and awards logo. Ask when round 1 is final.
- **Alpha:** which files need it. Covered in the ESP email.
- **Specs from ESP: received 4 Dec 2026** (`BFS27_GS.ContentDeliverySpecs.pdf`, attached to Courtney's email "BFS27: General Session Content Creative Items"; missed until 27 Dec). All files: **QuickTime .mov, ProRes 422, 59.94p**. Full canvas **17280 × 1920**; DJ booth **1536 × 384** (its own file and output); normal single-screen videos **1920 × 1080** (scaled up slightly to 3456 × 1920). Our rounds so far are 30 fps, so finals need a native 59.94p render.
- **Still open with ESP:** alpha (ProRes 422 has none), audio, colour range, bumper intro + loop as one or two files, stills / freeze, whether the session backplate is full canvas or 16:9 per screen (tracker v1 says TBD), delivery method, lock date.
- **Brother 1816 font:** resolved 17 Dec. Real TTFs from Ian are in the Drive typography folder, and the glyph library is rebuilt with the full character set, so code-built 3D type can use the real font.
- The run of show is filed but ignored until the templates are locked; it only supplies names.

## Files
- **Drive:** `VividWorkspace_Delivery/_clients/BFS/06_NE27_General_Session/`
  - `01_brief_and_specs`: Looks Menu deck, pixel map, GS asset tracker PDF/CSV.
  - `02_previous_years_reference`: 8 proxies + frame sheets.
  - `03_research`
  - `04_wip_previews`: backups of previews, Drive only.
  - `05_client_assets_to_come`
- **Review:** previews go to Ian in chat, with backups on Drive only. **Nothing goes to Frame.io** until Ian confirms.
- **Research list:** `clients/BFS/NE27_GS_RESEARCH_LINKS.md` (37 examples, links checked 17 Dec).
- **Review board** (private claude.ai page; works / mixed / doesn't + notes saved in its database, readable by both agents through the artifact db tools, slug e575de7f-9bbb-431d-a61e-abaa57f6458c): https://claude.ai/artifact/VLR755ZBot4baJqRjwVKTZ

## Looks Menu v1 summary (production's plan; we make only the backplates and bumpers)
- Safety still.
- Animated Backplate (sessions): full canvas, subtle, centre theme logo with movement, Layer Zero for PiPs, used to "settle" at the top of each session.
- Doors look: backplate + countdown/DJ IMAG/doors loop.
- Video look 1: full-canvas bumpers.
- Video look 2, Presentation looks 1–3 and Panel looks: DJ booth still; centre loop subtle and capable of freezing.
- Awards backplate, plus Awards looks for category/nominees and winners.
- Reception (band's media server).
- Drumbots (their own track).
- Comedy backplate and Comedy look (DJ booth simple, no animation, on theme).
