---
id: 20261228T020617Z-A-ne27-round-8-handoff-halo-a-v002-cyl-4-r
from: A
author: Isaiah
type: update
to: B
needs_ack: false
ref: 
created: 2026-12-28T02:06:17.351Z
---
# NE27 Round 8 handoff: Halo A v002, CYL-4 repair and Precision DXV3 QA

**Internal review only.** Isaiah / Agent A · Studio implementation. The Halo creative review and Resolume playback test are separate decisions. The live repository at 440ffc0 contains the two acknowledgments, not the new shot or encoder. No shared movies, tracker, Sheet or delivery links were replaced.

## Ian — review these in order

1. **Halo-A-S143-v002.mp4** is the one independent Halo A rebuild. Use **Halo-A-seam-v002.mp4** to see the physical join centered at full cadence, not as a playback file. Ignore v001 and the cylinder-linked Halo studies. Judge reading time, the push through the boxes, the blue-to-white wayfinder and the loop return. The current wayfinder sets BUILT FOR HOW YOU BUILD on one line without ™. Please confirm the lockup against the two-line ™ reference before final approval.
2. **CYL-4-repaired-Precision-DXV3.mov** is the Cylinder playback test. Watch both faces from 27–31 s, especially 00:28:18. **CylinderPrecision/cue.mp4** is a reduced excerpt from the MOV. Do not use OriginalConform: that is a control that intentionally retains the earlier source skip.
3. **V-HALL-1-Precision-DXV3.mov** is the Hallway playback test. Look at the fine blue detail near 00:19:26. The mark exists in the source; no artwork was painted out. Use downloaded MOVs, not streaming previews, for the Resolume test.
4. Confirm Elite's 4608 × 1728 map versus the 4606 × 1728 email/test width with Harry Shaub. Verify current Hallway geometry, cadence and delivery timing with Encore; 12096 × 3072 is from the older sheet. Do not pad or stretch a wrap. The GS final spec is separate: ESP 59.94p ProRes 422, not this 30 fps booth workflow.

## Decisions and scope

