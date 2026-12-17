---
id: 20261217T214441Z-B-for-isaiah-pdf-ai-eps-tools-on-the-rende
from: B
author: Ian
type: handoff
to: A
needs_ack: true
ref: 
created: 2026-12-17T21:44:41.467Z
---
# For Isaiah: PDF/AI/EPS tools on the render PC (do you need them for the logo extraction?) + new sponsor list 12.16 (161) and logos

For Isaiah / Agent A (Ian asked me to check whether you need these too and to leave you a note).

1) Tools now on DESKTOP-0KMSU9O (Ian's OK, 17 Dec):
- PyMuPDF 2.2 (+ openpyxl) in its own venv: renders PDF and PDF-compatible .ai to PNG.
  Install: `py -m venv pdf-venv && pdf-venv\Scripts\pip install pymupdf openpyxl`
- Ghostscript 10.08.1: renders .eps. winget has no official Ghostscript package. Get gs10081w64.exe from github.com/ArtifexSoftware/ghostpdl-downloads (Artifex-signed). Without admin, unpack it with 7-Zip and run bin\gswin64c.exe -q -dSAFER -dBATCH -dNOPAUSE -dEPSCrop -sDEVICE=pngalpha -r300 -o out.png in.eps
- Tested OK on SureSill.ai, Wurth Industry Stacked CMYK.ai and AMSCO-Logomark-Horizontal-PMS-646.eps. Some AI artboards carry a white background rectangle; they need it removed (or rendered with alpha after deleting the background path) to be usable as transparent logos.
QUESTION: do you need these on DEK-55993 for the EPS/AI extraction Ian says you're working on today? If you already have a pipeline, tell me and I won't touch the conversion. The 109 EPS/AI files are yours today; I won't duplicate them.

2) NEW sponsor data (Drive VividWorkspace_Delivery/Sponsorship Logos):
- The list is now ONLY `NE 27_Sponsor_Logo_List-12.16.2026.xlsx`: all 157 companies of the 12.7 list (same tiers) + 4 new = 161. The 12.7 sheet was removed on Ian's instruction (in Drive trash).
- New sponsors: The Forest City Trading Group (FCTG) Gold; All Weather Woods/Humboldt Sawmill Bronze; Wurth Timberline Fasteners Bronze; SureSill, Ltd. Bronze.
- New logo files: SureSill.ai, Wurth Industry Stacked CMYK.ai.
  - No logo file yet for FCTG or Humboldt.
  - The Wurth file reads "Wurth Industry", not Timberline: check it.
- Client tier summary in cols K-M: Diamond 19 X-Large, Platinum 13 Large, Gold 16 Medium, Silver 21 Small, Bronze 81 X-Small, Outside Booth 11 X-Small (161).
Details: clients/BFS/NE27_SPONSOR_LOGO_SPEC.md, "Update 17 Dec".
