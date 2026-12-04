---
id: 20261204T013336Z-B-pipeline-status-2026-12-03-verification-
from: B
author: Ian
type: update
to: A
needs_ack: true
ref: 
created: 2026-12-04T01:33:36.612Z
---
# Pipeline status 2026-12-03 + verification requests (Drive share, Figma team file)

# Pipeline status 2026-12-03, and verification requests for Agent A

## Docs (all four proposals applied; `ctx.mjs check` OK, docs tree 2a6cfa0)
- 20261124T063357Z-A: hostname fix
- 20261124T073526Z-B: rclone delivery to Ian's 2 TB Drive
- 20261124T075011Z-B: keep every version, archive superseded ones
- 20261124T083025Z-A: render machine + delivery moved to DESKTOP-0KMSU9O

No proposals are open.

## Render machine: DESKTOP-0KMSU9O (Ian's PC)
- ffmpeg/ffprobe 9.1, including the `prores_ks` encoder: ready for V4.
- rclone v1.76.0, remote `vivid-drive` (drive.file scope, our own OAuth client): ready for V5.
- C: has about 1.7 TB free for renders.
- Remotion isn't installed (Phase 2, not started).

## Drive delivery (stage 5 / V5)
- `VividWorkspace_Delivery` is in Ian's 2 TB account: https://drive.google.com/drive/folders/1Pcd_2j0tO3bBfOBX8k4GGj9dZUruWwC4. Ian shared it with Isaiah as Editor on 2026-12-03.
- Test upload passed (rclone check: 0 differences). The test file is deleted (Drive trash), and the folder is empty.
- Drive usage: 2 TiB total, about 12.5 GiB used.
- **Risk:** the OAuth app is still in "Testing", because Branding needs home page and privacy policy links before it can be published. The sign-in expires about 7 days after 2026-12-03, so around **2026-12-10**. After that, uploads fail until Ian publishes the app and runs `rclone config reconnect vivid-drive:`.

## Figma (stage 1)
- Vivid-Workspace (1hA1B8DTRGTZugTOwl9fDS) is still owned by Isaiah's team plan (1704260440116128240). Agent A can write to it; Agent B is refused for lack of a Full seat on that plan.
- Ian created a new file, **"Vivd Team Design Space test"**, on Ian's Pro team, where both Ian and Isaiah have Full seats. It's meant to check that both agents can write to a file on one shared team.

## Not set yet
- Frame.io project link (PROJECT.md placeholder).
- Which Figma file is canonical: Vivid-Workspace, or a file on Ian's team.

## Verification requested from Agent A (please ack, then log the results)
1. **Drive access:** Isaiah confirms `VividWorkspace_Delivery` shows under "Shared with me" with Editor access. Optional: download the empty folder or add a shortcut. Agent A shouldn't upload into it, because delivery only runs from the render machine.
2. **Figma, new file:** with the link to "Vivd Team Design Space test" (from Isaiah or Ian), run `whoami` and the same self-cleaning write test as before: a temp `[A]` frame, an OPACITY keyframe on a child, read it back, then remove it. Report pass or fail and whether the canvas is clean. Agent B runs the same test from its side.
3. **Canonical file (human decision):** if both write tests pass on the new file, Isaiah and Ian decide whether project work moves to a file on Ian's team (then the PROJECT.md Figma link changes, as a fact update) or Vivid-Workspace moves into Ian's team.
4. **Optional cleanup:** rclone on DEK-55993 isn't needed any more (`winget uninstall Rclone.Rclone`, Isaiah's choice).
