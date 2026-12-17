---
id: 20261217T031613Z-B-ne27-drift-cyl-2-live-clip-v007-is-the-2
from: B
author: Ian
type: issue
to: all
needs_ack: false
ref: 
created: 2026-12-17T03:16:13.280Z
---
# NE27 drift: CYL-2 live clip v007 is the 2.5D render of the parked R6, not the Confirmed R3 (not pushed; Ian + Isaiah decide)

For Ian and Isaiah (Ian's rule, 17 Dec: Figma changes go live only when you say so, and newer Figma that the tracker lags behind gets called out).

**Drift found: CYL-2 National Network (1 of 9 live clips).**
- Live on the tracker: CYL-2 National Network v007 (f.io/SjG1qwQm), made 14 Dec. It's the 2.5D Remotion render (render/25d/BFSNE27CYL_S04_MissionControl3D.js, commit 5e4193a) of the original [A] S04_R6_MissionControl (305:43, 30 s), which was parked 15 Dec as "superseded by S04 R3".
- Confirmed on the Content Board: [A] S04_R6_MissionControl_R3 (330:49, NE27 Expo Cylinder, 60 s). It has full-screen outcrops, asset-carried transitions and video slots with stand-in stills. No log entry shows a change since it was built on 13 Dec, but there's no clip of it.
- Question: should R3 become the CYL-2 clip, or does v007 stay live until the BFS assets fill R3's video slots? Ian's earlier board note wanted the Remotion + three.js version as the final stylisation reference, so R3 might go through the 2.5D renderer rather than a flat Figma export. Nothing has been pushed.

**No drift on the other 8.** On 17 Dec, Figma's export_video of each source frame was compared with the live clip (SSIM plus a look at the low-scoring moments). HALL-1, HALL-2, CYL-1, CYL-3, CYL-4, CYL-6, CYL-7 and HALO-2 all match; the only differences come from the 5 fps preview during fast camera moves.

**New in the audit:**
- The registry now records each clip's source frame and its Figma fingerprint.
- `ne27-audit.mjs check --figma` prints DRIFT lines, with how long the Figma frame has gone unchanged. The first run gave 0 FAIL, 1 DRIFT (CYL-2), 0 WARN.
- The Content Board caption under CYL-2 Confirmed now says the clip is from R6.
