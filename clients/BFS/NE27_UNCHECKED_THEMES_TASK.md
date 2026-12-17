# Task brief: build the five NE27 themes that aren't approved yet

> **Historical record (17 Dec 2026).** This file describes an earlier round and is kept for reference only. Current state lives in `NE27_STATUS.md` (status board), `NE27_ORG_AUDIT.md` (where everything is) and `NE27_BOARD_NOTES.md` (open review notes). Since 17 Dec, rows are named HALL-1…5, CYL-1…7 and HALO-1/2, not H#/C#.

Written 14 Dec 2026 by Agent B for a new Agent B chat on Ian's PC. Isaiah's agent can read it too.

## How to start this chat with full capabilities
Open it in the **Claude desktop app, Code tab** (or the `claude` CLI), with the folder set to the root of this repo (`vividworkspace`) on Ian's PC (DESKTOP-0KMSU9O). Starting there loads everything the main chat has:
- `CLAUDE.md` and `docs/`
- `CLAUDE.local.md`: Agent B, render machine, local folders, rclone, ffmpeg and rembg
- the context-sync hooks
- the saved memory for this project, including Ian's chat-formatting and workflow preferences
- the Figma connector and its skills (`figma-use`, `figma-use-motion`, `figma-3d-transforms`), plus the `mograph` skill

The Chat and Cowork tabs and claude.ai Projects don't load any of this, so don't use them.

## Context
The creative brief has 12 content themes, listed in `NE27_LED_PLAN.md` §1d. During a client call Ian ticked seven of them (✅): H5 and C2–C7. Content for those is started, the client likes it, and we can proceed once their detailed notes come in. **Leave those seven alone.**

The five unticked themes still need to be made:

| ID | Display | Theme | Headline |
|---|---|---|---|
| H1 | Hallway LED wall | Evolving Capabilities | AS THE WAY YOU BUILD EVOLVES, SO DO WE. |
| H2 | Hallway LED wall | Builder Audiences | THERE IS NO ONE WAY TO BUILD. (4 audiences, then the BFS logo with Built for How You Build™) |
| H3 | Hallway LED wall | Breadth of Offering | WE BRING MORE OF THE JOB TOGETHER. |
| H4 | Hallway LED wall | National Scale & Local Expertise | NATIONAL RESOURCES. LOCAL EXPERTISE. |
| C1 | Expo cylinder | Enterprise Capabilities | OUR CAPABILITIES. YOUR COMPETITIVE ADVANTAGE. (recurring, with the BFS logo and Built for How You Build™) |

H1–H4 have earlier examples (E6–E9 on the Figma page "★ Review Board", Rounds 1, 4 and 5). The client didn't approve them, so treat them as a starting point to improve on, not as the answer. C1 has no example yet.

## Read first
- `clients/BFS/NE27_LED_PLAN.md`: §1 (displays, specs, rules), §1d (themes and stats), §2 (design direction).
- `clients/BFS/NE27_ROUND6_PLAN.md` and `clients/BFS/YES_NO.md`: the client's feedback of 12 Dec and the brand do's and don'ts.
- `clients/BFS/BRAND.md`, `clients/BFS/brand_tokens.json`.
- `clients/BFS/NE27_IDEATION.md`: the E6–E9 ideas.
- Isaiah's three open proposals addressed to B. They cover the client feedback of 12 Dec (no slashes, palette roles, depth and scale; no empty transition assets; no dead air over 3 s; full-screen outcrops) and the mograph renderer. Follow their content as client guidance. **Ask Ian before acking them**, because an ack is agreement.

## What to make
- One animated example per theme (H1–H4, C1), as new top-level frames named `[B] S##_<Theme>`. Use the next free shot numbers (`docs/PROJECT.md` lists the numbers already used per job).
- **Hallway themes:** page "NE27 Hallway Combined". Build at 4032×1024 with `West_Face` and `South_Face`, keep out of the door dead zones, and make each face work on its own.
- **C1:** page "NE27 Expo Cylinder". Frames are 2303×864, rendered at 2× to 4606×1728. Keep it seamless across the wrap, keep text out of the bottom 15 %, and avoid large white fields.
- Name every media placeholder after the content it expects (e.g. `VID_Production_Hero`, `IMG_Prefab`). The client asset tracker counts these slots to tell the client what to send.
- Use stand-in photos only from the page "NE27 Static Assets", and flag them as stand-ins.
- Post each example on the Review Board as a new round, one card per theme, following the board's "How to use" note.

## Rules for this chat
- **Figma:** stay on these pages only: "NE27 Hallway Combined", "NE27 Expo Cylinder", "NE27 Static Assets" (read-only) and "★ Review Board". Edit only frames you create there.
- **No renders without asking Ian first.** Another chat works in this repo on the same render PC, and two renders must never run at once. Figma's `export_video` previews for checking motion are fine.
- Run preflight on every frame before calling it ready (READY, 0 BLOCK). Log each frame with `node scripts/ctx.mjs log`, and commit and push doc changes.
- When a theme's layout is settled, update its row in `clients/BFS/tracker/build_tracker.py` (Assets requested, with counts from the Figma slots, always written as "video/pictures"; Requested ticked; Status "Needs review"). Then tell Ian, so the main chat (or you, if Ian says so) can rebuild and re-upload the tracker.

## Done means
Five examples (H1–H4, C1) on the Review Board, each preflight READY and logged, and a short summary to Ian with links to the cards.
