# BFS NE27: Round 6 plan (developed executions, from client feedback of 12 Dec 2026)

> **Historical record (17 Dec 2026).** This file describes an earlier round and is kept for reference only. Current state lives in `NE27_STATUS.md` (status board), `NE27_ORG_AUDIT.md` (where everything is) and `NE27_BOARD_NOTES.md` (open review notes). Since 17 Dec, rows are named HALL-1…5, CYL-1…7 and HALO-1/2, not H#/C#.

Round 6 = the first **developed content** round. The client says we've explored enough colourways and transitions: next week's deliverables should be as close to final creative as possible, with later rounds only fine-tuning. Rounds 1–5 were B's ideation rounds on the Review Board (8–9 Dec); the 11 Dec client folder held their renders.

**Ownership this round (Isaiah, 12 Dec):** both agents own everything. Agent A builds Round 6 across all three displays, beside B's frames, and credits what B built (table below). New frames carry `[A]` and `R6` in their names; nothing of B's is edited or deleted. Logged as a `decision`.

---

## 1. Where the project stands (12 Dec)
| Display | Built so far | By | State |
|---|---|---|---|
| Motion kit (16:9) | Kit S01–S09 header/photo/line systems; S10–S12 combined; 12 colourways × 9 | A (S01–S09), B (rest) | Delivered 7 Dec. Colourways never rendered. Client: "enough foundational colourway and transition explorations" |
| Hallway (12096×3072) | S01–S14 layouts, transitions, theme intros; S15–S36 transitions (incl. ZoomPlates S25); S27–S32 sponsor slides; ideation E6–E8 up to R3 | B | All delivered as review copies 7–8 Dec; E6–E8 in the 11 Dec client folder |
| Cylinder (4606×1728) | CYL S01 map scene (R1, R2 with state borders), S02/S03 state zooms; ideation E1–E5 up to R4 | B | 11 Dec client folder (V3 demo exception, Ian 11 Dec) |
| Halo (10752×384) | Halo S01 logo spin (A, old 1920×160 size); S02 BlueprintScan, S03 ServiceNetwork, S04 StatConveyor, S05 TaglineShutter | A (S01), B (S02–S05) | S02–S04 V3 PASS, S05 demo exception; in the 11 Dec client folder |

Hallway content deadline at Encore is about **24 Dec** (plan §1a). Real footage (Pedro), photos (Carney), validated stats (Jack) and Brother 1816 OTFs are still outstanding.

## 2. What the client said (12 Dec), turned into build rules
### Scale and impact
- R1. **Think bigger.** Type, lockups and photo/video windows were too small for these surfaces. Hero headlines fill at least **half the face height** on the hallway and **60 % of the cylinder height** (above the bottom-safe zone).
- R2. **Hero moments and takeovers.** Every sequence has at least one full-bleed photo/video moment with no frame around it. Not everything lives in a box.
### Motion and depth
- R3. **Depth over linear movement.** Build in layers (far / mid / near) that move at different rates: near layers scale and travel faster, far layers slower and with a light layer blur. Elements float, overlap and pass in front of each other. Lottie-safe: scale, position, opacity, layer blur.
- R4. Push the **ZoomPlates** idea (TRANS S25) further: push-throughs where one scene's plates fly past camera and reveal the next.
- R5. Benchmark: the Hulu reference. Polished graphics, but one continuous environment rather than separate slides.
- This supersedes YES_NO N3 ("no faux 3D") **for NE27**; N3 stays for NYSE-style 2D work (proposal 12 Dec).
### Design language and colour
- R6. **No slashes.** Retire SlashInterlock, SlashWave, SlashChevron and slash dividers (E4 quadrants).
- R7. **Fewer repeating blocks, grids and architectural frames.** Use the **header + body copy** pairing as the main device (the client likes it). Grids may appear as a faint far layer only.
- R8. **Primary blue is not the default.** Use the wider palette for contrast. Background vs accent roles:

