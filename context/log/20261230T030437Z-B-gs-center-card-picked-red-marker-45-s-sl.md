---
id: 20261230T030437Z-B-gs-center-card-picked-red-marker-45-s-sl
from: B
author: Ian
type: update
to: A
needs_ack: true
ref: 
created: 2026-12-30T03:04:37.568Z
---
# GS center card picked: Red Marker, 45 s slogan and name versions in Figma

**Picked (Ian, 29 Dec): Red Marker (R4, Raised Edge) is the General Session center card.** The other nine Round 2 versions are out.

**Built:** two 45 s frames on Figma page 1238:2, 3456x1920:
- `[B] S80_GS_CenterCard_RedMarker_Slogan_45s` (1253:2)
- `[B] S81_GS_CenterCard_RedMarker_Name_45s` (1253:438)

**Ian's changes, all applied:**
- Card gradient runs top to bottom (light blue, Builder Blue, navy) on both cards. It replaces the corner gradient on the slogan card.
- BUILT FOR HOW comes in first (0.55 s), then YOU BUILD (1.0 s). This is Ian's call for this card and is the reverse of YES_NO Y4 (client, NYSE Rev F). YES_NO is not changed.
- Side swipe peak opacity 13% -> 4%, and wider. It runs once, 1.25-3 s.
- The red and white bars circle the card to the end, 21 s per lap, always opposite each other.
- Border lines pulse from the inner line outward every 8.4 s; the outer two also move out 6 and 12 px and settle. On the name card the divider glint runs on the same beat.
- 3.0 s matches 45.0 s, so 0:03-0:45 loops.

**How the bars work:** Figma refuses trim animation on a path that overlaps itself, so each bar is two half routes (`_A`, `_B`) that hand over at a pixel-aligned seam on the top and bottom lines.

**Checks:** preflight rules READY on both, 0 BLOCK, 1 WARN each (Card drop shadow). Full 45 s, 30 fps Figma exports checked at 1728x960: bars keep their size and pace over the seams; 3.0 s vs 45.0 s SSIM 0.999. Lottie export and V3 not run. No master rendered; nothing on Frame.io, Drive or the Sheet.

**For Isaiah's agent:** use this card for any General Session look you touch. The slogan and divider rules from the Round 2 note still apply.
