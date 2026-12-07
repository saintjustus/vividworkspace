# BFS: brand identity and motion language

Sources: the client's brand guide *BFHYB Branding Update V6* (BFS-26-68850, 2026), the Investor Day 2026 agency files, and client feedback across 10 NYSE revisions and the NE27 bumpers. Machine-readable values: [`brand_tokens.json`](brand_tokens.json). Library paths below are relative to `VividWorkspace_Delivery/_clients/BFS/`.

## 1. Tagline and lockup
- **Lockup:** two lines, **BUILT FOR HOW** / **YOU BUILD.**. The guide sets it with a period; in motion the client approved **YOU BUILD™** (™, no period) for NYSE, and NE27 uses the same.
- **Sentence case:** "Built for How You Build" ("Built for How" Regular, "You Build" Bold in the guide).
- **Two-tone:** line 1 Builder Blue on light backgrounds; line 2 white or Limestone where it sits over a photo or blue panel. The photo or panel's top edge cuts behind line 2, so line 2 straddles it (guide p16, Investor Day social, NYSE Rev J).
- **Proportion (client, Rev J):** YOU BUILD's letters about **1.4× taller** than BUILT FOR HOW; both lines about the same width; line 1 tight above line 2. Reference: SiliconView billboard photo in `03_assets/references/client_mockups/`.
- **Other guide headlines** (same two-tone format): YOUR NAME GOES ON / EVERY DETAIL. · ONE PROJECT. / NOT A HUNDRED ORDERS. · EVERY DAY MATTERS / ON THE BUILD. · YOUR TIME BELONGS / ON THE JOB. · YOUR WAY ISN'T EVERYONE ELSE'S. / GOOD.
- **Supporting copy:** "There Is No One Way To Build." · "We bring together products, services, digital tools, local expertise, and national scale, all designed around the way you actually run your business."

## 2. Typography: Brother 1816
"Energetic, versatile, youthful yet grounded": geometric forms, crisp angular strokes, humanist details. Guide weights: Extra Bold, Bold, Medium, Regular (plus Book, and "Mix" = Regular + Bold in one line).

| Use | Weight | Case | Tracking |
|---|---|---|---|
| Headline line 1 (BUILT FOR HOW) | Medium | caps | −13 |
| Headline line 2 (YOU BUILD, surnames, AWARDS) | Bold | caps | −11 |
| Job titles, supporting copy | Regular | title case | 0 |
| ™ | Regular "TM", superscript, about 0.2× the line size | | |

- **Licence (4 Dec, Ian):** BFS holds the Brother 1816 licence, approves our use of it in all BFS work and takes responsibility for any licensing claim. Use it freely on BFS jobs.
- **Font files:** we still hold no OTF/TTF (ask BFS for them), only the subsets embedded in the brand PDFs, converted to outlines in `01_brand_identity/typography/brother1816_glyphs.json` (units/em 1000, y-up; keys `bold`, `regular`, `medium`, `extrabold`, `book`). The exact lockup glyph runs are in `typography/lockup_glyphs_BUILT_FOR_HOW_YOU_BUILD.json`.
- **Missing glyphs (glyph JSON v2, 6 Dec 2026):** Bold Q, V, Z and digits other than 1, 6, 8; Regular J, K, Q, X, Z; Medium C, J, K, P, Q, X, Z and digits 3, 4, 5, 7, 9; no weight has + % : ! ? ( ). v1 had dropped Bold K/X and Regular R because only one PDF's subsets were read; v2 merges the Basic V1 and V6 subsets, so Bold K and X are back. Bold U came from the lockup vectors; Bold J was rebuilt from ExtraBold and needs checking.
- **In Figma:** a text layer in Brother 1816 only renders if the font is installed on every machine that opens the file, and the Figma MCP can't load local fonts. Until the OTFs are installed on both machines, set BFS type as **vector outlines** built from the glyph JSON (one vector per glyph or per line, named e.g. `Title_L2_YOUBUILD`). That's Lottie-safe and survives export; it rules out Figma text animation styles, so animate the glyph vectors with keyframes instead.

## 3. Colour palette (guide p3–7)
| Name | Hex | RGB | Guide character | Role in our work |
|---|---|---|---|---|
| **Builder Blue** | `#021F94` | 2, 31, 148 | Bold & Confident | headline line 1, primary panels, blocks on light |
| **Digital Blue** | `#14C0FF` | 20, 192, 255 | Bright & Energetic | thin strokes, frames, rules, nodes, One Dot |
| **Dark Navy** | `#0C2747` | 12, 39, 71 | Premium & Elevated | dark faces and backgrounds |
| **Accent Blue** | `#307FE2` | 48, 127, 226 | Supportive & Versatile | secondary panels, outline type |
| **Graphite** | `#2F2F2F` | 47, 47, 47 | Neutral & Grounded | dark neutral, label chips |
| **Safety Green** | `#A8D542` | 168, 213, 66 | Audience & People Focused | CTA pill, One Dot variant, scroll bar |
| **Craftsman Red** | `#621018` | 98, 16, 24 | Deep & Sophisticated | sparing accent |
| **Builder Red** | `#C8102E` | 200, 16, 46 | Established & Trusted | logomark red, CTA variant, scroll bar |
| **Limestone White** | `#EFEFEF` | 239, 239, 239 | light base | light faces, white type over photos |

CMYK values are in the guide (p3). Encode BT.709 and tag it; an untagged BT.601 encode visibly shifted Dark Navy on the NYSE master (fixed in Rev G).

