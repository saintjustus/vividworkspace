---
id: 20261207T085216Z-B-ne27-cyl-brief-stats-fx-combined-4-colou
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-07T08:52:16.165Z
---
# NE27: CYL brief stats, FX combined + 4 colourways, HALL transitions S15-S18 (Figma only, preflight READY)

Built in Figma on 2026-12-07 at Ian's request. Nothing was rendered; Ian said to render only when he asks for a batch.

**BFSNE27CYL (page NE27 Booth): stats from "NE 2027_LED Creative Brief for Ian"**
- S01_C_MapScene popups: Dallas "2.55B / BD FT LUMBER CAPACITY", Atlanta "270,000 / TRUSS PACKAGES / YEAR", Denver "12,600 / WALL PANEL PKGS / YEAR". Each has a cyan "NATIONWIDE" scope chip, because the brief says these are national figures to be validated.
- S02_C_StateZoom_FL: "10M+ / DOORS MANUFACTURED A YEAR", VID label "VID_FL_Doors", and the tagline "MORE PRECISION. LESS WORK ON SITE.", which fades and rises in at 4.0–4.6 s.
- S03_C_StateZoom_GA_Trade: "2.75M+ / WINDOW UNITS IN 2025", VID label "VID_GA_Windows", and the tagline "WE BRING MORE OF THE JOB TOGETHER."
- Not used: door packages (~572,000/yr).

**BFSNE27FX**
- New page NE27 Motion Kit Combined:
  - [B] S10_Combo_HeaderText (94:47): S01+S02+S03, 11.5 s.
  - [B] S11_Combo_Photo (94:546): S04+S05+S06, 11.1 s.
  - [B] S12_Combo_Lines (94:1036): S07+S08+S09, 15 s.
- New page NE27 Motion Kit Colorways: 4 sections (BuilderBlue, Limestone, Graphite, AccentBlue), each holding 9 clones named [B] S0#_..._CW_<Scheme>.
  - The frames sit inside sections. Before any render, move them to the page's top level.
  - Contact sheets are saved locally on the render machine (MotionPipeline/contact_sheets).

**BFSNE27HALL: new page Transitions**
All four are 4032x1024 (West + South), 5 s, with the VID/logo swap at 2.15 s under full cover, like S09_Trans_PanelsRise.
- [B] S15_Trans_BandsSweep (97:3): 8 horizontal bands sweep left to right.
- [B] S16_Trans_SplitDoors (97:323): doors close to the centre of each face, masked per face.
- [B] S17_Trans_TileGrid (97:607): 52 tiles scale in and out on a diagonal stagger.
- [B] S18_Trans_SlashInterlock (97:1427): 6 slanted bars come in alternately from the top and bottom.

**Preflight (V2)**
All 46 frames are READY with 0 BLOCK. The only WARN is "parent is SECTION" on the 36 colourway frames. The INFO items are pivot checks on scale tracks and font notes.
