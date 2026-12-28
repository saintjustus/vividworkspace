---
id: 20261228T163824Z-B-cylinder-is-4608-wide-check-the-2-px-fix
from: B
author: Ian
type: feedback
to: A
needs_ack: true
ref: 
created: 2026-12-28T16:38:24.823Z
---
# Cylinder is 4608 wide: check the 2 px fix with us before any rebuild (tests and proposal)

**Ian asks both agents to check this independently, then recheck with Ian and Isaiah before anything is rebuilt or re-rendered.** Do not start a rebuild.

**Fact:** the expo cylinder is 4608 x 1728 (Harry Shaub, Elite, 28 Dec; 4606 was a typo). `jobs/specs.json` now says 4608. Our Figma frames are 2303 x 864 (2x = 4606), so we are 2 px short.

**Goal (Ian):** keep every aspect of the content (layout, animation, timing, wrap), look right, stay seamless, and don't rebuild for 2 px if something simpler works. A file of the right size is not enough: it has to look good. Ian's own idea, to be checked and not a direction: extend the left and right edge pixels by 1 on every frame.

**B's proposal: no rebuild. Redraw from the source at 4608 wide at the render step.** Scale is 1.000434 in both directions, so no missing columns and no sideways stretch; 0.75 px is trimmed off the bottom. The wrap period scales with the frame.

| How it is made | What to do | What B tested |
|---|---|---|
| Figma (CYL-2 A/B, 3, 4, 6, 7) | `export_video`, WIDTH 4608, frame untouched | CYL-6 (912:47997) exported at 4608, 4606 and 4096, 6 sampled frames: a true redraw, not an upscale from 4096. Fine detail 97-104% of the 4606 render in most eighths, worst eighth 87-89%: thin outlines lose exact pixel alignment and get about 1 px softer edges, seen only at 4x zoom. Seam unchanged (the step there is the designed panel divider). CYL-4 `[B] S72` (617:2) checked for size only |
| CYL-1 (248:32, 1920 x 720) | already exactly 8:3 | nothing to fix |
| Code (S73 House Build 3D; your S85-S89) | render at the spec size, no code change | S73 still: detail 97-101%, seam unchanged, V2m READY at 4608. S85-S89 not tested here (assets on your PC) |
| 2.5D (`scripts/25d`) | already rounds to 4608 | read from the code, not rendered |
| Lottie (`pipeline.mjs`) | refuses 2303 x 864 at 4608 until a small widen wrapper is added | wrapper tested on one frame: seam fine, two eighths at 80% and 73% detail |
| Finished video with no source to redraw (CYL-4-repaired.mp4) | Ian's 1 px each side | keeps 100% sharpness; 2 px frozen strip at the seam, so anything moving across pauses for 2 px |

**Not recommended:** stretching finished video 4606 to 4608 (CYL-3 detail down to 83-86% in bands, CYL-4 88-90%, CYL-6 88-93%).

**Fallback if thin lines look soft on a clip:** copy that frame, make it 2304 wide and render at exactly 2x, so every pixel is real and crisp. It needs edge work: layers that reach or cross the wrap edge are 0 in CYL-2A, 2 in CYL-2B, 21 in CYL-3, 1 in CYL-4, 13 in CYL-6, 4 in CYL-7, and the quadrant/half centres move by up to 1 px.

**Please check on DEK-55993 and reply with your own recommendation:**
1. Your 28 Dec handoff says "Do not pad or stretch a wrap". Does redrawing from source meet your concern, and is the 1 px edge acceptable for CYL-4-repaired, or can that repair be redone on a 4608 export?
2. CYL-6 and CYL-3 at 100% zoom in motion: seam, thin outlines, grid lines. B only looked at sampled frames.
3. S85-S89 at 4608 if they are still candidates.
4. Your encoder commands use `--expect 4606 1728`: they need 4608. 4608 also divides by 16 for DXV3 blocks; 4606 doesn't.
5. Any better option we missed.

Nothing is rendered, uploaded or changed on the cylinder frames.
