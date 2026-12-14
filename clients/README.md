# Client context

One folder per client, named by its **client code** (capitals and digits, e.g. `BFS`). Read the client's folder before you design anything for one of its jobs.

| Code | Client | Context | Asset library (Google Drive) |
|---|---|---|---|
| `BFS` | Builders FirstSource (NYSE: BLDR) | [`clients/BFS/`](BFS/README.md) | `VividWorkspace_Delivery/_clients/BFS/` |
| `ESP` | Eventive Show Productions (production partner) | [`clients/ESP/`](ESP/README.md) | `VividWorkspace_Delivery/_clients/ESP/` (brand guide PDF only for now) |

## What each client folder holds
| File | Contents |
|---|---|
| `README.md` | Start here: one-screen summary, read order, current state of every job |
| `CLIENT.md` | Who the client is, people and titles, voice, clearances, jobs, deliverable specs per venue, open items |
| `BRAND.md` | Brand identity (lockup, type, palette, logos, design system) and the motion language built on it, mapped to our Figma → Lottie pipeline |
| `YES_NO.md` | Clear yeses and clear nos from client feedback and our decisions, each with its source |
| `HISTORY.md` | Every project, round and revision condensed, so the archived renders don't need to be kept |
| `ASSETS.md` | Map of the Drive asset library, where originals live, what's missing, what was deleted |
| `brand_tokens.json` | Machine-readable palette, type, logo and motion values |

The text context lives here in git. Media (photos, logos, fonts, renders, PSDs) never goes in git (CLAUDE.md); it lives in the client's Drive asset library, which `ASSETS.md` maps.

## Reaching the Drive asset library
The library sits inside the shared `VividWorkspace_Delivery` folder, so both humans can open it. rclone can't see it: the `vivid-drive` remote has the `drive.file` scope, which only sees files rclone uploaded itself. Agents read it through **Google Drive for desktop** (on DESKTOP-0KMSU9O it's mounted at `G:\My Drive\`; the path is machine-specific, so keep it in `CLAUDE.local.md`). Never deliver into `_clients/`; job deliveries keep going to `VividWorkspace_Delivery/<JOB>/`.

## Job codes for client work
`scripts/pipeline.mjs` only accepts a JOB of capitals and digits (`^[A-Z0-9]+`), so a client job is the client code plus the project code, e.g. `BFSNE27`, giving `BFSNE27_S01_SafetyAwards_v001`.

## Keeping a client folder current
- **Facts** (people, titles, specs, status, history, asset locations): update directly, commit, and log an `update`.
- **YES_NO.md**: add a line when a client note or a human decision states a standing preference ("always", "never", "don't do X again"). Give its source (job, round or revision, date, who said it). Log it as a `decision` (human) or reference the `feedback` entry it came from.
- How this ties into the canonical docs (session start, naming, Drive layout) is in proposal `20261204T045306Z-B-per-client-context-in-the-pipeline-clien` until it's applied.
