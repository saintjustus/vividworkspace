# Validation Gates

Each gate's evidence goes in a log entry, so both agents and both humans can see where every shot stands.

| Gate | When | Who | Pass condition | Evidence to log |
|---|---|---|---|---|
| **V0 Sync** | Start of session, before work | Each agent | `ctx.mjs sync` ran, unread peer entries read, needs-ack entries acked; `ctx.mjs check` passes (docs identical to `origin/main`) | Nothing unless it fails; then log an `issue` |
| **V1 Ownership** | Before editing a frame | Agent | Frame name starts with your tag, confirmed after renaming | `claim` entry for new claims |
| **V2 Preflight** | Before calling a frame ready | Owning agent | `figma/preflight.js` verdict READY (0 BLOCK); each WARN noted | `update` entry with counts and the WARN list |
| **V3 Export match** | After the Lottie export | Agent on the render machine (automated), plus the owning agent and human | `scripts/lottie/v3check.mjs` reports PASS against Figma's `export_video` render: whole-frame SSIM >= 0.97 and worst 32 px tile <= 6/255 on every frame, with checkpoints at start, midpoint, end and every keyframe. The owning human glances at the contact sheet before V5 | `update` entry with the report numbers (mean SSIM, worst tile, checkpoints passed) |
| **V4 Master check** | After rendering | Agent on the render machine | `ffprobe` shows the spec'd resolution, fps, duration/frame count, codec `prores` profile 4444 and `yuva444p10le` or `yuva444p12le` (alpha) | `update` entry with the ffprobe summary |
| **V5 Delivery** | After upload | Agent on the render machine | File name follows RULES.md; it's in the Drive delivery folder and `rclone check` reports 0 differences; it's in the Frame.io project; links work | `update` entry titled `Delivered S## v###` with links, the `rclone check` summary, and the previous version moved to `_archive` (file names) or "first version" |
| **V6 Feedback closed** | After a revision | Owning agent | Every Frame.io comment on that version has a `feedback` entry, and each one is answered (fixed or declined, with a reason) | `update` entry referencing the feedback ids |

## V4 command
```
ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,profile,width,height,r_frame_rate,pix_fmt,nb_frames -of default=nw=1 MASTER.mov
```
Expected: `codec_name=prores`, `profile=4444` (or `4444 XQ`), `pix_fmt=yuva444p10le` or `yuva444p12le`, plus the job's width, height and rate. ffmpeg 6+ decodes every ProRes 4444 stream as 12-bit, so a 10-bit encode still reports `yuva444p12le` (tested with ffmpeg 9.1). `scripts/v4check.mjs` runs this check.
