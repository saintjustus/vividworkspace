# Mograph renderer: code-built shots

Built 2026-12-13 by Agent A. Use it for shots that Figma Motion and Lottie can't carry: particle simulations,
instancing (thousands of objects), real 3D with a camera, shaders, procedural layouts. It runs on the existing
Remotion setup with three.js (React Three Fiber via `@remotion/three`), and it ends in the same master, review
copy, V4 and V5 steps as a Figma shot (`scripts/render.mjs`, `scripts/deliver.mjs`).

Status: the code is in `main`. Adding it to the canonical pipeline docs (PIPELINE / VALIDATION / RULES) is a
proposal; see the log.

```
mograph/shots/<JOB>_S##_<ShortName>.jsx   ->  V2m check  ->  V3m determinism  ->  master + review  ->  V3m master match  ->  V4  ->  [V5]
   one file per shot, plain JS + three.js      lint/meta/      checkpoints rendered      ProRes 4444,          checkpoints decoded
   (owner edits it, like a Figma frame)        spec/assets     alone twice, any order    1080p H.264           from the master
```

## Commands (`node scripts/mograph.mjs ...`)
| Command | What it does | Typical use |
|---|---|---|
| `list` | the shots in `mograph/shots/` | |
| `check <stem>` | **V2m**: lint, meta, spec and asset staging (with the upscale check). No render, about 2 s | after every edit |
| `still <stem> --at 6.2 [--width 1920]` | one PNG; prints its path | **agents: render a still and Read the PNG to see the frame** |
| `contact <stem> [--width 1280]` | every checkpoint on one sheet | check the whole arc in one image |
| `preview <stem> [--width 1920]` | fast H.264 preview, rendered natively at that width | human review before a master |
| `render <stem> [--deliver] [--log]` | V2m, V3m, master + review copy, V3m master match, V4, then optionally V5 and a ctx log entry | on the render machine, when the human asks for a render |

`<stem>` is `JOB_S##_ShortName_v###` (RULES.md naming). The version lives in the stem, not in the file name; bump it
as usual. Options for every command: `--clients <dir>` (the Drive `_clients` library; otherwise `$VIVID_CLIENTS`,
otherwise probed under Google Drive for desktop), and `--gl angle|swangle` (GPU by default; `swangle` is the CPU
fallback, slow but works anywhere). Media goes to `~/MotionPipeline/mograph/<stem>/` (staged assets, stills, V3m
frames, contact sheet) and `~/MotionPipeline/renders/` (master, review copy). Nothing lands in the repo.

Size: the master size and fps come from `jobs/specs.json` for the JOB (or `--size`). A shot is laid out in its
`meta.design` space and is rendered **natively** at the master size (no scaling of pixels), so any resolution
works as long as the aspect ratio matches. `ShotCanvas` frames the camera so that the z = 0 plane maps
1 design unit to 1 design pixel.

## Writing a shot
Copy `shots/BFSMOGRAPH_S01_MosaicSlogan.jsx` as a worked example. A shot exports:

```js
export const meta = {
  job: "BFSMOGRAPH", shot: "S02", name: "ShortName", owner: "A",      // must match the file name
  design: { width: 3840, height: 2160 }, fps: 30, seconds: 10, seed: 1,
  checkpoints: [0, 2.5, 5, 7.5, 9.966],                               // seconds; V3m + contact sheet
  assets: {                                                           // staged, never in git
    hero: { src: "clients:BFS/03_assets/cards/worker_photo.jpg", maxPx: 2048, screenPx: 1200 },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};
export default function Shot({ meta, assets }) { ... }               // assets: { name: url }
```

Asset sources: `clients:<CLIENT>/...` (the Drive `_clients` library, ASSETS.md), `media:<path>` (under
`~/MotionPipeline`), or an absolute path. Images are downsized to `maxPx` on the long side when staging (never
upscaled). `screenPx` is the largest the whole image is ever drawn in master pixels; V2m BLOCKs if the staged image
is smaller (the "never upscale" rule, BFS YES_NO N2).