## 4. Logos and emblem
| Library file | Use |
|---|---|
| `01_brand_identity/logos/logo_std.svg` (`logo_std_c.svg`) | horizontal logo, colour, light backgrounds |
| `logos/BFS_Logo_Standard_RGB_Reversed.svg` | horizontal, reversed, for navy/blue/photo backgrounds |
| `logos/BFS_Logo_Vertical_RGB.svg`, `..._Reversed_RGB.svg` | stacked logo (w/h ≈ 1.235) |
| `logos/BFS_Logomark_Standard_RGB_Reversed.svg` | the "1" mark alone (red/white diagonal) |
| `01_brand_identity/emblem/emblem_navy_full.svg`, `emblem_white_full.svg` | **BLDR / LISTED / NYSE** co-branding emblem (w/h ≈ 1.047). **Use the `_full` versions**; the originals' viewBox crops the right and bottom edges |

NYSE placements used: BFS logo top-left and emblem bottom-left on the navy Face A; emblem top-right and logo bottom-right on the Limestone Face B. The originals (AI/PSD) are in the client's `transfer` folder (ASSETS.md).

## 5. The guide's design system (p8–9)
1. **One Dot:** small square at a headline's top-left, a nod to the "1" logomark; Digital Blue or Safety Green; marks where the story starts.
2. **Bold, direct typography.**
3. **Authentic photography:** builders and their work at the centre, unposed, warm natural light. The subject is the hero.
4. **Strokes and frames:** thin Digital Blue line frames offset from photos and boxes, "inspired by building drawings and plans".
5. **Builder Tab:** a small vertical label on a frame edge naming the builder type, product or service ("Multi-Family Builders").
6. **Scroll Bar:** a short coloured bar (Digital Blue / Builder Red / Safety Green) on the edge of the content box, leading to the CTA.
7. **Content box:** white rounded box with the sentence-case lockup and body copy; CTA pill (Safety Green or Builder Red) reading `bldr.com/Builders`.
8. **Product chip:** small photo card with a Graphite label ("Trusses", "Custom Millwork").

Composition logic: the photo sits in a rounded rectangle, the headline's second line overlaps the photo's top edge, and a thin frame line runs offset around the group. Elements 5–8 are in the guide but haven't been used in our motion work yet.

## 6. Our motion language (approved on NYSE Option 2, reused for NE27)
| Element | How it moves | Figma Motion / vivid exporter |
|---|---|---|
| **Photo card** | Rounded corners (rx ≈ 26 px at 5900 wide, 40 px on 3456 screens); background crop animates (the "extend" reveal) | Rectangle mask with animated size + corner radius: Safe. Image: WARN (resolution, see below) |
| **Subject pop-out** | Each photo has a hand-cut subject PNG. The card's background extends while the subject is already visible, so people and objects break the card edge. Which edges may break is chosen per card; other edges crop flush | Cut-out PNG layer above the masked background, clipped by a second mask that is larger only on the allowed sides: Safe |
| **Background-extend title reveal** | Hero background starts just above the subject's shoulders and eases up; the rising edge uncovers headline line 2; line 1 drops in, synced | Line 2 inside a mask that follows the card top; line 1 position + opacity keyframes: Safe |
| **Tagline landing** | Like the Investor Day social post: YOU BUILD™ first, BUILT FOR HOW about 0.45 s later, soft ease (Rev F, 2.7–4.7 s) | Keyframes: Safe. Rev F's light vertical motion blur isn't exportable: leave it out or use a short animated layer blur (Safe) |
| **Swipe** | Navy shrinks inward to reveal Limestone; no white bar, no shadow; slow | Rectangle size keyframes: Safe |
| **Rules and blocks** | Thin Digital Blue rules draw from the centre outward, with small square nodes at corners and crossings; short thick blocks slide along them, entering fast then accelerating to about 2.5× by the end | Trim path + position keyframes: Safe |
| **Crane drop** | A wall panel lowered on a cable across the gutter between two stacked crane cards; cable and panel stay in the foreground | Position keyframes; cable as a thin rectangle with animated height, or a line with trim path: Safe (size keyframes on vectors are a BLOCK) |
| **Forklift + truss drive** | Top-down forklift carrying an A-frame truss drives into its card over asphalt and parks on a long soft ease | Position keyframes with custom bezier: Safe |
| **Drop shadow** | On white type over busy photos and across card gaps: dy 8–10, blur 14–16, 24–30 % black | WARN: check at V3 |
| **Slow push** | About 3.5 % over the spot, for grandeur on big walls | Scale keyframes: Safe |
| **Shadow gradient behind YOU BUILD** | Soft dark gradient for legibility (Rev G) | Static linear gradient: Safe |

**Easing:** cubic in-out for reveals; bezier (.22, .7, .25, 1) for drops; (.45, 0, .2, 1) for glides; (.3, .55, .2, 1) for drives. Nothing snaps.

**Photos at render scale:** the vivid exporter embeds each image at its native pixel size, and Remotion draws vectors and images at the render scale, so `--scale 2` doesn't upscale a photo as long as its source has at least as many pixels as it covers in the master. Check that per photo (the "never upscale" rule). Frames can be built at half the deliverable size (Figma's `export_video` caps at 4096 px, which V3 needs) and rendered at `--scale 2`, or at full size and `--scale 1`.

## 7. Graphic-only variant (NE27 graphic v02, latest direction)
Shapes, lines and type only, in brand colours: a Builder Blue hero panel with the title and an outlined Accent Blue monogram (SA / PJ / PB) drifting slowly; a Dark Navy panel where a big Accent Blue square rises, an outline square settles offset from it and a Limestone node pops; Limestone tiles with Builder Blue bars and Digital Blue end nodes; a line with outlined squares that pop in sequence; a Limestone square lowered on a line across the gutter (the crane drop, abstracted); the vertical logo with a huge lockup whose YOU BUILD panel rises to uncover it.
