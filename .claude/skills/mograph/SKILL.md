---
name: mograph
description: Build, preview and render code-built motion graphics shots (particles, instancing, 3D, shaders) with the repo's mograph renderer (Remotion + three.js). Use when a shot needs effects that Figma Motion / Lottie can't carry, or when asked to make, edit, preview or render a file in mograph/shots/.
---

# Mograph shots

Read `mograph/README.md` first (rules, library, gates). Then work in this loop:

1. **Sync and own.** Run `node scripts/ctx.mjs status`. A shot's `meta.owner` is its lock, like `[A]`/`[B]` on a Figma
   frame. Only edit your own shots. For a new shot, copy `mograph/shots/BFSMOGRAPH_S01_MosaicSlogan.jsx` to
   `mograph/shots/<JOB>_S##_<ShortName>.jsx` and set `meta` (owner = your agent letter). Read the client's
   `clients/<CLIENT>/YES_NO.md` and `BRAND.md` before you design.
2. **Check after every edit:** `node scripts/mograph.mjs check <stem>` must say `V2m READY`.
3. **Look at it.** Render a still with `node scripts/mograph.mjs still <stem> --at <s> --width 1920` and Read the PNG it
   prints. Use `contact <stem>` to see the whole arc in one image. Crop 4K stills with ffmpeg to check detail at 1:1.
   Iterate until it looks right. Don't judge motion from one frame: check several checkpoints.
4. **Human review.** `node scripts/mograph.mjs preview <stem>` makes a fast H.264. Send it with SendUserFile.
5. **Render only when the human asks** (BFS: Y31): `node scripts/mograph.mjs render <stem> --log`, which runs V2m, V3m,
   the master, V4 and the log entry; add `--deliver` for V5 on the render machine.
6. **Log and commit.** Commit the shot file (code only; media stays in `~/MotionPipeline`). Log what changed with
   `ctx.mjs log`, including the V2m/V3m numbers.

Rules that fail the gates: no `Math.random`, clocks, timers or R3F `useFrame`. Everything must be a function of the
frame (`useT`). Write buffers and the camera in `useFrameLayout`, use `rng(meta.seed)` / `hash01` / `noise3` for
variation, and load assets with `useAssets` before the canvas mounts.