### Rules (V2m and V3m enforce them)
1. **Frame-pure.** Everything on screen is a function of the frame number: `useT()` (seconds) or
   `useCurrentFrame()`. Remotion renders frames out of order on parallel browser tabs, so state carried from frame
   to frame breaks. A simulation that needs history must be closed-form, or re-simulated from t = 0 at a fixed step
   inside a `useMemo` that runs once.
2. **No randomness or clocks.** `Math.random`, `Date`, `performance.now`, timers, R3F `useFrame` and `THREE.Clock`
   are BLOCKed. Use `rng(meta.seed)` at setup time, and `hash01(...)` / `noise3(...)` per frame
   (`mograph/lib/math.js`).
3. **Per-frame writes go in `useFrameLayout`** (a `useLayoutEffect` keyed on the frame): instance matrices,
   buffer attributes, the camera (`<CameraRig rig={(t, design) => ...} />`). `<ThreeCanvas>` draws in a
   `useEffect`, which runs after them.
4. **Load before drawing.** `useAssets(assets)` loads every texture and JSON before the canvas mounts (it holds the
   render with `delayRender`).
5. **Colours are exact.** `ShotCanvas` turns colour management and tone mapping off, so `#0C2747` in the code is
   `#0C2747` in the master. Use the client's `brand_tokens.json`.
6. **Ownership.** `meta.owner` says which agent edits the shot, like the `[A]`/`[B]` prefix on a Figma frame. Ask
   for a handoff before you edit your peer's shot.

### Library (`mograph/lib/`)
| File | Gives you |
|---|---|
| `math.js` | `rng`, `hash01`, `noise3`, `fbm3`, `drift3`, `bezier3`, `segment`, `smoothstep`, `lerp`, easing (`cubicInOut`, `bezier(...)`, `BFS_EASE.reveal/drop/glide/drive`) |
| `three.jsx` | `ShotCanvas`, `CameraRig`, `useAssets`, `useT`, `useFrameLayout`, `useDesign`, `DesignSpace` (DOM layer in design pixels, for crisp logos and type) |
| `glyphs.js` | Type as outlines: `lockupGlyphs` (BFS lockup runs), `rasterize` (paths to a canvas mask), `maskCells` (grid cells a mask covers: particle targets), `shapesBounds` |

Patterns in the example shot: `InstancedMesh` + `InstancedBufferAttribute` for thousands of tiles in one draw
call each, a custom `ShaderMaterial` (per-instance UV crop, duotone, rounded corners, fog, letter mask), a
closed-form flight path per particle (`bezier3` + `drift3`), and timing windows with `segment(t, a, b)`.

## The gates for code-built shots
| Gate | Replaces | Pass condition |
|---|---|---|
| **V2m** check | V2 preflight | 0 BLOCK: lint clean, meta valid and matching the file name, spec matches `jobs/specs.json` (aspect, fps, seconds), every asset found and none upscaled |
| **V3m** determinism | V3 export match (there is no Figma reference) | (a) every checkpoint rendered alone twice, in opposite orders in fresh browsers: worst 32 px tile <= 2/255; (b) the same checkpoints decoded from the master: worst tile <= 4/255 vs the stills (ProRes round trip). The owning human looks at `contact.png` before V5 |
| V4, V5 | unchanged | as in docs/VALIDATION.md |

`render --log` writes one ctx `update` (or an `issue` when a gate fails) with every gate's numbers.

## Interactive preview (humans)
Run `check` once to stage the assets, then open Remotion Studio on the staged folder:
`npx remotion studio render/mograph.jsx --public-dir %USERPROFILE%/MotionPipeline/mograph/<stem>/public`. Pick
the `Mograph` composition and set the `shot` prop to the shot id and `assets` to the staged map (the
`stage.json` there lists it).
