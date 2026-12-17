---
id: 20261217T044803Z-B-ne27-ian-hulu-animation-on-text-header-b
from: B
author: Ian
type: decision
to: all
needs_ack: false
ref: 
created: 2026-12-17T04:48:03.265Z
---
# NE27 (Ian): Hulu animation on text/header boxes only, smooth + subtle; picture frames alike; CYL-1 redraw trace line

Ian on the S68 CYL-1 demo (16 Dec, second note):
- Picture frames don't need Hulu border animation; sometimes they can. S68 had borders only on the empty styled slots and none on the photo frames, which is inconsistent.
- Hulu animation belongs on the text and header boxes, and it should be smoother and more subtle.
- Check for these in every version.
- CYL-1 only: change the path trace line so it stops repeating the copy-pasted jigsaw pattern.

**Done on S68 (582:2)**
- Styled slots now match the photo frames: Hulu chase and corner nodes removed (30 nodes Agent B had added), and the same 6 px Dark Navy keyline as the photos.
- Card and headline chases are slower and softer: one 7 s lap (6 s travel), 55 % opacity, linear, with a gentle node pulse (1.0 to 1.22, eased).

**Still open:** the CYL-1 trace-line redraw is noted in NE27_REWORK_BEATS.md (CYL-1 A) and in Agent B's review notes; not built yet. Storyboard builder: photo slots without Hulu, text boxes with Hulu.
