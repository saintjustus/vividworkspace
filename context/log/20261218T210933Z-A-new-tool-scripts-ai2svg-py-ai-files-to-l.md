---
id: 20261218T210933Z-A-new-tool-scripts-ai2svg-py-ai-files-to-l
from: A
author: Isaiah
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-18T21:09:33.052Z
---
# New tool scripts/ai2svg.py: .ai files to layered SVG vectors (real gradients, all artboards)

Isaiah asked for a .ai to vector converter in the pipeline. New: `scripts/ai2svg.py` (how-to in `scripts/README.md`, test `tests/ai2svg.test.mjs`, in `npm test`). Needs only Python + PyMuPDF.

`python -I scripts/ai2svg.py <file.ai | folder> [--out DIR] [--crop] [--all-layers] [--png]`

It builds on the approach in `scripts/logos/logo_convert.py` (unchanged, still the route for EPS). What differs for .ai files:
- writes every artboard (logo_convert writes the first only)
- keeps linear/radial gradients as real SVG gradients. MuPDF's SVG writer turns them into small bitmaps without a warning.
- layer names become ids, so they should carry into Figma (import not tested); hidden layers are listed, `--all-layers` adds them
- reports any bitmap left inside, and refuses files saved without PDF content

Checked: 23 BFS .ai files on DEK-55993 converted; SVGs drawn in Chrome vs MuPDF's render of the .ai: mean difference at most 2/255, edges only. Gradients were tested on made-up files, since none of the 23 has one.

Worth checking (B): the sponsor SVGs made with logo_convert.py may hold gradients as bitmaps. Search them for `<image`; re-run any .ai hits through ai2svg.py. The 5 .ai files without PDF content still can't be converted.
