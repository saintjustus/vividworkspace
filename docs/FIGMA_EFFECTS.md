# Figma Effects and Lottie Export

The standard exporter is the **vivid exporter** (`figma/scene-dump.js` + `scripts/lottie/scene2lottie.mjs` v2, PIPELINE stage 3). The **LottieFiles Figma plugin** ("Figma Motion export") is the fallback for anything the vivid exporter doesn't support; never mix two exporters on one shot. This table follows what the vivid exporter reproduces (checked by V3 against Figma's own render), with the LottieFiles docs and Figma's help article as further sources.

The vivid exporter supports everything in the Safe and WARN columns, and `figma/preflight.js` v2 BLOCKs every case it refuses (full list in `scripts/README.md`). Lottie-safe in Figma still isn't the same as exporter-supported: check preflight, not just this table.

| Safe (OK) | Check in preview (WARN) | Don't use unless baked or bridge-only (BLOCK) |
|---|---|---|
| Position, opacity, size, rotation, scale | Drop shadow (static or animated): check at V3 | Animated gradients |
| Corner radius, stroke weight | Spring easing: sampled every frame; V3 checks it automatically | Angular and diamond gradients |
| Trim path | Raster images: must be at least master resolution at their largest on-screen size | Background blur, progressive blur |
| Solid fills and strokes (colour can animate), static linear/radial gradients | Custom pivot points on rotate/scale | Inner shadow |
| Layer blur (static or animated) | Text stagger and other animation styles on text | Noise, texture, glass, shader effects |
| Masks (alpha, vector, luminance) | | Animated text content (the characters change) |
| All booleans: subtract; union, intersect and exclude (vivid exporter only, see note 1) | | Video fills |
| Easing curves | | Blend modes on individual paints; linear burn and linear dodge layer blends |
| Layer blend modes (except linear burn/dodge) | | Image adjustments (exposure, contrast, ...) |
| | | Ellipse arcs and donuts |
| | | Text strokes, underline and strikethrough, mixed styles in one text layer |
| | | Random-order text stagger; custom animation styles |
| | | Skewed transforms |
| | | Size keyframes on anything other than rectangles and ellipses |

1. The vivid exporter takes union, intersect and exclude from Figma's computed outline, so they need no flatten. A shot that falls back to the LottieFiles plugin still needs them flattened (Ctrl/Cmd+E) first.

## Fixes for BLOCK items
| Item | Fix now (bake) | Phase 3 (bridge) |
|---|---|---|
| Static noise / texture / glass / shader | Rasterize the layer at 2× master resolution and use the image | Rebuild as a shader |
| Background blur / inner shadow / progressive blur | Rasterize at 2× if static | Rebuild as a filter |
| Animated gradient | Crossfade two static-gradient layers with opacity | Native gradient animation |
| Animated text content | Separate text layers, one per state, crossfaded or cut | Native text animation |
| Angular / diamond gradient | Rasterize at 2× | Shader |
| Video fill | Remove; composite the video at render or edit time | Remotion `<Video>` |
| Paint blend mode / linear burn or dodge | Put the paint on its own layer with a supported layer blend, or rasterize at 2× | Native blend |
| Image adjustments | Bake the adjustments into the image file | Not needed |
| Arc / donut | Flatten (Ctrl/Cmd+E) into a vector | Not needed |
| Text stroke / decoration / mixed styles | Outline the text, draw the line as its own layer, or split into one layer per style | Native text |
| Random stagger / custom animation style | Use a preset style with left-right, right-left or center-out order, or keyframes | Native styles |
| Skew | Remove the skew, or flatten the layer | Not needed |
| Size keyframes on other layers | Animate scale instead | Not needed |

Sources: the vivid exporter v2, V3-checked against Figma's `export_video` on the test frames T01-T04 (page "Pipeline Tests"), Dec 3, 2026; LottieFiles docs, "Figma Motion export"; Figma Help, "Export animations from Figma" (both checked Nov 23, 2026).
