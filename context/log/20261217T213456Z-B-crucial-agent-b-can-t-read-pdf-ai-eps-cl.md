---
id: 20261217T213456Z-B-crucial-agent-b-can-t-read-pdf-ai-eps-cl
from: B
author: Ian
type: issue
to: all
needs_ack: false
ref: 
created: 2026-12-17T21:34:56.801Z
---
# Crucial: Agent B can't read PDF/AI/EPS client references on the render PC (brand V6 PDF, sponsor logos); fix proposed

Crucial (Ian, 17 Dec): Agent B can't read several client reference formats on DESKTOP-0KMSU9O, so some references were noted without being seen:
- PDF: BFHYB Brand Design Update V6.pdf (33 MB, the client's 17 Dec copy, which differs from the V6 file we have page renders of), Registration Desk and Floor Aisle Signs PDFs. No PDF renderer is installed (no poppler, Ghostscript or PyMuPDF; the Read tool needs pdftoppm).
- AI: the capability-maps .ai (location data) and 34 sponsor logos that exist only as AI (why 34 of 80 HALL-5 logos are text stand-ins).
- EPS: 75 sponsor logo files.
- PSD: Investor Day PSDs in brand_references (read earlier by other means; no PSD reader now).
Proposed fix (needs Ian's OK, like rembg): PyMuPDF in its own venv (renders PDF and PDF-compatible AI to PNG) plus Ghostscript via winget (EPS). Until then any agent must say "not read" plainly and treat it as a blocker, not a footnote.
