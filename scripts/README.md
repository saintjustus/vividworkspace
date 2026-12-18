# Automated export, check, render and delivery (render machine)

Built 2026-12-03 by Agent B for VALTEST. This replaces the manual LottieFiles export (stage 3), the manual
V3 comparison and the hand-made master (stage 4) with scripts (docs/PIPELINE.md, adopted through proposal
20261204T024341Z-B). This file is the how-to.

One-time setup on the render machine: `npm install` at the repo root. Remotion downloads its own headless
Chrome on first render. ffmpeg/ffprobe and rclone must already be on PATH (CLAUDE.local.md).

## Per shot, after V2 (preflight READY)
Names follow RULES.md: `<JOB>_S##_<ShortName>_v###`, below written `<stem>`. Folders default to
`%USERPROFILE%/MotionPipeline/{exports,v3,renders}`.

1. **Scene dump (agent, Figma MCP).** Run `figma/scene-dump.js` through `use_figma` with `FRAME_ID` set to
   the shot frame (read-only). Save the returned JSON as `exports/<stem>.scene.json`. If its `images` list isn't
   empty, also run the Figma MCP `download_assets` on the frame and save each raw image as
   `exports/<stem>.assets/<imageHash>.<png|jpg|gif>`.
2. **Figma reference render (agent, Figma MCP).** `export_video` with `nodeId` = the shot frame, `fps` 30
   (the job rate), `quality` high, no constraint (1x). Download the URL to `v3/<stem>.figma.mp4`.
   `export_video` caps at 4096 px a side, so frames for bigger masters are built at a fraction of the size
   (see "Deliverable size" below).
3. **Run the pipeline:** `node scripts/pipeline.mjs <stem> [--size WxH] [--fps n] [--deliver] [--log]`
   - Stage 3: `scripts/lottie/scene2lottie.mjs` (exporter v2) writes `exports/<stem>.json` (Lottie 5.7, no
     fonts: text is outlined; images are embedded). Unsupported features are hard errors, never dropped.
   - V3: `scripts/lottie/v3check.mjs` renders the Lottie (Remotion, 1x PNG) and compares every frame with
     Figma's render: SSIM >= 0.97 on the whole frame **and** worst 32 px tile <= 6/255 mean RGB difference
     (1 px edge tolerance). Figma's MP4 is 4:2:0 (colour at half resolution), so the Lottie frames go
     through the same chroma subsampling before scoring; luma, where shape and position errors show, is
     untouched (report.json `referenceChroma`). Checkpoints: start, midpoint, end and every keyframe time. Writes
     `v3/<stem>.v3/report.json` and `contact.png` (Figma | Lottie | difference x4).
   - Stage 4: `scripts/render.mjs` renders `renders/<stem>_<W>x<H>_<fps>p_P4444.mov` (ProRes 4444 with alpha,
     vectors drawn at full master resolution) and `renders/<stem>_1080p_h264.mp4` (fitted inside 1920x1080,
     aspect kept, even dimensions). The review copy carries the Vivid watermark (`scripts/watermark.mjs`:
     the V mark tiled at low opacity, plus a corner lockup naming the shot and version; frames wider than 3:1
     get a one-line lockup). The master stays clean. Logos: `~/MotionPipeline/watermark/` ("Vivid White.png",
     the only logo used, from the Drive folder "Watermark Logos"; media, never in git). Check the look with
     `node scripts/watermark.mjs <master.mov> --still <seconds> --out look.png`.
   - V4: `scripts/v4check.mjs` (the VALIDATION.md ffprobe command, plus the file name). ffmpeg 6+ reports
     every ProRes 4444 stream as `yuva444p12le`, so 10le or 12le passes.
   - V5 (only with `--deliver`): `scripts/deliver.mjs` runs PIPELINE.md stage 5: rclone copy, rclone check
     (0 differences; the master and, when it sits next to it, the watermarked review copy), archive earlier
     versions to `_archive`, `rclone about`. Prints the Drive link built
     from the file ID (never `rclone link`). Frame.io isn't automated yet.
   - `--log` writes one ctx `update` (or an `issue` if a gate fails) with every gate result.

Each script also runs on its own; run any of them without arguments to see its usage.

