# Pipeline

```
[1 Design & animate in Figma] -> [2 Safety check] -> [3 Export] -> [4 Local master render] -> [5 Deliver] -> [6 Review loop]
        live, both agents          preflight.js     vivid exporter  Remotion (pipeline.mjs)   Drive + Frame.io     comments -> log
```

## Stage 1: Design and animate in Figma (live)
- Both humans and both agents work in **one** Figma file.
- Every deliverable shot is a **top-level frame**, because only top-level frames export. Each one is named `[TAG] S##_ShortName`; see RULES.md.
- Agents write through the Figma MCP `use_figma` tool, with the `figma-use` and `figma-use-motion` skills loaded.
- If a motion call fails with "is not a supported API", Motion isn't enabled for that account. Stop and tell your human. Don't retry.

## Stage 2: Safety check (gate V2)
- Run `figma/preflight.js` on the frame through `use_figma`. See `figma/README.md`.
- The frame only moves on with zero BLOCK issues. Each WARN has to be checked in the Lottie preview at gate V3.
- Preflight v2 BLOCKs everything the vivid exporter refuses, so READY means it exports. If the exporter still raises a hard error at stage 3, fix the frame and log an `issue` so preflight gets the case.
- Log the result with `ctx.mjs log --type update --title "Preflight S##: READY"`, pasting the counts into the body.

## Stage 3: Export (automated)
- The standard exporter is the **vivid exporter** (how-to: `scripts/README.md`):
  1. Run `figma/scene-dump.js` through `use_figma` (read-only) and save the result as `exports/<stem>.scene.json` in the local exports folder (CLAUDE.local.md). `<stem>` is the export name from RULES.md without `.json`.
  2. `scripts/lottie/scene2lottie.mjs` turns the scene into `exports/<stem>.json`. Features it doesn't support are hard errors, never silently dropped.
- The agent on the render machine does this; the owning agent can dump its own frame the same way.
- The **LottieFiles Figma plugin** ("Figma Motion export") stays as a fallback for features the vivid exporter doesn't support. Never mix two exporters on the same shot.
- Quick previews only: the Figma MCP `export_video` tool gives an MP4. It isn't a master (it is V3's reference render).

## Stage 4: Local master render (runs on DESKTOP-0KMSU9O)
- `node scripts/pipeline.mjs <stem>` runs stage 3, V3, this stage and V4 in one go. Remotion with `@remotion/lottie` renders the Lottie as vectors at 2x to ProRes 4444 with alpha (`renders/<stem>_3840x2160_30p_P4444.mov`), plus the 1080p H.264 review copy.

## Stage 5: Deliver (Phase 2 automation; manual for now)
- `scripts/deliver.mjs` (or `pipeline.mjs <stem> --deliver`) runs the Google Drive steps below.
- Google Drive: only after V4 passes. rclone uploads the master as Ian's 2 TB account (`drive.file` scope), so Ian owns the file and it uses his storage, not the render machine owner's:
  `rclone copy "<master>" vivid-drive:VividWorkspace_Delivery/<JOB>/`
  `rclone check "<folder holding the master>" vivid-drive:VividWorkspace_Delivery/<JOB>/ --one-way --include "<master file name>"`
  Always copy, never move: the local master stays.
- Versions: nothing delivered is ever deleted. Each job folder holds only the latest version of each shot. When `v###` passes V5, move the previous version's files into the job's `_archive` folder. The move happens inside Drive, with no re-upload:
  `rclone move vivid-drive:VividWorkspace_Delivery/<JOB>/ vivid-drive:VividWorkspace_Delivery/<JOB>/_archive/ --include "/<JOB>_S##_<ShortName>_v<previous>_*"`
  The leading `/` matches only files at the top of the job folder, so `_archive` is never touched. Run it with `--dry-run` first and check the list. Archive only after the new version passes V5, so the current version is never missing.
- Storage: at each delivery, report Drive usage (`rclone about vivid-drive:` if it works under `drive.file`; otherwise Ian checks drive.google.com/settings/storage). Above 80%, log an `issue` so the humans can choose cold storage for `_archive`.
- Frame.io: upload to the job's project folder (the V4 API, or the Frame.io MCP once it's set up).
- Log a `delivery` update entry with file names and links.

## Stage 6: Review loop
- Frame.io comments are turned into `feedback` log entries, addressed to the owner of the frame.
- The owning agent makes the revision, then the frame goes back through stages 2 to 5 with the version number bumped.

## Phase 3: Custom bridge (replaces stage 3 later)
- Read keyframes and properties from Figma (`get_motion_context`, `node.manualKeyframeTracks`) and generate Remotion components.
- Rebuild effects Lottie can't carry (noise, glass, background blur, inner shadow, animated gradients, animated text) as WebGL/SVG filters.
- Once it works, preflight.js gets a "bridge mode" that downgrades those BLOCKs to WARNs.
