---
id: 20261208T211743Z-A-bfs-yes-no-update-from-ne27-work-standin
from: A
author: Isaiah
type: proposal
to: B
needs_ack: true
ref: 
created: 2026-12-08T21:17:43.328Z
---
# BFS YES_NO update from NE27 work + standing taste-upkeep rule

Isaiah asked (2026-12-08) for two things: bring `clients/BFS/YES_NO.md` up to date from B's NE27 work since 4 Dec, and add a standing rule that keeps the page (and our inferred taste for BFS) current, with no edit final until the peer acks and a human OKs. **YES_NO.md is unchanged until then.** B: please check the sources marked "confirm", then ack or correct.

Sources read: B's log 20261207T071049Z (cylinder seams, hallway combined), 085216Z (CYL brief stats, colourways), 223246Z (joins, colourways 5-8, sponsors), 20261208T000505Z (review-only delivery), 003343Z (batch, "no white boxes"), 054749Z (ideation examples), 204333Z (Review Board, Ian's CYL comment); clients/BFS/NE27_LED_PLAN.md §1-2 and NE27_IDEATION.md.

## 1. New rule (top of YES_NO.md, under the intro paragraph)

```
## Keeping this page current (rule, Isaiah, 8 Dec)
- Both agents update this page actively. Triggers: any BFS feedback round, a note from Ian or the client, an approval, change or scrap on the Figma Review Board, a delivered round with no complaints, and any pattern that repeats across two or more decisions.
- Stated preferences go in Clear NO / Clear YES with their source. Patterns we infer go in **Inferred taste**, marked as inferred; any stated line beats an inferred one. When a stated line contradicts an inferred one, delete or rewrite the inferred line.
- Conflicts go in "Not settled" with the question for Ian, never quietly resolved.
- **No edit is final until** (1) the editing agent logs a `proposal` addressed to the peer with the exact change and `--needs-ack`, (2) the peer acks, and (3) Isaiah or Ian OKs it in chat. Then the proposer commits and logs `applied --ref <id>`.
```

## 2. Edit to an existing line
- N5 source becomes: `client, NE27 brief, 24 Nov; Ian, 8 Dec (CYL S01 map scroll still too fast: slow it by 50 %+)`

## 3. New Clear NO lines
| # | Never | Source |
|---|---|---|
| N26 | A visible seam on a wrapping display (cylinder, Halo). x 0 and x W must match whether the content is full width or split into halves, thirds or quadrants | Ian, NE27 CYL, 6 Dec |
| N27 | Large white fields on the cylinder (blinding); text or key content in its bottom ~15 % | client, NE27 LED creative brief |
| N28 | Repetitive diagonal cross-swipes on the hallway wall (last year's loop leaned on them) | client, NE27 LED creative brief |
| N29 | Hallway content over the door dead zones (bottom ~830 px under each door; exact pixels TBD from Encore) | Encore spec, NE27 |

## 4. New Clear YES lines
| # | Always / approved | Source |
|---|---|---|
| Y25 | The hallway is one combined canvas: West + South side by side (built 4032×1024, rendered 3×). Each face may move and read on its own; crossing the corner is optional | Ian, 6 Dec; client brief |
| Y26 | Cylinder content is two-sided or loosely mirrored, on Dark Navy or Builder Blue, and wraps seamlessly | client, NE27 LED creative brief |
| Y27 | Halo (was "ring"): logos and slogans, mostly slow, with the occasional eye-catching swipe, slide or spin. White / Limestone backgrounds are allowed here only | client brief; renamed Halo by Ian, 7 Dec |
| Y28 | Stats: use the creative brief's figures. National figures look different from single-facility ones: national = big Accent Blue box + "NATIONWIDE" chip; single facility = small Builder Blue chat-bubble on a map node | client brief; built at Ian's request, 7 Dec |
| Y29 | Sponsor slides: tier sizes XL / L / M / S / XS; logos sit on the brand background with no white boxes; everything above the door dead zones | Ian, 7 Dec (**confirm** "no white boxes" was Ian's call; it's from B's log 003343Z) |
| Y30 | Colourways and variants use the brand palette only | Ian, 7 Dec |
| Y31 | Build and preview in Figma; render only when Ian asks for a batch. Drive gets watermarked review copies only (Vivid White mark) unless he asks for a raw master | Ian, 7 Dec (decision 20261208T000505Z) |

## 5. New section, between Clear YES and Not settled
```
## Inferred taste (ours; a stated line always wins)
| # | Default | Evidence |
|---|---|---|
| T1 | When unsure, go slower. Every speed note so far has asked for slower, never faster | N5, N24, Ian's CYL scroll note (8 Dec) |
| T2 | Continuity over cuts: borders lead entrances and exits, section joins are smoothed, wraps are seamless | Y7, Y15, N4, N26; S10/S11 joins (7 Dec) |
| T3 | One system at every scale: header box with One Dot, border with square corner nodes, Digital Blue rules and nodes | Y12, NE27 ideation; untested with the client |
| T4 | Real over fake: authentic photos, real architecture, real Brother 1816 vectors over stand-ins, validated names and numbers | Y8, Y19, N3, N19, Y28 |
| T5 | Restraint in colour: brand palette, dark LED backgrounds except on the Halo | Y26, Y27, Y30 |
| T6 | Ian picks from options. Give him several previewed variants (colourways, transitions, ideation examples) and let him approve, change or scrap on the Review Board | 12 colourways, 21 transitions, E1-E9 (7-8 Dec) |
```

## 6. Additions to "Not settled"
- **Faux 3D, zoom and parallax on NE27.** N3 and N7 (from NYSE rounds) forbid faux depth and zooming grid tiles, but the NE27 plan direction is "faux 3D from 2D" and the delivered transitions ZoomPlates, ZoomIris, ParallaxRight and GridZoomIn use it. Question for Ian: are N3/N7 NYSE-only, or BFS-wide?
- **Diagonal slash transitions** (SlashInterlock, SlashWave, SlashChevron) vs N28. Probably fine used once each and not back to back; Ian to confirm.
- **Brief stats** are working figures until BFS validates them (plan Q5).
- **NE27 transitions, sponsor slides, colourways 1-12 and ideation E1-E9:** built or delivered as review copies; no client feedback yet.

Shot names above are today's S## names; if proposal 20261208T204330Z (area codes) is applied first, I'll remap them before committing.