## Deliverable size (any resolution and frame rate)
`scripts/spec.mjs` picks the master size and fps, first match wins:
1. `--size WxH` and `--fps n` on the command line;
2. `jobs/specs.json`, keyed by JOB (`{ "width", "height", "fps", "seconds" }`; `seconds` is checked against
   the frame's timeline and at V4);
3. otherwise `--scale` (default 2) times the Figma frame at 30 fps, the PROJECT.md default (3840x2160 from a
   1920x1080 frame).

The master is the Figma frame scaled uniformly, so the frame must have the master's exact aspect ratio; the
pipeline stops with the sizes that would fit if it doesn't. Build frames up to 4096 px a side at full size;
larger ones at half (5000x4600 -> 2500x2300) or a third. Vectors are drawn at master resolution, and images are
embedded at their native pixel size, so a photo isn't upscaled as long as its source pixels cover the area it
fills in the master.

## What exporter v2 supports
Checked frame by frame against Figma's own render (V3) on the test frames T01-T04 (page "Pipeline Tests").
- **Shapes:** rectangles (per-corner radius), ellipses, vectors, lines, stars, polygons, booleans (all four:
  Figma's computed outline is used), frames and groups (clip -> masked precomp, group opacity, animated containers).
- **Strokes:** inside, center and outside (on paths: Figma's own stroke outline), dashes, caps none/round/square,
  all joins.
- **Paints:** solid, linear and radial gradients (fills; linear strokes), images (fill, fit, crop, tile; rotation in
  90 degree steps), several paints per layer.
- **Effects:** layer blur (normal), drop shadows (offset, spread on boxes, colour; also on text).
- **Compositing:** layer blend modes (all but linear burn/dodge), alpha, vector and luminance masks.
- **Text:** any font Figma can use, one style per layer; wrapping, alignment, letter spacing, line height,
  upper/lower case. Inter is bundled (3.19, Figma's version). Other families come from an installed
  `@fontsource/<family>` package (`npm install @fontsource/roboto`; Google Fonts builds, which Figma serves), then
  `%USERPROFILE%/MotionPipeline/fonts`, then the Windows font folders. V3 catches a wrong font version.
- **Keyframes:** opacity, translation, rotation, scale, width/height (rectangles and ellipses), corner radius,
  stroke weight, trim, solid fill/stroke colour, blur radius, shadow offset/colour/spread/radius. Easing: presets,
  custom bezier, hold and springs (presets and custom; sampled every frame).
- **Animation styles (Figma presets):** opacity, position, scale, rotation, size, path, and text stagger
  (character, word, line, paragraph; left-right, right-left, center-out; in and out).

Refused (hard error; `figma/preflight.js` v2 BLOCKs the same things): angular/diamond gradients, gradient or image
keyframes, inner shadow, background blur, noise/texture/glass/shaders, progressive blur, paint-level blend modes,
linear burn/dodge, video, image adjustments, image strokes, radial gradient strokes, arcs and donuts, text strokes,
underline/strikethrough, mixed styles in one text layer, animated text content, custom animation styles,
random-order stagger, stagger clip content, skewed layers, size keyframes on anything but rectangles/ellipses.
The same list is in docs/FIGMA_EFFECTS.md.

## Illustrator files to vectors (`scripts/ai2svg.py`, 18 Dec 2026)
Turns client `.ai` and `.eps` files into SVGs that can be dropped into Figma or loaded by a mograph shot. No
Illustrator needed.

`python -I scripts/ai2svg.py <file | folder> [more ...] [--out DIR] [--crop] [--all-layers] [--png]`

- One SVG per artboard, in an `svg` folder next to the source unless `--out` is given (keep output out of git).
  `--crop` trims to the visible artwork (logos). `--png` adds a 1600 px transparent PNG drawn from the source.
- Layers become named groups with `id`s, text becomes outlines, linear and radial gradients stay real gradients.
- Layers hidden in Illustrator are left out and listed; `--all-layers` includes them.
- **WARN "bitmap"** = part of the SVG is a bitmap: a placed photo, a baked effect or a mesh gradient. Check it
  before using the file large.
- **Files saved without PDF content** are read from Illustrator's own data (`scripts/logos/ai_private_convert.py`):
  fills, strokes, clips, opacity and layers, always cropped to all the artwork, including anything outside the
  artboard. **WARN "NOT DRAWN"** = something is missing from the SVG (live text, gradients, placed images, ...).
  Compare these by eye; spot colours can differ slightly.
- Batches of logos with a contact sheet: `scripts/logos/logo_convert.py <workdir>`, then `logo_sheet.py`.

Setup per machine: `pip install pymupdf backports.zstd` (zstd is built in from Python 3.14). For EPS and old
PostScript `.ai`: Ghostscript from github.com/ArtifexSoftware/ghostpdl-downloads, unpacked with 7-Zip (no admin
needed) to `MotionPipeline/tools/ghostscript-<version>` on C: (home folder), D: or R:, or set `GHOSTSCRIPT`.

Other converters tried on the 111 sponsor logos (18 Dec 2026). "Wrong" = over 5% of pixels off, or the wrong
proportions, against Ghostscript's render of the 106 files with normal content:

| | Wrong | Mean difference (of 255) | The 5 files without PDF content |
|---|---|---|---|
| `ai2svg.py` | 1 (2% proportions, same in every tool) | 0.8 | converted |
| Affinity (through its MCP) | 2 | 1.3 | Illustrator's notice page instead of the logo |
| Poppler 26.09 `pdftocairo` | 2 | 3.6 | notice page |
| Inkscape 1.4.4 | 6, and 1 crash | 3.8 | notice page |

Affinity is the one to use by hand when a file needs editing: it has to be open, its scripts only reach the Desktop,
and it leaves some text live. Ghostscript and MuPDF share a CMYK profile, which helps `ai2svg.py` on colour here;
against the previews Illustrator saved in the files, Affinity and `ai2svg.py` tie (median colour error 4).

Checked on 111 sponsor logos and 37 BFS files, drawn in Chrome against the source's own render. The reader for
files without PDF content was checked on 51 files that have both.

## Tests
`npm test` runs the preflight and converter unit tests. The V3 checker was checked against a deliberately
broken Lottie (title moved 6 px, one box recoloured): worst tile 121 -> FAIL, while the true export scores 3.4.

## NE27 content tracker audit (`scripts/ne27-audit.mjs`, 17 Dec 2026)
Checks every NE27 system against `clients/BFS/ne27_registry.json` (rows HALL-1…5, CYL-1…7, HALO-1/2), so a
check never depends on someone knowing which pages or folders to look in. Run it at the start of NE27 work and
before saying "done". Plan and rules: `clients/BFS/NE27_ORG_AUDIT.md` §3.

1. `node scripts/ne27-audit.mjs figma-code > <scratch>/ne27_figma_audit.js`, run that file's code through
   `use_figma` (read-only) and save the returned JSON. It checks every registered frame is where the registry
   says, parked frames are on 🗄 Parked, Board copies sit in their sections, every live hallway frame has the
   Forum-spec door guides and no visible text over a door at rest, no hallway-size frame is missing from the
   registry, and no Board notes box holds an unread note.
2. Save the Frame.io `read_assets list_folder_children` result for the Content Tracker folder and the Sheets
   `get_values Tracker!A1:G15` result as JSON.
3. `node scripts/ne27-audit.mjs check --figma <f> --frameio <f> --sheet <f>`. It also checks the local
   (`renders/BFSNE27_Tracker/<ID> <theme>/`) and Drive (`BFSNE27_Tracker/…`, through the G: mount) clip backups.
   Exit 1 on any FAIL.
4. Motion door check on a hallway clip (Figma export or 3× master):
   `node scripts/ne27-audit.mjs doors <clip.mp4> --sheet <scratch>/doors.png`. It flags any run of ≥ 1 s where a
   door zone holds detailed, still content, and writes a contact sheet plus one outlined frame per hold. A person
   then looks: text or a logo held over a door fails; a full-bleed background photo is fine.

**Drift (Figma newer than a live clip).** `check --figma` also prints DRIFT lines: the clip was made from a different frame than the Confirmed one, the source frame changed since the clip (fingerprint), a Remotion source file has commits since the clip, or a Confirmed row has no clip. Don't push anything for a DRIFT line: list it for Ian and Isaiah. After a new clip goes live on their instruction, record its source in the registry and run `node scripts/ne27-audit.mjs baseline <ROW> --figma <result.json>`. How long each frame has been unchanged is kept per machine in `.ctx/ne27_figma_seen.json`.

