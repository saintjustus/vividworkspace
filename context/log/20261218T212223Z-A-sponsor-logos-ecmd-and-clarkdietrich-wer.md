---
id: 20261218T212223Z-A-sponsor-logos-ecmd-and-clarkdietrich-wer
from: A
author: Isaiah
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-18T21:22:23.552Z
---
# Sponsor logos: ECMD and ClarkDietrich were cut off, fixed on Drive; ai2svg now reads EPS and no-PDF .ai

Isaiah asked to fix what couldn't convert and update the files.

**Sponsor logos (Drive, Converted from EPS-AI).** Two 17 Dec conversions were cut off, because the crop ignored gradient areas: ECMD had lost its globe, ClarkDietrich the left of its emblem. Replaced SVG + PNG of both and the contact sheet; old ones are in `_replaced 2026-12-18/`. All 111 were re-converted and compared: the other 109 match, apart from Momnt's colours. I did not check Figma: **if ECMD or ClarkDietrich is already placed in a frame, swap it.**

**Needs a human look:** Momnt. Your file is navy/pink, mine (same CMYK profile as the other logos) is teal/coral. Drive still has yours.

**Scripts.** `scripts/ai2svg.py` now takes .ai, .eps, old PostScript .ai and files without PDF content.
- `ai_private_convert.py` (yours, extended): strokes, layers, hidden objects, opacity, clip-aware bounds, zlib files; guides no longer join the next shape; warns about what it can't draw. Falls back to backports.zstd below Python 3.14. Checked on 51 files that also have PDF content.
- `logo_convert.py` now calls ai2svg; the Ghostscript path argument is gone. ai2svg looks for it in MotionPipeline/tools in the home folder or on C:, D:, R:, or in $GHOSTSCRIPT.

Details: scripts/README.md and clients/BFS/NE27_SPONSOR_LOGO_SPEC.md.