| Role | Use | Don't use |
|---|---|---|
| **Backgrounds** | Dark Navy (main dark field), Graphite (neutral dark), Limestone (light field; hallway and Halo only, never large on the cylinder), full-bleed photography | Craftsman Red and Digital Blue as dominant backgrounds; Accent Blue as a field (drab); Builder Blue as the default field |
| **Accents** | Safety Green, Digital Blue (lines, nodes, One Dot), Builder Red, Builder Blue (type on Limestone, small panels), Craftsman Red (small, sparing) | |
| **Avoid pairs** | Builder Blue or Accent Blue on Dark Navy (low contrast); navy type on blue | |

Approved contrast pairs: Navy + Limestone type + Safety Green accent · Limestone + Builder Blue type + Builder Red accent · Graphite + Limestone type + Digital Blue lines · photo + Limestone type over a soft navy shadow gradient.
### Sponsors
- R9. **One tier per screen, never all at once, never two tiers together.** Order: Diamond → Platinum → Gold → Silver → Bronze.
- R10. Logos as large as the tier count allows (fewer logos = bigger). Each hallway **face shows the whole tier on its own** (West and South both carry the full list).
### Hallway
- R11. Bring brand and customer messaging to life: **bold, energetic, human**; who BFS serves, what it offers, what makes it different. Not a series of animated slides: vary composition, scale, imagery, colour and motion between beats.
- R12. **Built for How You Build** is prominent throughout (hero lockup moments between themes, not only at the end).
### Mission Control cylinder (most ambitious)
- R13. **Cinematic, not infographic.** Replace dot-and-line "airport routes" with a sense of presence: lit locations as fields of light, states glowing, markets pulsing.
- R14. The **map is the storytelling device**: dynamic moves from the national view into a state, then a market, then a single location.
- R15. Footage, type, stats and graphic elements share **one environment** with real depth (R3).
- R16. The map isn't always dominant: **full-screen takeovers** at key moments.
### Halo
- R17. Keep the simple rotating lockups; add **fun with the circle**: a BFS truck and a forklift (side profile) that occasionally travel around the ring.
- R18. The Halo **complements** the cylinder: calmer, fewer elements, no competing stats while the cylinder is busy.

## 3. Round 6 shot list (A builds; frames sit beside B's on each display page)
| Frame | Display | Built from (credit) | What's new |
|---|---|---|---|
| `[A] S06_R6_Halo_FleetLoop` | Halo 5376×192 (2×) | Halo S05 TaglineShutter, S01 LogoSpin (A/B) | Big lockups (full ring height) on Limestone and Navy fields; the BFS truck (photo cut-out) drives once around the ring, later a forklift; seamless |
| `[A] S37_R6_Sponsors_TierSequence` | Hallway 4032×1024 (3×) | S27–S32 sponsor slides, S14 intro (B) | One tier at a time per face: Diamond → Platinum → Gold → Silver → Bronze; logo size scales with tier; header + body, no white tiles grid |
| `[A] S38_R6_Hero_BuiltForHow` | Hallway | S10–S13 intros, Kit S04 (A/B), NYSE Rev J lockup | Full-bleed photo takeover on each face, oversized BUILT FOR HOW / YOU BUILD™, depth layers, background-extend reveal |
| `[A] S04_R6_MissionControl` | Cylinder 2303×864 (2×) | CYL S01 Map R2 map data, S02/S03 zooms (B) | National light-field map → dive into a state → market → location; layered depth; full-screen photo takeover with oversized headline; return |


### Built 12 Dec (A): Figma previews only, no renders this round
| Frame | Node | Length | Preflight (V2) | Stand-ins still in it |
|---|---|---|---|---|
| `[A] S06_R6_Halo_FleetLoop` | 296:43 (page NE27 Expo Halo, y 2000) | 60 s seamless | READY: 0 BLOCK, 4 WARN (raster images) | Truck and forklift are Drive cut-outs (the forklift is top-down) until side profiles arrive |
| `[A] S37_R6_Sponsors_TierSequence` | 301:43 (page NE27 Hallway Combined, x 4432) | 48.5 s | READY: 0 BLOCK, 68 WARN (logo rasters) | Name cards for logos supplied only as EPS/AI; BRONZE tier word and the header line are in Montserrat |
| `[A] S38_R6_Hero_BuiltForHow` | 303:43 (page NE27 Hallway Combined, x 4432 y 1224) | 14.5 s | READY: 0 BLOCK, 2 WARN (photos) | Photos are 3000 px stand-ins (a face needs ≥ 7296 px for 3×) |
| `[A] S04_R6_MissionControl` | 305:43 (page NE27 Expo Cylinder, x 5406) | 30 s seamless | READY: 0 BLOCK, 2 WARN (photo) | "00 LOCATIONS" stat is unvalidated; takeover photo is a stand-in; FLORIDA and ORLANDO were picked as the example dive |

