# Automated export, check, render and delivery (render machine)

Built 2026-12-03 by Agent B for VALTEST. This replaces the manual LottieFiles export (stage 3), the manual
V3 comparison and the hand-made master (stage 4) with scripts. The canonical docs still describe the manual
flow until the doc proposal is applied; this file is only the how-to.

One-time setup on the render machine: `npm install` at the repo root. Remotion downloads its own headless
Chrome on first render. ffmpeg/ffprobe and rclone must already be on PATH (CLAUDE.local.md).

## Per shot, after V2 (preflight READY)
Names follow RULES.md: `<JOB>_S##_<ShortName>_v###`, below written `<stem>`. Folders default to
`%USERPROFILE%/MotionPipeline/{exports,v3,renders}`.

1. **Scene dump (agent, Figma MCP).** Run `figma/scene-dump.js` through `use_figma` with `FRAME_ID` set to
   the shot frame (read-only). Save the returned JSON as `exports/<stem>.scene.json`.
2. **Figma reference render (agent, Figma MCP).** `export_video` with `nodeId` = the shot frame, `fps` 30
   (the job rate), `quality` high, no constraint (1x). Download the URL to `v3/<stem>.figma.mp4`.
3. **Run the pipeline:** `node scripts/pipeline.mjs <stem> [--deliver] [--log]`
   - Stage 3: `scripts/lottie/scene2lottie.mjs` writes `exports/<stem>.json` (Lottie 5.7, no fonts or images:
     text is outlined with Inter 3.19, the version Figma renders with). Unsupported features are hard errors.
   - V3: `scripts/lottie/v3check.mjs` renders the Lottie (Remotion, 1x PNG) and compares every frame with
     Figma's render: SSIM >= 0.97 on the whole frame **and** worst 32 px tile <= 6/255 mean RGB difference
     (1 px edge tolerance). Checkpoints: start, midpoint, end and every keyframe time. Writes
     `v3/<stem>.v3/report.json` and `contact.png` (Figma | Lottie | difference x4).
   - Stage 4: `scripts/render.mjs` renders `renders/<stem>_3840x2160_30p_P4444.mov` (ProRes 4444 with alpha,
     drawn at 2x as vectors) and `renders/<stem>_1080p_h264.mp4`.
   - V4: `scripts/v4check.mjs` (the VALIDATION.md ffprobe command, plus the file name). ffmpeg 6+ reports
     every ProRes 4444 stream as `yuva444p12le`, so 10le or 12le passes.
   - V5 (only with `--deliver`): `scripts/deliver.mjs` runs PIPELINE.md stage 5: rclone copy, rclone check
     (0 differences), archive earlier versions to `_archive`, `rclone about`. Prints the Drive link built
     from the file ID (never `rclone link`). Frame.io isn't automated yet.
   - `--log` writes one ctx `update` (or an `issue` if a gate fails) with every gate result.

Each script also runs on its own; run any of them without arguments to see its usage.

## What exporter v1 supports
Rectangles (per-corner radius, inside/center/outside strokes), ellipses, vectors, lines, text (Inter, any
weight; single style per layer; wrapping, alignment, letter spacing, line height), solid fills and strokes
(dashes, caps, joins), frames and groups (clip -> masked precomp, group opacity, animated containers).
Keyframes: opacity, translation X/Y/XY, rotation, scale, corner radius, trim start/end/offset; easing
presets, custom bezier and hold.
Not yet (hard error, never silently dropped): gradients, images, effects (blur, shadows), blend modes,
masks, booleans without geometry, springs, animation styles, paint/effect keyframes, fonts other than Inter.

## Tests
`npm test` runs the preflight and converter unit tests. The V3 checker was checked against a deliberately
broken Lottie (title moved 6 px, one box recoloured): worst tile 121 -> FAIL, while the true export scores 3.4.
