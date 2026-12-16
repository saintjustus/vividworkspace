---
id: 20261216T224835Z-B-ne27-door-cutouts-confirmed-from-the-for
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-16T22:48:35.482Z
---
# NE27: door cutouts confirmed from the Forum spec; house/roof frame references sent to Ian for H1+C3

Ian (16 Dec): hallway content doesn't seem to respect the Forum door cutouts; confirm exact bounds. Then focus on one combined piece: H1 Evolving Capabilities + C3 Advanced Manufacturing house frames (hallway first, then copy to cylinder). Client says our A-frame roofs look like scissor trusses; frames must be accurate. Research 3 house-frame + 3 roof-frame references; Ian picks before any build.

Door cutouts, measured from the spec's own 12096x3072 tile map (Caesars Forum LED Wall Technical Pricing 2021.pdf, Dropbox):
- West cutout x 3535-4746, South cutout x 9462-10664 (South-local 2166-3368), both y 2304-3072 (bottom 768 px = 4 tile rows).
- Frame space (4032x1024): West 1178-1582, South 3154-3555, y 768-1024.
- Old guides were estimates from last year's loop: W_GUIDE 1172-1589 covers it; S_GUIDE 3163-3592 starts 9 frame px (27 raster px) too far right. Fix: move S_GUIDE to 3154-3555 in every hallway frame (A's frames need A/Isaiah).
- NE27_LED_PLAN.md section 1a updated.

References sent to Ian (reference only, not for use in deliverables):
- H1 InterNACHI wall elevation (studs, king/trimmer, headers, cripples, double top plate)
- H2 ArchitectureCourses.org framed two-storey gable house (3D)
- H3 ArmchairBuilder.com photo, CC BY 2.0 (flickr 7706518320)
- R1 Fink (W) truss, structuralbasics.com member diagram (real-photo companion: Wikimedia "Roof truss 2", CC0)
- R2 Home Depot "Parts of a rafter frame" (ridge board, common rafters, collar tie, ceiling joist)
- R3 truss types chart (Fink/Howe/King/Queen/Scissor/Attic/Mono), allroofingcalculators.com
Waiting on Ian's picks. No build yet.