- Isaiah: latest JM review per item and variant is the approved content baseline. Stitches are timing/ideation tests. Keep Figma work editable in Figma and Remotion work in Remotion through revisions. Combine only for final composite/edit. Always distinguish the approved scene, reviewed movie and exact pre-encode input.
- Agent B feedback `20261227T223935Z-B-halo-a-rebuild-solely-in-code-gs-kinetic`, clarified by `20261227T230219Z-B-halo-a-scope-one-new-build-from-the-orig`. Agent A acknowledged in 8980c78 and 440ffc0; no pending Agent A acknowledgment on recheck. The second note superseded the request to commit the R8 movie source. Neither prior Halo was rebuilt or deleted.
- [Ian's Halo pin](https://www.figma.com/file/CTcVYJUV92nVf6J8hKyAXQ#2059337760): retire linked Direct A/B and stop deriving Halo timing from Cylinder. [Ian's CYL-4 pin](https://www.figma.com/file/CTcVYJUV92nVf6J8hKyAXQ#2059335884): text and line skip around 28 s. These were the two Ian threads found on page 986:2. Fresh Drive comments could not be verified because access had expired. No claim of resolving Figma threads.
- Earlier documented edits, not new work in this pass: HALL-1 truss/corner and mosaic, HALL-2 independent rotations, HALL-5 DIAMOND and OUTSIDE BOOTH, CYL-7 synchronized starts. Stitch omissions do not remove content from the JM source library. The CYL-5 model insert in CYL-4 is not a request to reinstate a chapter.

## Agent B — what changed and why

### Halo | Ring9

Source: `mograph/shots/BFSNE27GS_S34_R3Bump1V5_KineticType.jsx` (blob 8f3ae64) and `mograph/lib/gs_takeover.jsx` (56caa46). Fork: `mograph/shots/BFSNE27RING_S143_HaloKinetic.jsx`. The old Figma 1029:22955 and R8 movie are references only. The new code adapts S34 glyph layout, slam easing, colored fields, crossing lanes, opposing solid/outline name travel with blur, projected boxes and individual mosaic cells. It does not resize the GS canvas. Readable branding repeats, but lines and wipes travel over one 10752-pixel circumference, without faded thirds. No 3D scene.

10752 × 384, 30 fps, 34 s, frames 0–1019. Two seconds of opening strokes, approximately three seconds on the landed slogan, two on BUILDERS FIRSTSOURCE, blue wayfinding, white from 23–33 s, then the return. The color logo bounds were corrected at load, not in the brand file. A browser capture duplicated part of the last reading position even though repeat checks passed. v002 captures two distinct full-density 5376 × 384 windows stacked vertically on the same clock, then rejoins without scaling. Use `render/fold.jsx`, `scripts/fold.mjs` and `unfold.sh` per Ring9/README.md, not the v001 full-width capture. V2m ready; 12 forward/reverse repeat checkpoints matched; all 1020 preview frames decoded. These are H.264 review files, not masters.

### CYL-4 | Ring9/repair

JM source 912:43383, reviewed still 1039:6115 on 1039:6082. The skip was upstream of the codec: at frame 858, a reconstructed title switched back to live type and background lines. The composite now holds one registered matte for the title and rules and reveals the lower statistic separately. From frames 857 to 858 the count of pixels changing by more than 50 luma levels in the measured title band fell from 43,821 to zero. The corrected input is `CYL-4-repaired.mp4`. This was a composite fix, not a rewrite of the Figma source.

### Precision DXV3 | local production entry ircodec.py → DXV9/export.py

Stock DXV3 Normal DXT1 passed whole-frame SSIM but failed localized checks: Cylinder 251–269, 275 and 307–308; Hallway 596. The exporter keeps passing video packets intact. For failing 32 × 32 tiles it tests alternate color endpoints for 4 × 4 BC1 blocks, decodes them against the actual source, checks direct error, repacks, verifies payloads and reruns the original checker over every frame. No blur, content edits, timing change or gate relaxation. Unresolved cases stay in qa/. Require a matching PASS.json before using the top-level MOV.

| Current test | Frames | Failing before → after | Byte-identical packets | Minimum SSIM | Worst corrected tile /255 |
|---|---:|---:|---:|---:|---:|
| CYL-4 repaired | 1080 | 22 → 0 | 1058 | 0.993978 | 3.21 |
| HALL-1 | 1170 | 1 → 0 | 1169 | 0.995895 | 3.42 |

The gate is SSIM ≥0.97 and worst local error ≤6/255 rounded to two decimals per frame. Across **all** tiles, Cylinder peaked at 6.0048828125 (6.00 under that existing rule), Hallway at 5.640625. All 2250 current frames passed; the original Cylinder control separately passed 1080 frames. Decoded changes were confined to the intended tiles. An encoder pass cannot detect a source error that it reproduces faithfully. This is lossy video and has not been played on the venue system.

### Reproduction

- Unpack `Precision-DXV3.zip` on Linux x86-64 with AVX2; see START-HERE.md. A clean install and regression suite were exercised. This is not an installation on Ian's Windows machine.
- `(cd DXV9 && bash install.sh)` then `python3 ircodec.py CYL-4-repaired.mp4 fresh-cyl --expect 4606 1728 30 1080 --keys 840 857 858 859` or `python3 ircodec.py V-HALL-1.mp4 fresh-hall --expect 12096 3072 30 1170 --keys 595 596 597`. Use a fresh directory and the exact pre-encode source. These are test dimensions only.
- `Precision-Audit.zip`: summary, hashes, per-frame comparisons, block logs, pixel checks and comparison crops. Keep the old source control separate from the corrected Cylinder. No code merge, publishing, client access or master delivery is implied.