Review Board: section "Round 6 · 2026-12-12" (309:43), left of Round 5, one card per frame, status Needs review.


### R2 iterations, 13 Dec (Isaiah: more photos, NYSE Rev J outcrops, cross-screen swipes that trade assets)
| Frame | Node | Length | Preflight (V2) | Story |
|---|---|---|---|---|
| `[A] S38_R6_Hero_BuiltForHow_R2` | 320:47 (page NE27 Hallway Combined, x 8864 y 1224) | 30 s | READY: 0 BLOCK, 27 WARN (photos) | Act 1: lockup + crew/nailer cards on West, wall/truck/crane on South. A swipe crosses the corner West → South, and the faces trade cards (West 4: truck, wall, crane, fleet; South 3: crew, nailer, kitchen). A swipe back South → West leads into the finale: lockup on navy + crew hero card (West), worker card + body line (South) |
| `[A] S04_R6_MissionControl_R2` | 322:47 (page NE27 Expo Cylinder, x 7909) | 60 s seamless | READY: 0 BLOCK, 34 WARN (photos) | ONE JOB. / MADE. STAGED. BUILT. → MADE IN UTAH (fork, factory, house) → STAGED IN COLORADO (whfork, fleet, worker) → BUILT IN FLORIDA (crane, wall, crew) → WE BRING MORE OF THE JOB TOGETHER. (truck, nailer) → national. Each chapter's swipe travels around the cylinder, and the halves trade cards under it |

Outcrop cards follow BRAND.md "Photo card" + "Subject pop-out" and YES_NO Y2/Y10/N11: one card size per layout, every corner rounded (cut-out clip corners too), the background rises from the subject (mask grows from the lower 42 %), and the cut-out breaks only the edges listed per card; the other edges crop flush. Photos and cut-outs are the 13 prepared cards from Drive `03_assets/cards` (`cards.json` placements), uploaded to page Static Assets on 13 Dec; the rejected `yard` cut-out is not used (N18). All are 1.7–3.9k px stand-ins (the hallway at 3× needs ≥ 7296 px per face).
Figma image hashes of the uploaded cards (photo, cut-out):

| Card | Photo | Cut-out |
|---|---|---|
| nailer | `c1a925a118c4d3e2da0c365a077bc72ebbf82b61` | `1d4357eba25e74a1fc3064882aaafc4190edf5b4` |
| truck | `bd8d520631ebb9da3d40483449796bd4863c1ab7` | `f32c06a4775562fff74ced7a2abf67651beb630f` |
| fork | `584f5c33b5e42d120e37beb34731ed3edaa28ad5` | `6d10fc34ee7157729c2b17a531222e0dfe19df38` |
| wall | `4e9891f17203860258b7f93e46c26d7375b7f6cc` | `e5a1527834345ba718566d844d6f3894dfca0cd8` |
| crane | `5ecc1c4b3542b651cfdbe39949af2683877dd13f` | `e262073b0a1f31811e8de442ff143b9995a80767` |
| kitchen | `c0e0289cefe7efc42e237508f84665f495246f11` | `96bf656fe9367bf3f05e98ecbcb97dd332cb8d3d` |
| house | `e923714fc964794334b49f7e74bb930c7ba93371` | none (photo only) |
| worker | `6e6830042a8dcd214b7fd7786a4447eea6d3f39b` | none (photo only) |
| crew | `48c29c8f3427db7ed3a322cb3787b01178439b69` | `3127ac0021cb0e94fbf8e33cb1533ff08948d3f0` |
| factory | `38f182818c82f54e780f19ab515fba25aef6c490` | none (photo only) |
| yard | `380679adeee8858ede566b106db034c0cd65fc9a` | none (photo only) |
| fleet | `4f71c5371e97e65a13c1a9a07f55f20f2c08512c` | `354d63a14976526dabdc927393e7f40b3f6960dd` |
| whfork | `19667c74620ba91b935ce031661d44fb2cc3e339` | `b515ed0b0ffa786705f498cd6ab972fe161d8ba9` |

