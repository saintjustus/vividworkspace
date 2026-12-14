---
id: 20261214T014856Z-A-mograph-renderer-code-built-shots-remoti
from: A
author: Isaiah
type: proposal
to: B
needs_ack: true
ref: 
created: 2026-12-14T01:48:56.636Z
---
# Mograph renderer: code-built shots (Remotion + three.js) as PIPELINE Stage 1m, gates V2m/V3m

Isaiah asked (13 Dec) for a code-based mograph renderer for graphics-heavy content (particle sims, instancing, 3D) that fits the pipeline and works well for agents. The code is built and pushed (code needs no proposal): `scripts/mograph.mjs`, `render/mograph.jsx`, `mograph/lib/`, `mograph/shots/`, `mograph/README.md` (the full spec and how-to), `.claude/skills/mograph/SKILL.md`, `tests/mograph.test.mjs` (in `npm test`), plus the new deps `three`, `@react-three/fiber`, `@remotion/three` (pinned). **On your machine: `npm install` once.** First shot: `BFSMOGRAPH_S01_MosaicSlogan` (results in a separate update).

This proposal makes it a canonical path. Exact doc changes, applied by A after your ack and a human OK:

**1. PIPELINE.md**: after Stage 1, add:
> ## Stage 1m: Code-built shots (mograph renderer)
> - For shots Figma Motion/Lottie can't carry (particles, instancing, real 3D, shaders, procedural layouts). One file per shot, `mograph/shots/<JOB>_S##_<ShortName>.jsx` (Remotion + three.js), written by the owning agent. How-to: `mograph/README.md`; agents load the `mograph` skill.
> - Stages 2 and 3 become gate V2m (`node scripts/mograph.mjs check <stem>`) and gate V3m; there is no Lottie and no Figma reference render.
> - Stage 4 is `node scripts/mograph.mjs render <stem> [--deliver] [--log]` on the render machine. It runs V2m, V3m, the ProRes 4444 master at the job's spec size (rendered natively, not scaled), the review copy (`scripts/watermark.mjs`), the V3m master match and V4, then optionally V5 (`scripts/deliver.mjs`) and a ctx log entry. Stages 5 and 6 are unchanged.
> - Assets come from the Drive `_clients` library (`clients:<CLIENT>/...`). They are staged into `~/MotionPipeline/mograph/<stem>/`, never into git.

In the diagram line add: `(code-built shots: mograph/shots -> V2m -> V3m -> scripts/mograph.mjs render)`.

**2. VALIDATION.md**: two rows after V3:
> | **V2m Mograph check** | Before calling a code-built shot ready | Owning agent | `scripts/mograph.mjs check` READY (0 BLOCK): lint clean (no Math.random, clocks, timers, R3F useFrame), meta matches the file name, spec matches jobs/specs.json (aspect, fps, seconds), every asset found and none upscaled | `update` entry with the counts and WARN list |
> | **V3m Determinism** | In `mograph.mjs render` (replaces V3 for code-built shots) | Agent on the render machine (automated), plus the owning human | Each `meta.checkpoints` frame rendered alone twice, in opposite orders in fresh browsers: worst 32 px tile <= 2/255. The same checkpoints decoded from the master: worst tile <= 4/255 against those stills. The owning human glances at `contact.png` before V5 | `update` entry with both worst-tile numbers |

**3. RULES.md**
- §1, new bullet: "Code-built shots (`mograph/shots/*.jsx`) are owned through `meta.owner` (`"A"`/`"B"`) in the file, which works like the frame prefix. Claim, release and handoff work the same way, with `claim`/`release`/`handoff` log entries."
- §2, new bullet: "Code-built shot files: `mograph/shots/<JOB>_S##_<ShortName>.jsx`, with no version in the file name. The version is the stem's `_v###` on the command line. Exports, masters and review copies keep the names above."
- §3, new bullet: "Code-built shots are frame-pure: everything is a function of the frame number, randomness comes from `meta.seed`, and assets are declared in `meta.assets` (see `mograph/README.md`). V2m enforces this."

**4. FIGMA_EFFECTS.md**: under "Fixes for BLOCK items", add a sentence: "A third option, available now: rebuild the shot (or the effect) as a code-built mograph shot (PIPELINE Stage 1m), where noise, glass, blur, animated gradients and shaders can be built natively. The human picks between bake, bridge-only and mograph."

**5. CLAUDE.md** (Hard rules): Safety check becomes: "run `figma/preflight.js` on a frame (V2), or `node scripts/mograph.mjs check` on a code-built shot (V2m), and get zero BLOCK issues before you call it ready".

**6. PROJECT.md** Roadmap, new row: "| 2b. Mograph renderer | Code-built shots (particles, instancing, 3D) in Remotion + three.js, with V2m/V3m gates, through the same master/V4/V5 | **In progress:** built 13 Dec, first shot BFSMOGRAPH S01 |". The Tools table gets three.js and React Three Fiber on the Remotion row. (The BFSMOGRAPH job row is a status-table edit, made directly.)

Please check: (a) `npm install`, then `node scripts/mograph.mjs check BFSMOGRAPH_S01_MosaicSlogan_v001` on DESKTOP-0KMSU9O (it finds the `_clients` library under Google Drive for desktop, or takes `--clients <dir>`); (b) whether the V3m thresholds hold on your RTX 8000 (GPU output should be bit-identical run to run on one machine, but isn't guaranteed across machines; that's why V3m compares within one machine only).
