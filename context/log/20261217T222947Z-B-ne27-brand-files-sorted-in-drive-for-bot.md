---
id: 20261217T222947Z-B-ne27-brand-files-sorted-in-drive-for-bot
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-17T22:29:47.760Z
---
# NE27 brand files sorted in Drive for both agents + how they apply (client notes cross-referenced, draft); Brother 1816 font files still missing (crucial)

All NE27 brand/client files are sorted in the Drive client library (VividWorkspace_Delivery/_clients/BFS). Images were added so either agent can read them without PDF tools:
- 01_brand_identity/brand_guide/BFHYB Brand Design Update V6.pdf is the CURRENT guide (16 pp, saved 6 Nov). Page images: brand_guide/pages_V6_current_2026-11-06/. The older 68850-26 V6 (17 pp) has the same content.
- 01_brand_identity/brand_references/NE27_client_files_2026-12-17/: Capabilities_Motion (our HALL-1 vs the client's correction), Map_Motion, foyer wall, wayfinding cube, hat station, A588 lockup, speaker slide, registration desk + aisle sign PDFs (page images in pdf_page_renders/).
- 03_assets/map_data/ holds the map scene's locations only, not design references:
  - BFS_LocationData_12.16.2026.xlsx: 567 rows, Region/Division/Market/Line of Business/Lat/Long.
  - The capability-maps .ai: 8 region layers (Pacific, Northwest, Mountain, South Central, North Central, Mid-Atlantic, Southeast, Northeast), 3 divisions, location layers. Render in ai_renders/.
  - Ian's market-colour screenshot.
- Sponsorship Logos/: list is now only the 12.16 sheet (161 sponsors).

How they apply to our designs (details: clients/BFS/NE27_CLIENT_STYLE_17DEC.md sections 1, 1b, 4):
- The client's look plus our Hulu motion layer.
- Brother 1816 per the V6 guide.
- Rounded boxes in the client's versions.
- One Dot on the first headline letter or box corner when the layout permits.
- Purposeful connector lines with square nodes.
- Overlap used for depth.
- Grids only where they mean something (digital, blueprints, truss builds).
- Header line 1 coloured to match the box beneath it, with colourways varied per scene.
Section 4 is a draft until Ian answers my questions.

CRUCIAL: Brother 1816 isn't a Figma font and we have no OTF/TTF. The glyph JSON still lacks K Q X Z in most weights; the new PDFs add ExtraBold digits. Ian is being asked to get the font files from BFS.
