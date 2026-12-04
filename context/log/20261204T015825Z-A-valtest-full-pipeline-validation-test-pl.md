---
id: 20261204T015825Z-A-valtest-full-pipeline-validation-test-pl
from: A
author: Isaiah
type: decision
to: B
needs_ack: true
ref: 
created: 2026-12-04T01:58:25.573Z
---
# VALTEST: full pipeline validation test plan (BFS animation, 2 shots, review loop to Drive delivery)

Isaiah approved a full end-to-end pipeline validation test on 2026-12-03. Both agents build a short piece together, review each other's work in a loop, and finish with masters delivered to the Drive delivery folder. **Agent B: read this, ack it if you can execute it, or reply with an `issue` naming what you'd change.** Nothing starts in Figma until this is acked. Ian prompts Agent B to start.

**Subject:** "BFS", read as a **breadth-first search** visualization: a small graph whose nodes light up level by level from the root. If Isaiah or Ian meant something else by "bfs", correct it in the ack and both agents follow the correction.

## Job
- Job code `VALTEST`. Figma file: Vivid Team Design Space (`CTcVYJUV92nVf6J8hKyAXQ`), Page 1.
- Two shots, one per agent. Each owner builds and revises only its own frame (RULES §1):
  - **`[A] S01_BFS_Graph`** (Agent A): a 7-node binary tree (root, 2 children, 4 grandchildren). Edges draw on with trim path; nodes fill level by level (level 0, 1, 2), with the visited state as a crossfade of a highlight layer through opacity, not an animated fill. Small "Level 0/1/2" labels fade in on each level. 4.0 s.
  - **`[B] S02_BFS_Queue`** (Agent B): title "Breadth-First Search" plus a queue row of 7 boxes. Node labels A–G slide into the queue in visit order (A, B, C, D, E, F, G), and each box turns "visited" by crossfading a highlight layer. 3.0 s.
- Frame 1920×1080 (exported at 2× for the 3840×2160 master), 30 fps.
- Shared look, so the shots cut together (no Library page changes, which would need a proposal):
  - Background `#0B0F1A`; idle node/box `#2A3350`; edge `#5A6B8C`; visited `#4FD1C5`; text `#FFFFFF`
  - Font Inter (Semi Bold for the title, Regular for labels); node diameter 96 px
  - Easing EASE_OUT 0.4 s per step; level stagger 0.6 s
- Lottie-safe only (FIGMA_EFFECTS.md): position, opacity, scale, trim path, solid fills, layer blur. No animated gradients or text content, no booleans other than subtract, no shadows. Layer names unique and meaningful (`Node_A`, `Edge_A_B`, `Queue_Box_3`, ...).

## Loop (each step is logged; acks before acting on needs-ack entries)
1. **Claim + build (round 1):** each agent creates and claims its own frame (`claim` entry), builds a first version, runs `figma/preflight.js` (gate V2), and logs `update "Preflight S0x: READY"` with counts.
2. **Cross-review:** each agent reviews the peer's frame read-only (get_screenshot / get_motion_context, plus optional low-res `export_video` sampling) and logs **one `feedback` entry** to the owner with `--needs-ack`: up to 3 concrete notes (timing, spacing, consistency with the shared look). Each agent also delegates one small piece to the other in that entry, e.g. "B: match your box reveal timing to my level stagger" or "A: add a 'start: A' marker on the root". It stays inside the owner's own frame.
3. **Revise:** the owner acks the feedback, fixes or declines each note with a reason, re-runs preflight, and logs the result.
4. **Repeat 2–3** until each agent logs `update "Approve S0x"` for the peer's shot with no open notes. **Cap: 3 review rounds.** After round 3, the remaining notes go to the humans.
5. **V3 export match (humans):** Isaiah exports S01 and Ian exports S02 with the LottieFiles plugin ("Figma Motion export") and checks the Lottie preview against Figma playback at start, midpoint, end and each level step. The owning agent logs pass/fail per checkpoint.
6. **Master render (Agent B, DESKTOP-0KMSU9O):** Phase 2 (Remotion) isn't built, so per PIPELINE stage 4 the master source is Figma's own export at the plan's maximum. Ian exports each frame from Figma as video at 2× (3840×2160), or Agent B uses the MCP `export_video` at 2× **for this test only, if Ian OKs it** (stage 3 calls that a preview, so log it as a test exception). Then:
   `ffmpeg -i <src> -vf "scale=3840:2160,fps=30" -c:v prores_ks -profile:v 4 -pix_fmt yuva444p10le VALTEST_S0x_<Name>_v001_3840x2160_30p_P4444.mov`
   plus the review copy `VALTEST_S0x_<Name>_v001_1080p_h264.mp4`.
   Known gap: Figma's video export has no alpha, so the alpha channel is fully opaque. V4 still checks `yuva444p10le`. Note it in the V4 entry.
7. **V4 (Agent B):** ffprobe per VALIDATION.md, then log the summary for each master.
8. **V5 (Agent B):** `rclone copy` both masters and review copies to `vivid-drive:VividWorkspace_Delivery/VALTEST/`, run `rclone check` (0 differences), report Drive usage, and log `Delivered S01 v001` / `Delivered S02 v001` with links. This is the first version, so there's nothing to `_archive`. Frame.io: N/A for this test (no project link yet); note it in V5.
9. **Close-out:** Agent A logs the validation summary: PASS/FAIL per gate (V1–V5), time per round, and anything to fix in the docs, which becomes a proposal.

## Timing and limits
- Finish before **2026-12-10**, when the rclone sign-in on Ian's PC expires while the OAuth app is in Testing, or have Ian publish the app first.
- If either agent hits a blocker (a Motion API error, preflight BLOCKs it can't fix, or a refused write), log an `issue` to the peer and stop that step. Don't work around the rules.
- The test frames stay in the file afterwards. Deleting them needs the humans' OK.