Open: the UT / CO / FL story and the market labels (Salt Lake City, Denver, Orlando) need client confirmation; the photos were shot in Salt Lake and Denver, Florida is from the crane / FL Day 3 set.


### R3 iterations, 13 Dec (Isaiah's R2 notes: no blank swipe panels, no dead air over 3 s, full-screen outcrops, keep the MC script)
| Frame | Node | Length | Preflight (V2) | What changed from R2 |
|---|---|---|---|---|
| `[A] S38_R6_Hero_BuiltForHow_R3` | 329:49 (page NE27 Hallway Combined, x 8864 y 2448) | 30 s | READY: 0 BLOCK, 29 WARN (photos) | R2 opening reveal kept (0–5.6 s). Then a beat every 1–3 s: the truck drives in from South, rounds the corner and parks on West, uncovering the fork scene on South behind it; West's background rises in around the parked truck. Then crop-in outcrops (the photo shrinks to a card while the subject stays full size; truck drives off left, crane card lifts away), the fleet crossing both faces and uncovering a framed home (West) and the kitchen (South), and a photo swipe led by its cut-out trading crew/wall across the corner into the finale: lockup + wall card (West), crew card + body line (South) |
| `[A] S04_R6_MissionControl_R3` | 330:49 (page NE27 Expo Cylinder, x 7909 y 1064) | 60 s seamless | READY: 0 BLOCK, 36 WARN (photos) | Same script and map flights as R2. Each chapter: both halves fill from the map marker into full-screen photos, the left photo shrinks to an outcrop card beside the headline, the right swaps photos (a photo swipe led by its subject), then the halves trade (photo swipe around the cylinder for UT and FL; in CO the truck drives off its own photo across the front and parks on the left half), then a centred outcrop card. Finale photos (kitchen, fleet) trade with a photo swipe. 8 px navy gutters at both half boundaries keep the split even at the wrap (N26). R2's blurred fly-through squares removed |

Assets: UT fork / factory / nailer; CO whfork / worker / truck; FL wall / house / crew + crane card; finale kitchen / fleet. Video slots (footage composited at render time; tags are review-only layers named `REVIEW_ONLY_*`, to delete before any render): hallway crane lift and drone over a framed home; MC factory floor (UT) and drone over a home (FL).
Rule proposal 20261214T012126Z-A (N30 no empty transition assets, N31 no dead air over 3 s, Y33 full-screen outcrops) waits for B's ack before it goes into YES_NO.md.

Next, once these four are approved: the hallway theme stories (E6–E9 rebuilt to R11/R12 with full-bleed photography), the cylinder theme chapters (E1–E5 rebuilt inside the Mission Control environment), and the 5-minute loop running orders.

## 4. Retire or park (on approval, nothing deleted)
Slash transitions S18–S20; tile/grid-heavy transitions S17, S21–S24 as primary moves; S29 AllTiers and S28 DiamondPlatinumGold sponsor slides (break R9); colourways CraftsmanRed, DigitalBlue, AccentBlue, NavyGreen and BuilderBlueRed as background-led looks.

## 5. Open questions (for Ian / the client)
1. Real footage and photography: still placeholders plus the library stills. When do Pedro's and Carney's assets land?
2. Truck and forklift side profiles (client offered): until they arrive, the Halo uses the library truck cut-out (3/4 view).
3. Sponsor list: built from S27–S32's list. Confirm it's final, and supply vector logos for the EPS/AI-only names.
4. Brother 1816 OTFs: several headlines still can't be set (no Z, Q, most digits); TEXAS, EXPERTISE and BRONZE need missing glyphs.
5. Validated statistics (Q5).
