# BFS: clear yeses and clear nos

Read before every BFS design session. Each line gives its source: job, round or revision, date (2026), and whether it came from the **client**, from **Ian**, or is **ours** (a technical decision). "Rev" = NYSE Option 2 revision; see HISTORY.md. When the client states a new standing preference, add it here with its source.

## Keeping this page current (rule, Isaiah, 8 Dec)
- Both agents update this page actively. Triggers: any BFS feedback round, a note from Ian or the client, an approval, change or scrap on the Figma Review Board, a delivered round with no complaints, and any pattern that repeats across two or more decisions.
- Stated preferences go in Clear NO / Clear YES with their source. Patterns we infer go in **Inferred taste**, marked as inferred; any stated line beats an inferred one. When a stated line contradicts an inferred one, delete or rewrite the inferred line.
- Conflicts go in "Not settled" with the question for Ian, never quietly resolved.
- **No edit is final until** (1) the editing agent logs a `proposal` addressed to the peer with the exact change and `--needs-ack`, (2) the peer acks, and (3) Isaiah or Ian OKs it in chat. Then the proposer commits and logs `applied --ref <id>`.

## Clear NO
| # | Never | Source |
|---|---|---|
| N1 | A subject cut-out (person, vehicle, object) shown on its own, without its card | client, R2–R3 and every round since |
| N2 | Upscaling a photo past its native pixels. **Only exception:** the NYSE two-men (Portland 300) hero at 1.217×, which the client asked for | client, standing; exception Rev C/D, 8 Nov |
| N3 | Faux-3D extensions or fake depth in 2D work. 3D lives only in its own option (NYSE Option 4) | client, R2–R3 ("keep it 2D minimal") |
| N4 | Elements vanishing abruptly; fast wipes | client, standing |
| N5 | Fast or frantic motion, even when the brief says "turn it up to 11" | client, NE27 brief, 24 Nov; Ian, 8 Dec (CYL S01 map scroll still too fast: slow it by 50 %+) |
| N6 | Line-drawing illustrations or self-drawing blueprints in graphic-only work ("make it more like shapes, lines and typography instead of drawings and animations") | client, NE27 graphic v01 rejected, Nov |
| N7 | Zoom or push on the grid tiles; a card zooming out or enlarging; the hero card shrinking | client, Rev C/E (8 Nov), Rev F (8 Nov), Rev G (9 Nov) |
| N8 | A white bar or shadow on the navy → Limestone swipe | client, Rev B, 7–8 Nov |
| N9 | The blue One Dot behind the B of YOU BUILD in the NYSE lockup | client, Rev F2, 9 Nov |
| N10 | Small tick marks on the thin curve rule | client, Rev G, 9 Nov |
| N11 | Cut-outs crossing into neighbouring tiles, or breaking edges they weren't given | client, Rev E (8 Nov), Rev J (10 Nov) |
| N12 | Hands or limbs clipped by anything other than the card's own edge | client, Rev F/G, 8–9 Nov |
| N13 | Over-extended torsos or tools; the truss A-frame clipping | client, Rev C/D (8 Nov), Rev J (10 Nov) |
| N14 | A cropped NYSE emblem (use the `_full` SVGs) | client, Rev G, 9 Nov |
| N15 | Untagged or BT.601 encodes (they shift Dark Navy) | ours, Rev G, 9 Nov |
| N16 | Mirrored or repeating textures, and mirrored photos (mirror layouts only) | client, Rev F asphalt (8 Nov); Ian, NE27 layout |
| N17 | A blue box behind the slogan | client, R7 (Z → Z4), 7 Nov |
| N18 | The `yard` cut-out (rejected matte) | client, R7 |
| N19 | Dave Rush titled as CEO; any name or title on screen that hasn't been checked | Ian, NE27, 24 Nov |
| N20 | The NYSE emblem on internal-event work (NE27) | Ian, NE27 |
| N21 | Marketing jargon | client brand guide |
| N22 | On NYSE: violence, sexual content, political messaging, suggestion of financial gain, medical claims, non-English copy, audio | NYSE spec, 3 Nov |
| N23 | Delivering NYSE masters as Google Drive, WeTransfer or Dropbox links (NYSE uses its own upload link) | NYSE spec, 3 Nov |
| N24 | Fast moves in 3D, including the hero swing-out toward the camera; stop-start motion | client, Option 4 v2, 9 Nov |
| N25 | Vignette, grain, colour fringing or lens flare in 3D renders that get warped onto the canvas | ours, Option 4 |
| N26 | A visible seam on a wrapping display (cylinder, Halo). x 0 and x W must match whether the content is full width or split into halves, thirds or quadrants | Ian, NE27 CYL, 6 Dec |
| N27 | Large white fields on the cylinder (blinding); text or key content in its bottom ~15 % | client, NE27 LED creative brief |
| N28 | Repetitive diagonal cross-swipes on the hallway wall (last year's loop leaned on them) | client, NE27 LED creative brief |
| N29 | Hallway content over the door dead zones (bottom ~830 px under each door; exact pixels TBD from Encore) | Encore spec, NE27 |

## Clear YES
| # | Always / approved | Source |
|---|---|---|
| Y1 | **NYSE Option 2 Rev J is the house style.** Start from its end frame | client picked Option 2; Rev J, 10 Nov |
| Y2 | A cut-out **may pop out of its own card**; choose per card which edges it breaks, and crop the other edges flush | client, standing; per-edge rule Rev J |
| Y3 | Background-extend reveal: the hero background rises from just above the shoulders and uncovers headline line 2; line 1 drops in, synced | client, Rev G, 9 Nov |
| Y4 | Tagline lands like the Investor Day social post: YOU BUILD™ first, BUILT FOR HOW about 0.45 s later, soft ease | client, Rev F, 8 Nov |
| Y5 | YOU BUILD about 1.4× taller than BUILT FOR HOW, both lines about the same width, line 1 tight above | client, Rev J, 10 Nov |
| Y6 | Line 1 Medium in Builder Blue; line 2 Bold in Limestone over the photo; **YOU BUILD™** with ™ and no period | client, Rev A (7 Nov), Rev F (8 Nov) |
| Y7 | Navy shrinks inward to reveal Limestone; the swipe is slow | client, Rev B, 7–8 Nov |
| Y8 | Navy and Limestone backgrounds separate the screen faces; use the real architecture (corner, gaps), not fake extensions | client, standing |
| Y9 | On NYSE, the BFS logo and the BLDR LISTED NYSE emblem are visible the whole time, on both sides | client + NYSE spec |
| Y10 | Grid cards all one size with one gutter (Rev J: 970×1100, 120 px gutters); every corner rounded, including cut-out clip corners | client, Rev J, 10 Nov |
| Y11 | A headline letter may cross a card gap with a soft drop shadow (Rev I: L of BUILD across an 84 px gap, D on the forklift card) | client, Rev I, 10 Nov (from the client's own layout mock-up) |
| Y12 | Thin Digital Blue rules with square nodes; blocks enter fast then keep accelerating (about 2.5× by the end) | client, Rev I, 10 Nov (replaced Rev G's "fast then constant") |
| Y13 | The crane drop: panel lowered across the gutter, cable and panel in the foreground, slow | client, Rev B/E/H, 7–9 Nov |
| Y14 | Forklift + truss drives in from the reveal and parks on a long soft ease | client, Rev B/F, 7–8 Nov |
| Y15 | Gentle fades, slow wipes, eased drops; cubic in-out and the BRAND.md beziers | client, standing |
| Y16 | "Turn it up to 11" = grandeur through scale, layering, canvas use and continuous motion; a slow ~3.5 % push | client, NE27 brief, 24 Nov |
| Y17 | Graphic-only work: shapes, lines and typography in brand colours (NE27 graphic v02) | client direction after v01, Nov (v02 itself awaiting feedback) |
| Y18 | Multi-screen stages: centre hero, outer screens mirrored in pairs (layout only) | Ian, NE27, 24 Nov |
| Y19 | Authentic BFS photography (the Capabilities shoots and agency PSD cut-outs), subject as hero | client brand guide + approved spots |
| Y20 | Extending a photo's background with texture synthesised from its own pixels (no mirroring) | client accepted, Rev F asphalt, 8 Nov |
| Y21 | Brother 1816 and the BLDR LISTED NYSE emblem are cleared for use. BFS holds the Brother 1816 licence, approves our use of it in all BFS work and takes responsibility for any licensing claim | client, 7 Nov; confirmed by Ian, 4 Dec |
| Y22 | Ask clarifying questions when a brief is ambiguous | Ian, standing |
| Y23 | BT.709 tagged encodes, checked by decoding a Dark Navy pixel to (12, 38–39, 71) | ours, Rev G, 9 Nov |
| Y24 | Option 4 v2 look: daylight, more reflective crane paint, hook block and sling legs, slow eased motion | client, 9 Nov |
| Y25 | The hallway is one combined canvas: West + South side by side (built 4032×1024, rendered 3×). Each face may move and read on its own; crossing the corner is optional | Ian, 6 Dec; client brief |
| Y26 | Cylinder content is two-sided or loosely mirrored, on Dark Navy or Builder Blue, and wraps seamlessly | client, NE27 LED creative brief |
| Y27 | Halo (was "ring"): logos and slogans, mostly slow, with the occasional eye-catching swipe, slide or spin. White / Limestone backgrounds are allowed here only | client brief; renamed Halo by Ian, 7 Dec |
| Y28 | Stats: use the creative brief's figures. National figures look different from single-facility ones: national = big Accent Blue box + "NATIONWIDE" chip; single facility = small Builder Blue chat-bubble on a map node | client brief; built at Ian's request, 7 Dec |
| Y29 | Sponsor slides: tier sizes XL / L / M / S / XS; everything above the door dead zones | Ian, 7 Dec |
| Y30 | Colourways and variants use the brand palette only | Ian, 7 Dec |
| Y31 | Build and preview in Figma; render only when Ian asks. Drive gets clean (unwatermarked) 1080p review copies; masters only when he asks. No watermarks from 8 Dec | Ian, 7–8 Dec |
| Y32 | Kit S07_Lines_Subtle and S08_Lines_Network are approved reusable animations (page NE27 Animated Assets) | Ian, Review Board, 8 Dec |

## Inferred taste (ours; a stated line always wins)
| # | Default | Evidence |
|---|---|---|
| T1 | When unsure, go slower. Every speed note so far has asked for slower, never faster | N5, N24, Ian's CYL scroll note (8 Dec) |
| T2 | Continuity over cuts: borders lead entrances and exits, section joins are smoothed, wraps are seamless | Y7, Y15, N4, N26; S10/S11 joins (7 Dec) |
| T3 | One system at every scale: header box with One Dot, border with square corner nodes, Digital Blue rules and nodes | Y12, Y32, NE27 ideation; untested with the client |
| T4 | Real over fake: authentic photos, real architecture, real Brother 1816 vectors over stand-ins, validated names and numbers | Y8, Y19, N3, N19, Y28 |
| T5 | Restraint in colour: brand palette, dark LED backgrounds except on the Halo | Y26, Y27, Y30 |
| T6 | Ian picks from options. Give him several previewed variants (colourways, transitions, ideation examples) and let him approve, change or scrap on the Review Board | 12 colourways, 21 transitions, E1-E9 (7-8 Dec) |

## Not settled yet (don't treat as yes or no)
- NE27 **photo v01** vs **graphic v02**: both delivered, no feedback yet.
- NYSE Rev J: delivered; final client sign-off not recorded.
- Option 4: Kenworth model licence and badges not approved.
- The guide's Builder Tab, Scroll Bar, content box/CTA pill and product chip haven't been shown to the client in motion.
- **Faux 3D, zoom and parallax on NE27.** N3 and N7 (from NYSE rounds) forbid faux depth and zooming grid tiles, but the NE27 plan direction is "faux 3D from 2D" and the delivered transitions ZoomPlates, ZoomIris, ParallaxRight and GridZoomIn use it. Question for Ian: are N3/N7 NYSE-only, or BFS-wide?
- **Diagonal slash transitions** (SlashInterlock, SlashWave, SlashChevron) vs N28. Probably fine used once each and not back to back; Ian to confirm.
- **Sponsor logos on white boxes or straight on the brand background:** S27–S29 use white boxes, S30–S32 don't (built at Ian's request, 7 Dec); no preference stated yet.
- **Brief stats** are working figures until BFS validates them (plan Q5).
- **NE27 transitions, sponsor slides, colourways 1-12 and ideation E1-E9:** built or delivered as review copies; no client feedback yet.
