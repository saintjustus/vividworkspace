---
id: 20261214T192358Z-B-espgs-s23-s25-finger-animation-reworked-
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-14T19:23:58.340Z
---
# ESPGS: S23 + S25 finger animation reworked, now 12 s

On Ian's request. Page ESP GS Screens, [B] S23_NoirHands_Anim and [B] S25_FullBleedNight_Anim. Each finger starts curled (rotated 58/66/74 deg toward the palm, scaled to 40% at the knuckle), then uncurls one at a time: finger 1 at 2.6 s (S23) / 3.8 s (S25), 1 s each, with both hands in sync. After all three have settled (5.8 s / 7.0 s), each finger sways on its own period (3.0 / 3.8 / 2.6 s) and amplitude (about 1.5-2.6 deg), with a slight scale breathe. Timelines are 12 s; palm, glow and sparkle tracks were stretched to fit. Previews were replaced in MotionPipeline/clients_src/ESP/previews and sent to Ian. No renders.
