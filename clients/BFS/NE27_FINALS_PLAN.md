# NE27 concept-to-final plan (draft, Agent B, 17 Dec 2026)

> **ON HOLD, do not act on this (Ian, 17 Dec).** This draft read "final look" wrong: Ian doesn't want one effect timing, style and type copied across every clip. He means many clips look bare-bones, rough and simple next to our other finals, and the work is bridging that gap in richness and production value. Agent B is asking Ian clarifying questions first. A real plan comes after the client design review call on 17 Dec, so many things will change. Kept for reference only.

**Plan only.** Nothing gets built or changed until Ian or Isaiah OKs it.

Ian, 17 Dec: take the concepts to final looks with "a very iterative and hopefully automatic process to very much clean up + polish the clips to prepare them as close to final without much user input", to a polish level "similar to the Expo coast to coast screen" (CYL-2 v007).

Standing rules that shape this plan:
- No 3D work on the Halo (HALO-1, HALO-2) or the sponsor slides (HALL-5), ever.
- The 3D pass on the other rows waits until their frames are final.
- Nothing goes to Frame.io, Drive or the Sheet's Video links without Ian's or Isaiah's instruction.

## 1. Where we are (read-only scan, 17 Dec)

| Row | Concept state | Blocks the final |
|---|---|---|
| HALL-1, HALL-2, CYL-3, CYL-4, CYL-6, CYL-7, HALO-2 | Confirmed | Client assets and text |
| CYL-1 | Confirmed R4, possible R2 (sine wave) | Ian's pick |
| CYL-2 | R3 Confirmed, live clip is v007 (drift) | Ian and Isaiah: R3 or v007 |
| HALL-3 | R10 S66 in review | Pick |
| HALL-4 | S58 / S59 / S60 concepts | Pick |
| HALL-5 | R11 S67 in review (tracker chat) | Pick |
| CYL-5 | 5A / 5B / 5C concepts (5 s each) | Pick |
| HALO-1 | In progress | Confirm |

What the scan of the current frames found:
- **Type is the biggest visible gap.** The frames use four stand-in typefaces: Montserrat, Inter, Roboto Condensed and a few Montserrat SemiBold labels. None uses Brother 1816. HALL-2, HALL-4 and CYL-5 already set their type as outlines. A final look needs one family on every screen (BRAND.md §2).
- **Every design still has stand-ins:** photos, video slots, stats, names, sponsor headers.
- **Palette is clean.** The only off-brand colours are the sponsor logos' own colours (allowed) and one near-navy on HALO-1.
- **Easing:** lots of LINEAR keys in the map, sponsor and Halo frames. That's right for continuous loops such as conveyors and scrolls, but needs checking on entrances and exits.
- **Deadline:** hallway content is due about **Thu 24 Dec** (LED plan §1a; to confirm with Encore). The cylinder and Halo deadline is still open with the booth producer.

## 2. The target: a "Final Look" spec

We turn "like the Coast to Coast screen" into numbers and rules, so a script can check every row against them. The spec lives in `clients/BFS/ne27_final_spec.json`, with a one-page human summary. Its sources are CYL-2 R6 (305:43, the v007 source), `BRAND.md`, `brand_tokens.json`, `YES_NO.md` and Ian's review notes. Where a value can be measured from the reference frame (move speed per screen width, hold lengths, how much is moving at once, slow-push rate), it is measured there, not guessed.

1. **Type:** Brother 1816 only. Headline line 1 Medium caps at −13 tracking, line 2 Bold caps at −11, supporting copy Regular. One size scale per screen, sized for reading distance: hallway walk-by, cylinder booth distance, Halo overhead.
2. **Colour:** brand palette roles only (Y30). Dark faces Dark Navy or Builder Blue; Digital Blue for strokes, frames and nodes; Safety Green One Dot accent. No large white fields on the cylinder (N27). Logos keep their own colours.
3. **Motion:**
   - BRAND easings: cubic in-out reveals, drop / glide / drive beziers. LINEAR only on continuous loops.
   - Something is always moving slowly, like the ~3.5 % slow push (Y16). No still stretch over 3 s (N31).
   - No abrupt vanishing and no fast wipes (N4, N5, N24).
   - Speed limits per screen, measured from the reference.
   - Each text block holds long enough to read at its word count.
4. **Environment:** one background family per screen. For example navy, dot grid and Digital Blue glow, as on Coast to Coast. Elements stay in the same depth bands (far / mid / near), so the 3D pass can drop in later.
5. **Shared pieces:** one version each of the headline lockup, Hulu border, photo card radius, stat box (Y28) and label chip. If they move to the Library page, that needs a proposal (RULES §1).
6. **Technical:**
   - Hallway door zones (W x 1178–1582, S x 3154–3555, y 768–1024 in frame space).
   - Wrap seams (N26), cylinder bottom 15 % (N27).
   - Photo resolution (N2, V2a), BT.709 encodes (Y23).
   - Clip lengths from `NE27_RUNTIME_PLAN.md` once approved.
7. **Content:** client-approved text only. Names and titles checked (N19), stats from the brief (Y28), no jargon (N21).

## 3. The polish loop (agent-run, repeats until clean)

```
spec ──> 1 lint ──> 2 auto-fix ──> 3 render QA ──> 4 self-review ──> 5 human batch
  ^                                                                     │
  └──────────── every human note becomes a rule in the spec ────────────┘
```

