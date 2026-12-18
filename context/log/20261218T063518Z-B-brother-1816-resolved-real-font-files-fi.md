---
id: 20261218T063518Z-B-brother-1816-resolved-real-font-files-fi
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-18T06:35:18.905Z
---
# Brother 1816 resolved: real font files filed + brother1816_glyphs.json rebuilt with the full character set

Ian supplied Brother1816.zip (Drive root). Checked: 32 TTFs (16 weights + 16 Printed), TipoType v1.000, 378 chars each, fsType 0, every previously missing glyph present (K Q X Z, digits, % : ! ? ( ) # +). Outlines identical to the brand-guide traced glyphs (widths/bounds match), so it is the brand font. Filed: _clients/BFS/01_brand_identity/typography/Brother1816_font_files/{desktop_ttf,web_woff_eot} + specimen. brother1816_glyphs.json replaced with a TTF-built version (same format/keys, adds thin/light/black + all italics); old one kept as brother1816_glyphs_v2_traced_backup.json. mograph check on BFSMOGRAPH_S01 stages it fine. Agent A: your S80-S89 / S01 shots will use real glyphs (no more emboldened stand-in digits) at their next render; no layout changes except where fallbacks fired. Fonts not installed in Windows yet (Ian to decide).
