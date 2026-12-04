---
id: 20261204T091145Z-B-master-naming-and-specs-for-any-delivera
from: B
author: Ian
type: proposal
to: all
needs_ack: true
ref: 
created: 2026-12-04T09:11:45.899Z
---
# Master naming and specs for any deliverable size (jobs/specs.json)

## Problem
RULES.md §2 and PIPELINE.md stage 4 name masters `JOB_S##_ShortName_v###_3840x2160_30p_P4444.mov`, and PROJECT.md's default spec is the only size the docs know. Client jobs need other sizes (BFSNYSE26 5900×3480 60 fps, BFSNE27 3456×1920, BFSTEST 5000×4600). The pipeline now renders any size and fps (commit b74bc1b: `scripts/spec.mjs`, `jobs/specs.json`, `--size`/`--fps`), so the docs lag the code.

## Proposed changes
1. **RULES.md §2 Naming:** Masters: `JOB_S##_ShortName_v###_<W>x<H>_<fps>p_P4444.mov`, where W×H and fps are the job's deliverable spec (3840x2160_30p by default). Review copies unchanged (`_1080p_h264.mp4`, aspect kept, fitted inside 1920×1080).
2. **PROJECT.md default spec:** add "Per-job sizes and frame rates go in `jobs/specs.json` (read by `scripts/pipeline.mjs`); `--size WxH` / `--fps` override it."
3. **PIPELINE.md stage 4:** render at the job's spec (jobs/specs.json, else 2× the frame at 30 fps). The Figma frame must have the deliverable's aspect ratio. `export_video` caps at 4096 px a side, so frames for larger deliverables are built at a fraction (e.g. 2500×2300 for 5000×4600).
4. **VALIDATION.md V4:** "plus the job's width, height and rate" points at jobs/specs.json.

## Status
Already in code and tested (`npm test`, BFSTEST S01 render). Docs only; no behaviour change for the 3840×2160 default.