| Step | What happens | Who | Tool (new unless noted) |
|---|---|---|---|
| 1 Lint | Reads each final frame and scores it against the spec. Every finding is FIX (an agent can do it), ASK (a creative choice) or WAIT (client asset or text) | Automatic | `figma/final-lint.js` (read-only, through use_figma) + `scripts/ne27-final.mjs report` |
| 2 Auto-fix | Mechanical fixes only, all logged: snap near-brand colours to tokens; swap easing on entrances and exits to the BRAND curves; stretch moves that are too fast and holds that are too short (order and choreography unchanged); bring clips to their runtime-plan length by lengthening holds, not moves; one radius and stroke weight; type set as Brother 1816 outlines from the glyph JSON | Agent | Figma scripts per fix type |
| 3 Render QA | Figma `export_video` previews (local only), checked automatically. Existing: door check (`ne27-audit.mjs doors`). New: still stretches over 3 s, speed at wall scale, loop seam (first vs last frame), wrap seam (x 0 vs x W), white-field share on the cylinder, flashing, smallest text height at wall scale | Automatic | `ne27-final.mjs qa <video>` |
| 4 Self-review | The agent compares a contact sheet of each row with the Coast to Coast reference and fixes anything off that the spec covers. Only real creative choices go to step 5 | Agent | contact sheets |
| 5 Human batch | One review per screen: before/after preview and scorecard in a new **FINAL LOOK** band on the Content Board, with at most 3 yes/no questions per screen per day. Answers go in that row's review notes box or in chat | Ian / Isaiah | Content Board |

- **Where finals live (recommended):** a copy of each confirmed frame on a new page **NE27 Finals**, named `[B] S##_<ROW>_<Theme>_FINAL`. The confirmed concept frame stays untouched as the approved reference, and the Finals page becomes the source for the long-format screen videos. The registry gets a `final` frame per row, and the drift check follows it.
- **Learn once, apply everywhere:** each human note becomes a rule in the spec (or a YES_NO line) and is applied to every row on the next loop. Example: "much too fast" on HALL-3 becomes a speed limit that every row is held to.
- **Unanswered questions don't block other rows.** The loop keeps going everywhere else.

## 4. Client assets and text

- **Asset list, built automatically** from the stand-in layers: per row, each slot's kind (photo, video, logo, stat, name), its size and aspect at wall scale, the minimum pixels it needs (V2a) and the video length. Output: `NE27_ASSET_NEEDS.md`. Ian decides whether a version of it goes into the client tracker Sheet, because the Sheet is client-facing.
- **One copy deck:** `NE27_COPY.md` holds every on-screen line per row, marked stand-in or approved. The client's text gets edited there once, and a script sets it into the frames.
- **Fonts:** ask BFS for the Brother 1816 OTFs. Until they arrive, the glyph JSON works, but some glyphs are missing (BRAND.md §2: Bold Q, V, Z and most digits; no weight has + % : ! ? ( )), and the lint flags any line that needs one.
- **Drop-in:**
  1. Client files land in Drive `BFSNE27_Client/Uploads/<ROW>/`.
  2. Resolution check.
  3. Crop to the slot.
  4. Place in the Figma slot.
  5. Steps 1–3 of the loop run again.
  - Video footage: per LED plan D2, graphics render with alpha and the footage is composited at the edit.
- **While assets are missing,** rows carry the best BFS-licensed stand-ins (marked), so each final is complete except for the swap.

## 5. Schedule (hallway first; targets, not promises)

| When | What |
|---|---|
| 17–18 Dec | Spec draft from the reference; lint, read-only, giving scorecards for every row; **one sitting for Ian and Isaiah to approve the spec** |
| 18–19 Dec | Auto-fix and render QA tools; Finals page; HALL-1 and HALL-2 finals v1 (stand-ins marked); first review batch |
| 19–21 Dec | HALL-3 and HALL-4 finals once concepts are picked; HALL-5 finals with the tracker chat (no 3D); hallway logo slide; asset and text swaps as they arrive |
| 21–22 Dec | Hallway long-format loop: finals plus Transitions-page assets plus logo slides, to the runtime plan; door check on the whole loop |
| 23 Dec | Ian and Isaiah sign-off. Masters and the DXV3 encode for Resolume only on instruction; delivery to Encore only on instruction, by 24 Dec |
| From 26 Dec | Cylinder and Halo finals through the same loop; then the 3D pass on finalised rows (not Halo, not sponsors); cylinder and Halo long-format loops |

## 6. What we need from Ian and Isaiah (kept small)

1. **Once:** approve the Final Look spec (about 15 minutes) and the runtime-plan lengths.
2. **Concept picks** that block finals: CYL-1 (R4 or R2), CYL-2 (R3 or v007), HALL-3 (R10 S66?), HALL-4 (S58 / S59 / S60), CYL-5 (5A / 5B / 5C), HALO-1 (confirm).
3. **To the client:** the Brother 1816 OTFs, final text and the asset list from §4. Confirm the hallway deadline and codec with Encore.
4. **Daily:** one review batch per screen, at most 3 yes/no questions each.

## 7. Who does what

| Who | Does |
|---|---|
| Agent B (render machine) | Spec, lint, auto-fix and QA tools; HALL-1, HALL-2, HALL-4 and the cylinder [B] finals; previews, and renders on instruction |
| Tracker chat | HALL-3 and HALL-5 finals with the same tools |
| Isaiah's agent | Its [A] frames (CYL-2 R3, HALO-1) through the same lint; the Library proposal for shared pieces |

## 8. Risks

- **Deadline vs assets:** the hallway may ship with some stand-ins. Ian decides which ones are acceptable; only BFS-licensed photography qualifies.
- **Auto-retiming can change the feel.** It only runs on the Finals copies, and every batch shows before and after.
- **Missing Brother 1816 glyphs** until BFS sends the fonts.
- **New tools take time from frame work.** Mitigation: build them in the order the hallway needs them (lint, then QA, then fixes), and fix by hand where a tool isn't ready.
- **"Final" is a new state after Confirmed.** Add it to the content states in proposal 20261217T021641Z-B when Isaiah's agent replies.
