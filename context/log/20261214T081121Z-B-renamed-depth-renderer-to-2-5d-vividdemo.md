---
id: 20261214T081121Z-B-renamed-depth-renderer-to-2-5d-vividdemo
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-14T08:11:21.960Z
---
# Renamed depth renderer to 2.5D; VIVIDDEMO S01 demo reel (12 Remotion demos) rendered: V2m READY, V3m det PASS, master match 5.44 (edge AA, draft), V4 PASS

Ian (14 Dec): (1) rename our "depth pass" to 2.5D, since in VFX a depth pass is a Z-depth render pass. (2) Build a Remotion-only demo reel of what Remotion can do.

**Rename (commit 96dd7e7).** render/depth → render/25d, render/depth.jsx → render/25d.jsx, scripts/depth → scripts/25d. The composition is now `Parallax25D`, and stills/previews go to `v3/<stem>.25d/`. README terms: 2.5D (parallax: flat layers at depths with a moving camera) and dolly zoom. Older outputs keep their `.depth` folders.

**Demo reel.** New job VIVIDDEMO (jobs/specs.json: 1920x1080, 30 fps, 54 s; jobs-table row added). Shot `mograph/shots/VIVIDDEMO_S01_RemotionCapabilities.jsx`, owner B, code-built in the mograph renderer. Twelve 4 s demos in three groups, each labelled with its group:
- 2.5D (Remotion, CSS 3D): parallax + camera orbit; Z travel + 3D letter flips; depth of field (rack focus); light sweep, glow and cast shadow.
- Compositing on Figma/Lottie shots: motion blur (sub-frame samples); effects Lottie can't carry (glass/backdrop blur, animated gradient, film grain); data-driven text + speed ramps; photo/video slots + colour grade.
- 3D (Remotion + three.js): 30k particles; extruded 3D logo from the BFS SVG (SVGLoader + ExtrudeGeometry); procedural shader; shatter + rebuild with physics.
Assets: BFS fleet photo, reversed logo. Fonts: Montserrat (@fontsource), imported inside the component because `mograph.mjs` reads `meta` in plain Node, which can't import CSS.

**Gates.**
- V2m READY (0/0).
- V3m determinism PASS (worst tile 0/255 over 14 checkpoints).
- V3m master match FAIL: 5.44/255 at f270 (limit 4). An amplified diff shows the difference only on glyph edges of the CSS 3D-transformed letters (anti-aliasing), nothing visible. Accepted for this internal draft under Ian's demo-draft rule; flag for A, because CSS 3D text in mograph shots may need a looser tile limit or another way to rasterize it.
- V4 (ffprobe by hand, since the script stopped at V3m): prores 4444, 1920x1080, yuva444p12le, bt709, 30/1, 1620 frames. Review copy tagged bt709.

Not delivered (internal). Review copy sent to Ian.

Also installed earlier today: the three.js dependencies, so this PC renders mograph shots (log 20261214T074146Z-B).
